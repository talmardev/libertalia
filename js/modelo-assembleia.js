'use strict';

window.NLK = window.NLK || {};

// Modelo da Assembleia: leitura do CSV e resumos
(function (NLK) {
  const { tem } = NLK;

  // separa "Nome (SIGLA)"; anos ficam no nome
  function separarNome(rotulo) {
    const partes = /^(.*?)\s*\(([^()0-9]+)\)\s*$/.exec(rotulo);
    return partes ? { nome: partes[1], sigla: partes[2].trim() } : { nome: rotulo, sigla: '' };
  }

  // célula vazia: null; zero: sem lugares
  function lerLugares(campo, linha, coluna, ficheiro, avisos) {
    const texto = (campo || '').trim();
    if (texto === '') return null;
    if (/^\d+$/.test(texto)) return Number(texto);
    const onde = ficheiro + ', célula ' + NLK.csv.referencia(linha, coluna);
    avisos.avisar(onde + ': «' + texto + '» não é um número de deputados (ignorado).');
    return null;
  }

  const ROMANOS = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]; //o JS é menos avançado do que eu na primária

  function numeroRomano(n) {
    let resto = n;
    let texto = '';
    ROMANOS.forEach(([valor, letra]) => {
      while (resto >= valor) {
        texto += letra;
        resto -= valor;
      }
    });
    return texto;
  }

  function criarLegislatura(rotulo, titulos) {
    const id = rotulo.toLowerCase();
    const numerica = /^\d+$/.test(rotulo);
    return { id, rotulo, numerica, titulo: tem(titulos, id) ? titulos[id] : rotulo };
  }

  // Numeração romana; a última fica "desde"
  function nomearLegislaturas(legislaturas) {
    let numero = 0;
    legislaturas.forEach((legislatura, i) => {
      if (!legislatura.numerica) return;
      numero += 1;
      const seguinte = legislaturas[i + 1];
      const periodo =
        seguinte && seguinte.numerica ? legislatura.rotulo + '-' + seguinte.rotulo : 'desde ' + legislatura.rotulo;
      legislatura.titulo = numeroRomano(numero) + ' Legislatura (' + periodo + ')';
    });
  }

  // cor da configuração, por rótulo, sigla ou nome
  function corDoPartido(cores, rotulo, sigla, nome, avisos) {
    const chave = [rotulo, sigla, nome].find((c) => c !== '' && tem(cores, c));
    if (chave !== undefined) return cores[chave];
    avisos.avisar('O partido «' + rotulo + '» não tem cor em js/configuracao.js (usa-se uma cor automática).');
    return NLK.corAutomatica(rotulo);
  }

  // colunas com título (as sem título só avisam)
  function lerColunas(linhas, ficheiro, config, avisos) {
    const csv = NLK.csv;
    const cabecalho = linhas[0];
    const largura = Math.max(...linhas.map((linha) => linha.length));
    const colunas = [];
    const ids = new Set();
    for (let k = 1; k < largura; k += 1) {
      const rotulo = csv.semTravessoes(csv.celula(cabecalho, k));
      if (rotulo === '') {
        if (linhas.slice(1).some((linha) => csv.celula(linha, k) !== '')) {
          avisos.avisar(ficheiro + ': a coluna ' + csv.letraDaColuna(k) + ' tem valores mas não tem título (ignorada).');
        }
        continue;
      }
      const legislatura = criarLegislatura(rotulo, config.titulos);
      if (ids.has(legislatura.id)) {
        avisos.avisar(ficheiro + ', célula ' + csv.referencia(cabecalho, k) + ': a legislatura «' + rotulo + '» está repetida (ignorada).');
        continue;
      }
      ids.add(legislatura.id);
      colunas.push({ coluna: k, legislatura });
    }
    return colunas;
  }

  // um partido por linha; totais ficam fora
  function lerLinhasDePartidos(linhas, colunas, ficheiro, avisos) {
    const csv = NLK.csv;
    const brutos = [];
    linhas.slice(1).forEach((campos) => {
      const rotulo = csv.semTravessoes(csv.celula(campos, 0));
      if (rotulo === '') {
        if (colunas.some(({ coluna }) => csv.celula(campos, coluna) !== '')) {
          avisos.avisar(ficheiro + ', linha ' + campos.numero + ': há valores sem o nome do partido (linha ignorada).');
        }
        return;
      }
      if (csv.eTotal(rotulo)) {
        avisos.anotar(ficheiro + ', linha ' + campos.numero + ': linha de total ignorada.');
        return;
      }
      if (brutos.some((b) => b.rotulo === rotulo)) {
        avisos.avisar(ficheiro + ', linha ' + campos.numero + ': o partido «' + rotulo + '» aparece duas vezes.');
      }
      const valores = colunas.map(({ coluna }) => lerLugares(campos[coluna], campos, coluna, ficheiro, avisos));
      brutos.push({ rotulo, valores });
    });
    return brutos; //não faço a mínima ideia de como é que isto funciona mas ok, funciona
  }

  // lê o CSV; opcoes servem outros parlamentos
  NLK.lerAssembleia = function (texto, avisos, opcoes) {
    const csv = NLK.csv;
    const {
      config = NLK.configuracao.assembleia,
      ficheiro = NLK.configuracao.ficheiros.assembleia.split('/').pop(),
    } = opcoes || {};
    // cabeçalho: primeira linha com duas células
    const todas = csv.ler(texto);
    const linhas = todas.slice(Math.max(0, todas.findIndex((l) => l.filter((c) => c.trim() !== '').length >= 2)));
    if (linhas.length < 2) throw csv.erroDeDados(ficheiro + ' não tem legislaturas e partidos.');

    const colunas = lerColunas(linhas, ficheiro, config, avisos);
    if (colunas.length === 0) throw csv.erroDeDados(ficheiro + ' não tem colunas de legislaturas.');
    const brutos = lerLinhasDePartidos(linhas, colunas, ficheiro, avisos);

    // coluna sem nenhum lugar ainda não existe
    const mantidas = colunas
      .map((_, i) => i)
      .filter((i) => brutos.reduce((soma, b) => soma + (b.valores[i] || 0), 0) > 0);
    colunas.forEach((c, i) => {
      if (!mantidas.includes(i)) avisos.anotar(ficheiro + ': a legislatura ' + c.legislatura.rotulo + ' ainda não tem lugares.');
    });
    if (mantidas.length === 0) throw csv.erroDeDados(ficheiro + ' não tem nenhuma legislatura com deputados.');

    const legislaturas = mantidas.map((i) => colunas[i].legislatura);
    if (!config.semNumeracao) nomearLegislaturas(legislaturas);
    legislaturas.forEach((legislatura) => {
      legislatura.governo = tem(config.governos, legislatura.rotulo) ? config.governos[legislatura.rotulo] : null;
    });

    const partidos = brutos.map((bruto, indice) => {
      const { nome, sigla } = separarNome(bruto.rotulo);
      return {
        id: 'p' + indice,
        indice,
        rotulo: bruto.rotulo,
        nome,
        sigla,
        cor: corDoPartido(config.cores, bruto.rotulo, sigla, nome, avisos),
        lugares: mantidas.map((i) => bruto.valores[i]),
      };
    });

    legislaturas.forEach((legislatura) => {
      (legislatura.governo || []).forEach((sigla) => {
        if (!partidos.some((partido) => partido.sigla === sigla)) {
          avisos.avisar('Governo de ' + legislatura.rotulo + ': o partido «' + sigla + '» não existe no CSV (js/configuracao.js).');
        }
      });
    });
    Object.keys(config.governos).forEach((ano) => {
      if (!legislaturas.some((legislatura) => legislatura.rotulo === ano)) {
        avisos.anotar('js/configuracao.js: há um governo para ' + ano + ', mas essa legislatura não está no CSV.');
      }
    });
    return { legislaturas, partidos };
  };

  // lê o CSV e devolve o modelo
  NLK.carregarAssembleia = function () {
    return NLK.csv.carregar(NLK.configuracao.ficheiros.assembleia).then((texto) => {
      const avisos = NLK.criarAvisos();
      const modelo = NLK.lerAssembleia(texto, avisos);
      modelo.avisos = avisos.lista;
      modelo.notas = avisos.notas;
      return modelo;
    });
  };

  // Compara os lugares com a legislatura anterior.
  function comparar(partido, lugares, indice) {
    const linha = { partido, lugares, variacao: null, percentagem: null, novo: false };
    if (indice === 0) return linha;
    const antes = partido.lugares[indice - 1];
    if (antes === null) {
      linha.variacao = lugares;
      linha.novo = true;
      return linha;
    }
    linha.variacao = lugares - antes;
    if (antes > 0) linha.percentagem = linha.variacao / antes;
    return linha;
  }

  // partidos do governo e total de lugares
  function resumirGoverno(legislatura, tabela) {
    if (!legislatura.governo) return null; // deixem o Martim Horta trabalhar, grande PM!
    const linhas = legislatura.governo
      .map((sigla) => tabela.find((linha) => linha.partido.sigla === sigla))
      .filter((linha) => linha !== undefined);
    if (linhas.length === 0) return null;
    return {
      partidos: linhas.map((linha) => linha.partido),
      lugares: linhas.reduce((soma, linha) => soma + linha.lugares, 0),
    };
  }

  // Resume: hemiciclo, tabela e partidos sem lugares
  NLK.resumirLegislatura = function (modelo, indice) {
    const comLugares = [];
    const semLugares = [];
    let total = 0;
    modelo.partidos.forEach((partido) => {
      const lugares = partido.lugares[indice];
      if (lugares === null) return;
      if (lugares === 0) {
        semLugares.push(partido);
        return;
      }
      total += lugares;
      comLugares.push(comparar(partido, lugares, indice));
    });
    const tabela = comLugares
      .slice()
      .sort((a, b) => b.lugares - a.lugares || a.partido.indice - b.partido.indice);
    const legislatura = modelo.legislaturas[indice];
    return {
      legislatura,
      anterior: indice > 0 ? modelo.legislaturas[indice - 1] : null,
      total,
      maioria: total > 0 ? Math.floor(total / 2) + 1 : 0,
      governo: resumirGoverno(legislatura, tabela),
      hemiciclo: comLugares,
      tabela,
      semLugares,
    };
  };

  // dados que o hemiciclo precisa para desenhar
  NLK.dadosDoHemiciclo = function (resumo) {
    return {
      grupos: resumo.hemiciclo.map((linha) => ({
        id: linha.partido.id,
        cor: linha.partido.cor,
        rotulo: linha.partido.rotulo,
        lugares: linha.lugares,
      })),
      total: resumo.total,
      maioria: resumo.maioria,
      governo: resumo.governo ? resumo.governo.partidos.map((partido) => partido.id) : [],
      rotuloTotal: resumo.total === 1 ? 'deputado' : 'deputados',
    };
  };

  // lê a câmara de uma embaixada
  NLK.carregarCamara = function (nacao, camara) {
    const avisos = NLK.criarAvisos();
    return NLK.csv.carregar(camara.ficheiro).then((texto) => ({
      modelo: NLK.lerAssembleia(texto, avisos, {
        ficheiro: camara.ficheiro.split('/').pop(),
        config: { cores: nacao.parlamento.cores, governos: {}, titulos: {}, semNumeracao: true },
      }),
      avisos: avisos.lista,
      notas: avisos.notas,
    }));
  };

  // sem maioria e em lugares
  NLK.ajustesDoParlamento = (resumo) => ({
    rotuloTotal: resumo.total === 1 ? 'lugar' : 'lugares',
    semMaioria: true,
  });
})(window.NLK);
