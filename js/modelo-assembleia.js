'use strict';

window.NLK = window.NLK || {};

(function (NLK) {
  const COR_SEM_DEFINICAO = '#9aa3b2';
  const TITULOS_ESPECIAIS = { constituintes: 'Assembleia Constituinte' };

  // Lê CSV simples, com suporte a campos entre aspas.
  function lerCsv(texto) {
    const linhas = [];
    let linha = [];
    let campo = '';
    let entreAspas = false;
    for (let i = 0; i < texto.length; i += 1) {
      const c = texto[i];
      if (entreAspas) {
        if (c === '"' && texto[i + 1] === '"') {
          campo += '"';
          i += 1;
        } else if (c === '"') {
          entreAspas = false;
        } else {
          campo += c;
        }
      } else if (c === '"') {
        entreAspas = true;
      } else if (c === ',') {
        linha.push(campo);
        campo = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && texto[i + 1] === '\n') i += 1;
        linha.push(campo);
        campo = '';
        linhas.push(linha);
        linha = [];
      } else {
        campo += c;
      }
    }
    if (campo !== '' || linha.length > 0) {
      linha.push(campo);
      linhas.push(linha);
    }
    return linhas.filter((l) => l.some((c) => c.trim() !== ''));
  }

  // "Nome (SIGLA)" passa a nome e sigla. Parênteses com dígitos (anos) ficam no nome.
  function separarNome(rotulo) {
    const partes = /^(.*?)\s*\(([^()0-9]+)\)\s*$/.exec(rotulo);
    return partes ? { nome: partes[1], sigla: partes[2].trim() } : { nome: rotulo, sigla: '' };
  }

  // Célula vazia: null (partido inexistente). Zero: partido sem lugares.
  function lerLugares(valor) {
    const texto = (valor || '').trim();
    if (texto === '') return null;
    const n = Number(texto);
    if (Number.isInteger(n) && n >= 0) return n;
    console.warn('Assembleia: valor inválido "' + texto + '" ignorado.');
    return null;
  }

  const ROMANOS = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];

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

  function criarLegislatura(rotuloBruto) {
    const rotulo = rotuloBruto.trim();
    const id = rotulo.toLowerCase();
    const numerica = /^\d+$/.test(rotulo);
    return { id, rotulo, numerica, titulo: TITULOS_ESPECIAIS[id] || rotulo };
  }

  // Colunas com ano são numeradas pela ordem (I, II, ...) e vão do ano da coluna ao ano da seguinte.
  // A última não tem fim conhecido: fica "desde" o seu ano.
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

  // Remove o BOM que alguns editores põem no início do CSV.
  function semBom(texto) {
    return texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
  }

  NLK.carregarAssembleia = function (csv, cores, governos) {
    const linhas = lerCsv(semBom(csv));
    const legislaturas = linhas[0].slice(1).map(criarLegislatura);
    nomearLegislaturas(legislaturas);
    legislaturas.forEach((legislatura) => {
      legislatura.governo = (governos && governos[legislatura.rotulo]) || null;
    });
    const partidos = linhas.slice(1).map((campos, indice) => {
      const rotulo = campos[0].trim();
      const { nome, sigla } = separarNome(rotulo);
      return {
        id: 'p' + indice,
        indice,
        rotulo,
        nome,
        sigla,
        cor: cores[indice] || COR_SEM_DEFINICAO,
        lugares: legislaturas.map((_, k) => lerLugares(campos[k + 1])),
      };
    });
    if (cores.length !== partidos.length) {
      console.warn('Assembleia: ' + partidos.length + ' partidos para ' + cores.length + ' cores.');
    }
    legislaturas.forEach((legislatura) => {
      (legislatura.governo || []).forEach((sigla) => {
        if (!partidos.some((partido) => partido.sigla === sigla)) {
          console.warn('Assembleia: sigla de governo "' + sigla + '" desconhecida em ' + legislatura.rotulo + '.');
        }
      });
    });
    return { legislaturas, partidos };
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

  // Partidos do governo com lugares, pela ordem dada nos dados, e o total de deputados. Null sem governo definido.
  function resumirGoverno(legislatura, tabela) {
    if (!legislatura.governo) return null;
    const linhas = legislatura.governo
      .map((sigla) => tabela.find((linha) => linha.partido.sigla === sigla))
      .filter((linha) => linha !== undefined);
    if (linhas.length === 0) return null;
    return {
      partidos: linhas.map((linha) => linha.partido),
      lugares: linhas.reduce((soma, linha) => soma + linha.lugares, 0),
    };
  }

  // Resume uma legislatura: hemiciclo (ordem do CSV), tabela (mais lugares primeiro) e partidos sem lugares.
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

  // Os dados que o hemiciclo precisa para desenhar uma legislatura resumida (ver criarHemiciclo).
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
})(window.NLK);
