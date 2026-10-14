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

  function criarLegislatura(rotuloBruto) {
    const rotulo = rotuloBruto.trim();
    const id = rotulo.toLowerCase();
    const numerica = /^\d+$/.test(rotulo);
    const titulo = TITULOS_ESPECIAIS[id] || (numerica ? 'Legislatura de ' + rotulo : rotulo);
    const referencia = numerica ? 'legislatura de ' + rotulo : titulo;
    return { id, rotulo, titulo, referencia };
  }

  // Remove o BOM que alguns editores põem no início do CSV.
  function semBom(texto) {
    return texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
  }

  NLK.carregarAssembleia = function (csv, cores) {
    const linhas = lerCsv(semBom(csv));
    const legislaturas = linhas[0].slice(1).map(criarLegislatura);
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
    return {
      legislatura: modelo.legislaturas[indice],
      anterior: indice > 0 ? modelo.legislaturas[indice - 1] : null,
      total,
      maioria: total > 0 ? Math.floor(total / 2) + 1 : 0,
      hemiciclo: comLugares,
      tabela,
      semLugares,
    };
  };
})(window.NLK);
