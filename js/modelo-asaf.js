'use strict';

window.NLK = window.NLK || {};

// Modelo da ASAF: dados e contas das vistas
(function (NLK) {
  const { coresDosVotos, corFalta: COR_FALTA, corAusente: COR_AUSENTE, quinzenasTerminadas = [] } = NLK.configuracao.asaf;

  // votos pela ordem da legenda (código dos dados)
  NLK.votosAsaf = [
    { codigo: 'F', nome: 'A favor', cor: coresDosVotos.F },
    { codigo: 'C', nome: 'Contra', cor: coresDosVotos.C },
    { codigo: 'A', nome: 'Abstenção', cor: coresDosVotos.A },
  ];
  NLK.corFaltaAsaf = COR_FALTA;
  NLK.corAusenteAsaf = COR_AUSENTE;

  const FALTA = { codigo: '', nome: 'Ainda não votou', cor: COR_FALTA };
  const AUSENTE = { codigo: 'P', nome: 'Não participou', cor: COR_AUSENTE };

  // célula vazia numa quinzena acabada conta como ausente
  function votoPorCodigo(codigo, terminada) {
    const voto = NLK.votosAsaf.find((v) => v.codigo === codigo);
    if (voto) return voto;
    return codigo === AUSENTE.codigo || (terminada && !codigo) ? AUSENTE : FALTA;
  }

  function quinzenaTerminada(votacao) {
    const id = (votacao.legislatura + '.' + votacao.votacao).toLowerCase();
    return quinzenasTerminadas.some((q) => q.toLowerCase() === id);
  }

  function lugaresDe(partido, legislatura) {
    return partido.lugares[legislatura] || 0;
  }

  NLK.criarModeloAsaf = function (dados) {
    const ordemAlianca = new Map(dados.aliancas.map((a, i) => [a.sigla, i]));
    const corAlianca = new Map(dados.aliancas.map((a) => [a.sigla, a.cor]));

    // Ordem: aliança, depois nação, ordenação estável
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

  // agrupa por nação, a maior primeiro
  function agruparPorNacao(modelo, linhas) {
    const grupos = modelo.nacoes.map((n, i) => ({ nacao: n.nome, ordem: i, partidos: [] }));
    const porNome = new Map(grupos.map((g) => [g.nacao, g]));
    linhas.forEach((linha) => porNome.get(linha.partido.nacao).partidos.push(linha));
    grupos.forEach((g) => {
      g.partidos.sort((a, b) => b.lugares - a.lugares || a.partido.ordem - b.partido.ordem);
      g.lugares = g.partidos.reduce((s, l) => s + l.lugares, 0);
      g.ids = g.partidos.map((l) => l.partido.id);
    });
    return grupos.filter((g) => g.lugares > 0).sort((a, b) => b.lugares - a.lugares || a.ordem - b.ordem);
  }

  // Agrupa por aliança, pela ordem do hemiciclo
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

  // deputados da legislatura, por nação e aliança
  NLK.resumirDeputadosAsaf = function (modelo, idLegislatura) {
    const linhas = modelo.partidos
      .map((partido) => ({ partido, lugares: lugaresDe(partido, idLegislatura) }))
      .filter((l) => l.lugares > 0);
    const total = linhas.reduce((s, l) => s + l.lugares, 0);
    return {
      legislatura: modelo.legislaturas[indiceDaLegislatura(modelo, idLegislatura)],
      total,
      linhas,
      aliancas: agruparPorAlianca(modelo, linhas),
      porNacao: agruparPorNacao(modelo, linhas),
    };
  };

  // dados do hemiciclo, na cor da aliança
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

  // Uma votação: totais, estado e votos
  NLK.resumirVotacaoAsaf = function (modelo, votacao) {
    const terminada = quinzenaTerminada(votacao);
    const linhas = modelo.partidos
      .map((partido) => ({
        partido,
        lugares: lugaresDe(partido, votacao.legislatura),
        voto: votoPorCodigo(votacao.votos[partido.id], terminada),
      }))
      .filter((l) => l.lugares > 0);

    const totais = { F: 0, C: 0, A: 0, P: 0, faltam: 0, total: 0 };
    linhas.forEach((l) => {
      totais.total += l.lugares;
      if (l.voto.codigo === '') totais.faltam += l.lugares;
      else totais[l.voto.codigo] += l.lugares;
    });

    // resultado da folha é provisório se faltam votos
    const daFolha = votacao.resultado === 'APROVADA' ? 'aprovada' : votacao.resultado === 'REJEITADA' ? 'rejeitada' : null;
    const resultado = daFolha || (totais.F > totais.C ? 'aprovada' : 'rejeitada');
    const temVotos = totais.F + totais.C + totais.A > 0;
    const decidido = totais.faltam === 0 && temVotos;
    const estado = decidido ? resultado : 'em-curso';

    const porNacao = agruparPorNacao(modelo, linhas);
    porNacao.forEach((n) => {
      n.F = 0;
      n.C = 0;
      n.A = 0;
      n.P = 0;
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

  // dados do hemiciclo, na cor do voto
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

  // textos partilhados pela página e pela imagem

  // sob o título: "I.2.3 · Proposta de LNH"
  NLK.descreverVotacaoAsaf = (votacao) =>
    votacao.id +
    (votacao.proponente ? ' · Proposta de ' + votacao.proponente : '') +
    (votacao.alianca ? ', aliança ' + votacao.alianca : '');

  // Selo (Aprovada, Rejeitada, Em curso) e frase
  NLK.descreverEstadoAsaf = function (resumo) {
    const t = resumo.totais;
    let texto;
    if (resumo.estado === 'em-curso') {
      texto =
        t.faltam === t.total - t.P
          ? 'Ainda ninguém votou.'
          : 'Faltam votar ' + NLK.formatarInteiro(t.faltam) + NLK.ESPACO_FIXO + (t.faltam === 1 ? 'deputado' : 'deputados') + '.';
      if (resumo.provisorio) texto += ' Por agora, a proposta está ' + resumo.provisorio + '.';
    } else {
      texto =
        NLK.formatarInteiro(t.F) + ' a favor, ' + NLK.formatarInteiro(t.C) + ' contra e ' +
        NLK.formatarInteiro(t.A) + (t.A === 1 ? ' abstenção.' : ' abstenções.');
    }
    if (t.P > 0) {
      texto += ' ' + NLK.formatarInteiro(t.P) + NLK.ESPACO_FIXO + (t.P === 1 ? 'deputado não participou.' : 'deputados não participaram.');
    }
    return { rotulo: ROTULOS_ESTADO[resumo.estado], texto };
  };

  // legenda dos votos, ausentes e faltas
  NLK.legendaDosVotosAsaf = function (resumo) {
    const itens = NLK.votosAsaf.map((v) => ({ cor: v.cor, nome: v.nome, lugares: resumo.totais[v.codigo] }));
    if (resumo.totais.P > 0) itens.push({ cor: COR_AUSENTE, nome: 'Não participaram', lugares: resumo.totais.P });
    if (resumo.totais.faltam > 0) itens.push({ cor: COR_FALTA, nome: 'Ainda não votaram', lugares: resumo.totais.faltam });
    return itens;
  };
})(window.NLK);
