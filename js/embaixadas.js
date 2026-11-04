'use strict';

// Perfil: a prévia de cada câmara
(function (NLK) {
  const nacao = NLK.configuracao.embaixadas.find((n) => n.id === document.body.getAttribute('data-nacao'));
  if (!nacao) return;

  document.querySelectorAll('.previa[data-camara]').forEach((ligacao) => {
    const camara = nacao.parlamento.camaras.find((c) => c.id === ligacao.getAttribute('data-camara'));
    const contentor = ligacao.querySelector('.hemiciclo');
    const meta = ligacao.querySelector('.previa-meta');
    if (!camara) return;

    // a legislatura mais recente, sem interação
    NLK.carregarCamara(nacao, camara)
      .then(({ modelo, avisos }) => {
        avisos.forEach((aviso) => console.warn(aviso));
        const resumo = NLK.resumirLegislatura(modelo, modelo.legislaturas.length - 1);
        NLK.criarHemiciclo(contentor).definir(Object.assign(NLK.dadosDoHemiciclo(resumo), NLK.ajustesDoParlamento(resumo)));
        meta.textContent = [camara.tipo, 'Legislatura ' + resumo.legislatura.rotulo].filter((parte) => parte).join(' · ');
      })
      .catch((erro) => {
        console.error(erro);
        contentor.hidden = true;
      });
  });
})(window.NLK);
