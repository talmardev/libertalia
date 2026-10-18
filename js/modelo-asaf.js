'use strict';

window.NLK = window.NLK || {};

// Modelo da ASAF: junta os dados (js/dados-asaf.js) e calcula o que as vistas mostram.
(function (NLK) {
  const COR_FALTA = '#9aa3b2';

  // Votos por ordem de legenda. O código é o que vem nos dados.
  NLK.votosAsaf = [
    { codigo: 'F', nome: 'A favor', cor: '#1f9d55' },
    { codigo: 'C', nome: 'Contra', cor: '#d93a35' },
    { codigo: 'A', nome: 'Abstenção', cor: '#f2c200' },
  ];
  NLK.corFaltaAsaf = COR_FALTA;

  const FALTA = { codigo: '', nome: 'Ainda não votou', cor: COR_FALTA };

  function votoPorCodigo(codigo) {
    return NLK.votosAsaf.find((v) => v.codigo === codigo) || FALTA;
  }

  function lugaresDe(partido, legislatura) {
    return partido.lugares[legislatura] || 0;
  }

  NLK.carregarAsaf = function (dados) {
    const ordemAlianca = new Map(dados.aliancas.map((a, i) => [a.sigla, i]));
    const corAlianca = new Map(dados.aliancas.map((a) => [a.sigla, a.cor]));

    // A ordem do hemiciclo é a das alianças (da esquerda para a direita) e, dentro de cada uma, a
    // das alocações (por nação). A ordenação é estável.
    const partidos = dados.partidos
      .map((p, i) => ({
        id: p.id,
        nacao: p.nacao,
        sigla: p.sigla,
        alianca: p.alianca,
        cor: corAlianca.get(p.alianca) || COR_FALTA,
        rotulo: p.sigla + ' (' + p.nacao + ')',
        lugares: p.lugares,
        ordem: i,
      }))
      .sort((a, b) => ordemAlianca.get(a.alianca) - ordemAlianca.get(b.alianca) || a.ordem - b.ordem);

    return {
      legislaturas: dados.legislaturas,
      nacoes: dados.nacoes,
      aliancas: dados.aliancas,
      partidos,
      votacoes: dados.votacoes,
    };
  };

  function indiceDaLegislatura(modelo, id) {
    return modelo.legislaturas.findIndex((l) => l.id === id);
  }

  // Agrupa partidos por nação, da que tem mais lugares para a que tem menos (empate: ordem da folha).
  // "ids" são os partidos da nação que o hemiciclo desenha, para destacar a nação inteira.
  function agruparPorNacao(modelo, linhas) {
    const grupos = modelo.nacoes.map((n, i) => ({ nacao: n.nome, influencia: n.influencia, ordem: i, partidos: [] }));
    const porNome = new Map(grupos.map((g) => [g.nacao, g]));
    linhas.forEach((linha) => porNome.get(linha.partido.nacao).partidos.push(linha));
    grupos.forEach((g) => {
      g.partidos.sort((a, b) => b.lugares - a.lugares || a.partido.ordem - b.partido.ordem);
      g.lugares = g.partidos.reduce((s, l) => s + l.lugares, 0);
      g.ids = g.partidos.map((l) => l.partido.id);
    });
    return grupos.filter((g) => g.lugares > 0).sort((a, b) => b.lugares - a.lugares || a.ordem - b.ordem);
  }

  // Agrupa partidos por aliança, pela ordem das alianças (a do hemiciclo, da esquerda para a direita).
  // "ids" são os partidos da aliança que o hemiciclo desenha, para destacar a aliança inteira.
  function agruparPorAlianca(modelo, linhas) {
    return modelo.aliancas
      .map((a) => {
        const partidos = linhas.filter((l) => l.partido.alianca === a.sigla);
        return {
          sigla: a.sigla,
          cor: a.cor,
          lugares: partidos.reduce((s, l) => s + l.lugares, 0),
          ids: partidos.map((l) => l.partido.id),
        };
      })
      .filter((a) => a.lugares > 0);
  }

  // Deputados de uma legislatura: partidos com lugares, por nação e por aliança.
  NLK.resumirDeputadosAsaf = function (modelo, idLegislatura) {
    const linhas = modelo.partidos
      .map((partido) => ({ partido, lugares: lugaresDe(partido, idLegislatura) }))
      .filter((l) => l.lugares > 0);
    const total = linhas.reduce((s, l) => s + l.lugares, 0);
    return {
      legislatura: modelo.legislaturas[indiceDaLegislatura(modelo, idLegislatura)],
      ultima: idLegislatura === modelo.legislaturas[modelo.legislaturas.length - 1].id,
      total,
      linhas,
      aliancas: agruparPorAlianca(modelo, linhas),
      porNacao: agruparPorNacao(modelo, linhas),
    };
  };

  // Dados para NLK.criarHemiciclo: um grupo por partido, na cor da sua aliança.
  NLK.dadosDosDeputadosAsaf = function (resumo) {
    return {
      grupos: resumo.linhas.map((l) => ({
        id: l.partido.id,
        cor: l.partido.cor,
        rotulo: l.partido.rotulo + ' · ' + l.partido.alianca,
        lugares: l.lugares,
      })),
      total: resumo.total,
      rotuloTotal: 'deputados',
      semMaioria: true,
    };
  };

  // Uma votação: totais, estado e como votou cada partido e cada nação.
  NLK.resumirVotacaoAsaf = function (modelo, votacao) {
    const linhas = modelo.partidos
      .map((partido) => ({
        partido,
        lugares: lugaresDe(partido, votacao.legislatura),
        voto: votoPorCodigo(votacao.votos[partido.id]),
      }))
      .filter((l) => l.lugares > 0);

    const totais = { F: 0, C: 0, A: 0, faltam: 0, total: 0 };
    linhas.forEach((l) => {
      totais.total += l.lugares;
      if (l.voto.codigo === '') totais.faltam += l.lugares;
      else totais[l.voto.codigo] += l.lugares;
    });

    // Com lugares por votar o resultado da folha é só o de agora. Sem nenhum voto não há resultado.
    const daFolha = votacao.resultado === 'APROVADA' ? 'aprovada' : votacao.resultado === 'REJEITADA' ? 'rejeitada' : null;
    const resultado = daFolha || (totais.F > totais.C ? 'aprovada' : 'rejeitada');
    const decidido = totais.faltam === 0 && totais.total > 0;
    const temVotos = totais.F + totais.C + totais.A > 0;
    const estado = decidido ? resultado : 'em-curso';

    const porNacao = agruparPorNacao(modelo, linhas);
    porNacao.forEach((n) => {
      n.F = 0;
      n.C = 0;
      n.A = 0;
      n.faltam = 0;
      n.partidos.forEach((l) => {
        if (l.voto.codigo === '') n.faltam += l.lugares;
        else n[l.voto.codigo] += l.lugares;
      });
    });

    return {
      votacao,
      legislatura: modelo.legislaturas[indiceDaLegislatura(modelo, votacao.legislatura)],
      totais,
      estado,
      provisorio: !decidido && temVotos ? resultado : null,
      linhas,
      porNacao,
    };
  };

  // Dados para NLK.criarHemiciclo: um grupo por partido, na cor do seu voto (cinzento se ainda não votou).
  NLK.dadosDaVotacaoAsaf = function (resumo) {
    return {
      grupos: resumo.linhas.map((l) => ({
        id: l.partido.id,
        cor: l.voto.cor,
        rotulo: l.partido.rotulo + ' · ' + l.voto.nome.toLowerCase(),
        lugares: l.lugares,
      })),
      total: resumo.totais.total,
      rotuloTotal: 'deputados',
      semMaioria: true,
    };
  };

  const ROTULOS_ESTADO = { aprovada: 'Aprovada', rejeitada: 'Rejeitada', 'em-curso': 'Em curso' };
  const ESPACO_FIXO = String.fromCharCode(160);

  // Textos de uma votação, na página e na imagem que se descarrega.

  // Por baixo do título da proposta: "I.2.3 · Proposta de LNH (Herya), aliança I&D".
  NLK.descreverVotacaoAsaf = (votacao) =>
    votacao.id +
    (votacao.proponente ? ' · Proposta de ' + votacao.proponente : '') +
    (votacao.alianca ? ', aliança ' + votacao.alianca : '');

  // O selo do estado (Aprovada, Rejeitada ou Em curso) e a frase que o acompanha.
  NLK.descreverEstadoAsaf = function (resumo) {
    const t = resumo.totais;
    let texto;
    if (resumo.estado === 'em-curso') {
      texto =
        t.faltam === t.total
          ? 'Ainda ninguém votou.'
          : 'Faltam votar ' + NLK.formatarInteiro(t.faltam) + ESPACO_FIXO + (t.faltam === 1 ? 'deputado' : 'deputados') + '.';
      if (resumo.provisorio) texto += ' Por agora, a proposta está ' + resumo.provisorio + '.';
    } else {
      texto =
        NLK.formatarInteiro(t.F) + ' a favor, ' + NLK.formatarInteiro(t.C) + ' contra e ' +
        NLK.formatarInteiro(t.A) + (t.A === 1 ? ' abstenção.' : ' abstenções.');
    }
    return { rotulo: ROTULOS_ESTADO[resumo.estado], texto };
  };

  // Legenda dos votos: um item por voto e, se faltar alguém, os que ainda não votaram.
  NLK.legendaDosVotosAsaf = function (resumo) {
    const itens = NLK.votosAsaf.map((v) => ({ cor: v.cor, nome: v.nome, lugares: resumo.totais[v.codigo] }));
    if (resumo.totais.faltam > 0) itens.push({ cor: COR_FALTA, nome: 'Ainda não votaram', lugares: resumo.totais.faltam });
    return itens;
  };

  // A votação mais recente que já tem todos os votos. Sem nenhuma, a mais recente de todas.
  NLK.votacaoRecenteAsaf = function (modelo) {
    const decididas = modelo.votacoes.filter((v) => NLK.resumirVotacaoAsaf(modelo, v).estado !== 'em-curso');
    const lista = decididas.length > 0 ? decididas : modelo.votacoes;
    return lista.length > 0 ? lista[lista.length - 1] : null;
  };
})(window.NLK);
