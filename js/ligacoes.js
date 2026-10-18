'use strict';

// Ligações da página inicial: o cartão da Família Real mostra, como imagem, a árvore genealógica, o
// da Assembleia do Reino o hemiciclo da legislatura mais recente (a última coluna dos dados) e o da
// ASAF o hemiciclo da votação mais recente que já está concluída.
(function (NLK) {
  function cartaoDaFamilia() {
    const contentor = document.getElementById('arvore-cartao');
    if (!contentor || !NLK.carregarFamilia || !NLK.criarArvore) return;
    NLK.criarArvore(contentor, NLK.carregarFamilia(NLK.dadosFamilia), { interativa: false });
  }

  function cartaoDaAssembleia() {
    const contentor = document.getElementById('hemiciclo-cartao');
    if (!contentor || !NLK.carregarAssembleia || !NLK.criarHemiciclo) return;

    const modelo = NLK.carregarAssembleia(NLK.csvAssembleia, NLK.coresPartidos, NLK.governosAssembleia);
    const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);

    // Com governo definido não há legenda "Maioria" por cima, por isso sobra menos espaço no topo.
    const hemiciclo = NLK.criarHemiciclo(contentor, { margemTopo: resumo.governo ? 12 : 40 });
    hemiciclo.definir(NLK.dadosDoHemiciclo(resumo));
  }

  function cartaoDaAsaf() {
    const contentor = document.getElementById('hemiciclo-asaf-cartao');
    if (!contentor || !NLK.carregarAsaf || !NLK.criarHemiciclo) return;

    const modelo = NLK.carregarAsaf(NLK.dadosAsaf);
    const votacao = NLK.votacaoRecenteAsaf(modelo);
    // Sem nenhuma votação ainda, mostra os deputados da última legislatura.
    const dados = votacao
      ? NLK.dadosDaVotacaoAsaf(NLK.resumirVotacaoAsaf(modelo, votacao))
      : NLK.dadosDosDeputadosAsaf(NLK.resumirDeputadosAsaf(modelo, modelo.legislaturas[modelo.legislaturas.length - 1].id));

    // Sem linha da maioria não é preciso espaço por cima dos lugares.
    NLK.criarHemiciclo(contentor, { margemTopo: 12 }).definir(dados);
  }

  cartaoDaFamilia();
  cartaoDaAssembleia();
  cartaoDaAsaf();
})(window.NLK);
