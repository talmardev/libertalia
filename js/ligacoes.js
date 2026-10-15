'use strict';

// Ligações da página inicial: o cartão da Família Real mostra, como imagem, a árvore genealógica e
// o da Assembleia do Reino o hemiciclo da legislatura mais recente (a última coluna dos dados).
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

  cartaoDaFamilia();
  cartaoDaAssembleia();
})(window.NLK);
