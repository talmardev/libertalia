'use strict';

// Prévias dos parlamentos, no perfil e na lista
(function (NLK) {
  function nacaoDe(ligacao) {
    const id = ligacao.getAttribute('data-nacao') || document.body.getAttribute('data-nacao');
    return NLK.configuracao.embaixadas.find((n) => n.id === id);
  }

  function falhou(contentor, erro) {
    console.error(erro);
    contentor.hidden = true;
  }

  // câmaras das nações, legislatura mais recente
  document.querySelectorAll('.previa[data-camara]').forEach((ligacao) => {
    const nacao = nacaoDe(ligacao);
    const camara = nacao && nacao.parlamento.camaras.find((c) => c.id === ligacao.getAttribute('data-camara'));
    const contentor = ligacao.querySelector('.hemiciclo');
    const meta = ligacao.querySelector('.previa-meta');
    if (!camara) return;

    NLK.carregarCamara(nacao, camara)
      .then(({ modelo, avisos }) => {
        avisos.forEach((aviso) => console.warn(aviso));
        const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);
        NLK.criarHemiciclo(contentor).definir(Object.assign(NLK.dadosDoHemiciclo(resumo), NLK.ajustesDoParlamento(resumo)));
        meta.textContent = [camara.tipo, 'Legislatura ' + resumo.legislatura.rotulo].filter((parte) => parte).join(' · ');
      })
      .catch((erro) => falhou(contentor, erro));
  });

  // bandeiras ao vento no fim do perfil
  const faixa = document.querySelector('.perfil-bandeiras');
  const donaDaFaixa = faixa && nacaoDe(faixa);
  if (donaDaFaixa && NLK.criarBandeiras) {
    const tela = faixa.querySelector('canvas');
    const palco = faixa.querySelector('.perfil-bandeiras-palco');
    const imagens = ['media/bandeira.png', donaDaFaixa.bandeira];
    // Libertalia à esquerda, a nação à direita
    const bandeiras = NLK.criarBandeiras(tela, palco, 2, { imagens, ordem: [0, 1] });
    if (bandeiras) bandeiras.iniciar({}, { semEntrada: true });
  }

  // Assembleia do Reino, na lista geral
  document.querySelectorAll('.previa[data-assembleia]').forEach((ligacao) => {
    const contentor = ligacao.querySelector('.hemiciclo');
    NLK.carregarAssembleia()
      .then((modelo) => {
        const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);
        NLK.criarHemiciclo(contentor, { margemTopo: resumo.governo ? 12 : 40 }).definir(NLK.dadosDoHemiciclo(resumo));
        ligacao.querySelector('.previa-meta').textContent = resumo.legislatura.titulo;
      })
      .catch((erro) => falhou(contentor, erro));
  });
})(window.NLK);
