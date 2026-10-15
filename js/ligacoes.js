'use strict';

// Ligações da página inicial: o cartão da Assembleia do Reino mostra, como imagem, o hemiciclo da
// legislatura mais recente (a última coluna dos dados).
(function (NLK) {
  const contentor = document.getElementById('hemiciclo-cartao');
  if (!contentor || !NLK.carregarAssembleia || !NLK.criarHemiciclo) return;

  const modelo = NLK.carregarAssembleia(NLK.csvAssembleia, NLK.coresPartidos, NLK.governosAssembleia);
  const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);

  // Com governo definido não há legenda "Maioria" por cima, por isso sobra menos espaço no topo.
  const hemiciclo = NLK.criarHemiciclo(contentor, { margemTopo: resumo.governo ? 12 : 40 });
  hemiciclo.definir(NLK.dadosDoHemiciclo(resumo));
})(window.NLK);
