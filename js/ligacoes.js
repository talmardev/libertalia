'use strict';

// Cartões com imagem na página inicial
(function (NLK) {
  // sem dados fica o cartão sem imagem
  function semImagem(erro) {
    console.warn(erro.message);
  }

  function cartaoDaFamilia() {
    const contentor = document.getElementById('arvore-cartao');
    if (!contentor || !NLK.carregarFamilia || !NLK.criarArvore) return;
    NLK.criarArvore(contentor, NLK.carregarFamilia(NLK.dadosFamilia), { interativa: false });
  }

  function cartaoDaAssembleia() {
    const contentor = document.getElementById('hemiciclo-cartao');
    if (!contentor || !NLK.carregarAssembleia || !NLK.criarHemiciclo) return;

    NLK.carregarAssembleia().then((modelo) => {
      const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);

      // sem rótulo da maioria, margem menor
      const hemiciclo = NLK.criarHemiciclo(contentor, { margemTopo: resumo.governo ? 12 : 40 });
      hemiciclo.definir(NLK.dadosDoHemiciclo(resumo));
    }, semImagem);
  }

  function cartaoDaConstituicao() {
    const contentor = document.getElementById('organograma-cartao');
    if (!contentor || !NLK.dadosOrganograma || !NLK.criarOrganograma) return;
    NLK.criarOrganograma(contentor, NLK.dadosOrganograma, { interativo: false, semLegenda: true });
  }

  function cartaoDaAsaf() {
    const contentor = document.getElementById('hemiciclo-asaf-cartao');
    if (!contentor || !NLK.carregarAsaf || !NLK.criarHemiciclo) return;

    NLK.carregarAsaf({ soDeputados: true }).then((modelo) => {
      const resumo = NLK.resumirDeputadosAsaf(modelo, modelo.legislaturas[modelo.legislaturas.length - 1].id);

      // Sem linha da maioria, margem pequena
      NLK.criarHemiciclo(contentor, { margemTopo: 12 }).definir(NLK.dadosDosDeputadosAsaf(resumo));
    }, semImagem);
  }

  cartaoDaFamilia();
  cartaoDaAssembleia();
  cartaoDaConstituicao();
  cartaoDaAsaf();
})(window.NLK);
