'use strict';

window.NLK = window.NLK || {};

// Leitor das votações da ASAF
(function (NLK) {
  const { ler, celula, texto, inteiroDaCelula, temColunas, colunaDe, letraDaColuna, referencia, simplificar, semTravessoes } = NLK.csv;

  const PROPOSTA = /^([IVXLCDM]+)\.(\d+)\.(\d+)$/;
  const CODIGOS = { 'a favor': 'F', favor: 'F', contra: 'C', abst: 'A', abstencao: 'A', ausente: 'P', 'nao participou': 'P', 'n/p': 'P' };

  const { tem } = NLK;

  // JSON dos que não votaram; ausente é normal
  function lerNaoVotaram(texto, ficheiro, avisos) {
    const lido = { ficheiro, dados: {} };
    if (texto === null || texto === undefined) return lido;
    let bruto;
    try {
      bruto = JSON.parse(texto.replace(/^\ufeff/, ''));
    } catch (erro) {
      avisos.avisar(ficheiro + ': o JSON não se lê (' + erro.message + '); ignorado.');
      return lido;
    }
    if (bruto === null || typeof bruto !== 'object' || Array.isArray(bruto)) {
      avisos.avisar(ficheiro + ': tem de ser um objeto, como {"I.4": ["Codyn"]}; ignorado.');
      return lido;
    }
    Object.keys(bruto).forEach((chave) => {
      const lista = bruto[chave];
      if (!Array.isArray(lista) || lista.some((n) => typeof n !== 'string')) {
        avisos.avisar(ficheiro + ', «' + chave + '»: tem de ser uma lista de nações entre aspas, como ["Codyn"] (ignorada).');
        return;
      }
      lido.dados[chave] = lista;
    });
    return lido;
  }

  // linhas de cima: uma coluna por proposta
  function encontrarLinhas(topo, cRotulo) {
    const porRotulo = (teste) => topo.find((l) => teste(simplificar(celula(l, cRotulo))));
    return {
      legislatura: porRotulo((t) => t === 'legislatura'),
      votacao: porRotulo((t) => t === 'votacao'),
      proposta: porRotulo((t) => t === 'proposta'),
      titulo: porRotulo((t) => t === 'titulo'),
      descricao: porRotulo((t) => t === 'desc' || t === 'descricao'),
      proponente: porRotulo((t) => /^pr[eo]pon?ente/.test(t)),
      familia: porRotulo((t) => t === 'familia'),
      favor: porRotulo((t) => t === 'a favor'),
      contra: porRotulo((t) => t === 'contra'), // se Libertalia é condeneada, todos os votos deviam ser contra
      abst: porRotulo((t) => t === 'abst'),
      resultado: porRotulo((t) => t === 'resultado'),
      faltam: porRotulo((t) => t === 'faltam'),
    };
  }

  // partidos da grelha de votos, ligados às alocações
  function lerGrelha(linhas, iGrelha, colunas, partidos, ficheiro, avisos) {
    const porId = new Map(partidos.map((p) => [p.id, p]));
    const grelha = [];
    const vistos = new Set();
    linhas.slice(iGrelha + 1).forEach((l) => {
      const nacao = texto(l, colunas.nacao);
      const sigla = texto(l, colunas.partido);
      if (nacao === '' || sigla === '') return;
      const onde = ficheiro + ', linha ' + l.numero;
      const partido = porId.get(nacao + '_' + sigla);
      if (!partido) {
        avisos.avisar(onde + ': o partido «' + sigla + '» (' + nacao + ') não existe nas alocações (ignorado).');
      } else if (vistos.has(partido.id)) {
        avisos.avisar(onde + ': o partido «' + sigla + '» (' + nacao + ') está repetido na grelha (ignorado).');
      } else {
        vistos.add(partido.id);
        grelha.push({ linha: l, partido });
      }
    });
    let faltantes = 0;
    partidos.forEach((partido) => {
      const temLugares = Object.keys(partido.lugares).some((id) => partido.lugares[id] > 0);
      if (temLugares && !vistos.has(partido.id)) {
        faltantes += 1;
        avisos.avisar(ficheiro + ': o partido «' + partido.sigla + '» (' + partido.nacao + ') não está na grelha de votos.');
      }
    });
    return { grelha, faltantes };
  }

  // votos de uma proposta e totais
  function lerVotos(grelha, j, id, legislatura, ficheiro, avisos, ausentes) {
    const votos = {};
    const total = { F: 0, C: 0, A: 0, P: 0 };
    grelha.forEach(({ linha, partido }) => {
      const valor = celula(linha, j);
      const lugares = partido.lugares[legislatura] || 0;
      const naoVotou = ausentes.has(simplificar(partido.nacao));
      if (valor === '') {
        // nação do JSON: vazio é não participou
        if (naoVotou && lugares > 0) {
          votos[partido.id] = 'P';
          total.P += lugares;
        }
        return;
      }
      const chave = simplificar(valor).replace(/\s+/g, ' ');
      const onde = 'Proposta ' + id + ', célula ' + referencia(linha, j);
      const quem = partido.sigla + ' (' + partido.nacao + ')';
      if (chave === 'n/a') {
        if (lugares > 0) avisos.avisar(onde + ': o partido ' + quem + ' tem ' + lugares + ' lugares mas o voto é N/A.');
        return;
      }
      if (!tem(CODIGOS, chave)) {
        avisos.avisar(onde + ': o voto «' + valor + '» não é conhecido (conta como ainda não votou).');
        return;
      }
      if (lugares === 0) {
        avisos.anotar(onde + ': o partido ' + quem + ' votou mas não tem lugares (ignorado).');
        return;
      }
      if (naoVotou && CODIGOS[chave] !== 'P') avisos.avisar(onde + ': ' + partido.nacao + ' está no JSON dos que não votaram mas o CSV tem voto (vale o CSV).');
      votos[partido.id] = CODIGOS[chave];
      total[CODIGOS[chave]] += lugares;
    });
    return { votos, total };
  }

  // Votações: bloco de cima e grelha de votos
  function lerVotacoes(conteudo, ficheiro, partidos, idsDasLegislaturas, avisos, lidoNaoVotaram) {
    const linhas = ler(conteudo);
    const iGrelha = linhas.findIndex((l) => temColunas(l, ['nacao', 'partido']));
    if (iGrelha < 0) {
      avisos.avisar(ficheiro + ': não encontro a grelha de votos por partido (Nação, Partido...); sem votações.');
      return [];
    }
    const cabecalhoDaGrelha = linhas[iGrelha];
    const colunas = { nacao: colunaDe(cabecalhoDaGrelha, 'nacao'), partido: colunaDe(cabecalhoDaGrelha, 'partido') };
    const primeira = Math.max(colunas.nacao, colunas.partido, colunaDe(cabecalhoDaGrelha, 'alianca'), colunaDe(cabecalhoDaGrelha, 'key')) + 1;

    const topo = linhas.slice(0, iGrelha);
    const linhaDosIds = topo.find((l) => l.slice(0, primeira).some((c) => c.trim() === '#'));
    if (!linhaDosIds) {
      avisos.avisar(ficheiro + ': não encontro a linha «#» com o número de cada proposta; sem votações.');
      return [];
    }
    const cRotulo = linhaDosIds.findIndex((c, k) => k < primeira && c.trim() === '#');
    const cima = encontrarLinhas(topo, cRotulo);
    if (!cima.titulo) {
      avisos.avisar(ficheiro + ': não encontro a linha «Titulo»; sem votações.');
      return [];
    }
    const { grelha, faltantes } = lerGrelha(linhas, iGrelha, colunas, partidos, ficheiro, avisos);

    // nações que não votaram (JSON)
    const { ficheiro: ficheiroNV, dados: naoVotaram } = lidoNaoVotaram || lerNaoVotaram(null, '', avisos);
    const nacoesConhecidas = new Set(partidos.map((p) => simplificar(p.nacao)));
    Object.keys(naoVotaram).forEach((chave) => {
      if (!/^[IVXLCDM]+\.\d+(\.\d+)?$/i.test(chave)) avisos.avisar(ficheiroNV + ': «' + chave + '» não é uma quinzena (I.4) nem uma proposta (I.4.1).');
      naoVotaram[chave].forEach((nacao) => {
        if (!nacoesConhecidas.has(simplificar(nacao))) avisos.avisar(ficheiroNV + ', ' + chave + ': a nação «' + nacao + '» não existe nas alocações.');
      });
    });

    const votacoes = [];
    const idsVistos = new Set();
    const largura = Math.max(...linhas.map((l) => l.length));
    for (let j = primeira; j < largura; j += 1) {
      const titulo = texto(cima.titulo, j);
      if (titulo === '') {
        // coluna-modelo ao fundo: só avisa se tiver votos
        if (grelha.some(({ linha }) => !['', 'n/a'].includes(simplificar(celula(linha, j))))) {
          avisos.avisar(ficheiro + ': a coluna ' + letraDaColuna(j) + ' tem votos mas não tem título (ignorada).');
        }
        continue;
      }
      const onde = ficheiro + ', célula ' + referencia(linhaDosIds, j);
      const partes = PROPOSTA.exec(celula(linhaDosIds, j).toUpperCase());
      if (!partes) {
        avisos.avisar(onde + ': «' + celula(linhaDosIds, j) + '» não é um número de proposta como I.2.3 (coluna ignorada).');
        continue;
      }
      const id = partes[0];
      const legislatura = partes[1];
      if (idsVistos.has(id)) {
        avisos.avisar(onde + ': a proposta ' + id + ' aparece duas vezes (só a primeira conta).');
        continue;
      }
      idsVistos.add(id);
      if (!idsDasLegislaturas.includes(legislatura)) {
        avisos.avisar('Proposta ' + id + ': a legislatura ' + legislatura + ' não tem deputados nas alocações (ignorada).');
        continue;
      }
      if (cima.legislatura && celula(cima.legislatura, j).toUpperCase() !== legislatura) {
        avisos.avisar('Proposta ' + id + ': a linha Legislatura diz «' + celula(cima.legislatura, j) + '».');
      }
      if (cima.votacao && celula(cima.votacao, j) !== partes[2]) {
        avisos.avisar('Proposta ' + id + ': a linha Votação diz «' + celula(cima.votacao, j) + '».');
      }
      if (cima.proposta && celula(cima.proposta, j) !== partes[3]) {
        avisos.avisar('Proposta ' + id + ': a linha Proposta diz «' + celula(cima.proposta, j) + '».');
      }

      const ausentes = new Set();
      Object.keys(naoVotaram).forEach((chave) => {
        if ([id, partes[1] + '.' + partes[2]].includes(chave.toUpperCase())) naoVotaram[chave].forEach((n) => ausentes.add(simplificar(n)));
      });
      const { votos, total } = lerVotos(grelha, j, id, legislatura, ficheiro, avisos, ausentes);
      const lugares = partidos.reduce((soma, p) => soma + (p.lugares[legislatura] || 0), 0);
      const faltam = lugares - total.F - total.C - total.A - total.P;

      // totais da folha contra os dos partidos
      [['favor', 'F', 'A FAVOR'], ['contra', 'C', 'CONTRA'], ['abst', 'A', 'ABST']].forEach(([chave, codigo, nome]) => {
        if (!cima[chave]) return;
        const esperado = inteiroDaCelula(cima[chave], j, ficheiro, avisos);
        if (esperado !== total[codigo]) {
          avisos.avisar('Proposta ' + id + ': ' + nome + ' soma ' + total[codigo] + ' nos partidos e a folha diz ' + esperado + '.');
        }
      });
      // grelha incompleta: o aviso do partido chega
      const conferirFaltam = faltantes === 0 && cima.faltam && celula(cima.faltam, j) !== '';
      // a folha pode contar os ausentes
      if (conferirFaltam) {
        const faltamDaFolha = inteiroDaCelula(cima.faltam, j, ficheiro, avisos);
        if (faltamDaFolha !== faltam && faltamDaFolha !== faltam + total.P) {
          avisos.avisar('Proposta ' + id + ': faltam ' + faltam + ' nos partidos e a folha diz ' + celula(cima.faltam, j) + '.');
        }
      }

      // o resultado vem da folha
      let resultado = simplificar(celula(cima.resultado, j)).toUpperCase();
      if (resultado !== '' && resultado !== 'APROVADA' && resultado !== 'REJEITADA') {
        avisos.avisar('Proposta ' + id + ': o resultado «' + celula(cima.resultado, j) + '» não é APROVADA nem REJEITADA (ignorado).');
        resultado = '';
      }
      if (resultado !== '' && total.F + total.C + total.A > 0) {
        const regra = total.F > total.C ? 'APROVADA' : 'REJEITADA';
        if (regra !== resultado) {
          avisos.anotar('Proposta ' + id + ': a folha diz ' + resultado + ' mas a favor (' + total.F + ') e contra (' + total.C + ') dariam ' + regra + '.');
        }
      }

      votacoes.push({
        id,
        legislatura,
        votacao: Number(partes[2]),
        proposta: Number(partes[3]),
        titulo,
        proponente: texto(cima.proponente, j),
        alianca: texto(cima.familia, j) === '0' ? '' : texto(cima.familia, j),
        resultado,
        descricao: semTravessoes(((cima.descricao && cima.descricao[j]) || '').replace(/\r\n?/g, '\n').trim()),
        votos,
      });
    }
    return votacoes;
  }

  NLK.lerVotacoesAsaf = lerVotacoes;
  NLK.lerNaoVotaramAsaf = lerNaoVotaram;
})(window.NLK);
