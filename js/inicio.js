'use strict';

// Página inicial: entrada animada e mensagem
(function (NLK) {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;

  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frases = Array.from(inicio.querySelectorAll('.inicio-frase'));
  const descer = inicio.querySelector('.inicio-descer');

  function mostrarFrase(frase) {
    frase.classList.add('visivel');
  }

  // Marcos da entrada, avisados por bandeiras.js.
  const eventos = {
    // frase aparece quando a sua bandeira sobe
    aoSubir(indice) {
      if (frases[indice]) mostrarFrase(frases[indice]);
    },
    aoTerminar() {
      inicio.classList.add('pronto');
    },
  };

  // etiqueta desce até à mensagem
  if (descer) {
    descer.addEventListener('click', (evento) => {
      const alvo = document.getElementById('mensagem');
      if (!alvo) return;
      evento.preventDefault();
      const barra = document.getElementById('barra');
      const desvio = barra ? barra.offsetHeight : 0;
      window.scrollTo({
        top: alvo.getBoundingClientRect().top + window.scrollY - desvio,
        behavior: semMovimento ? 'auto' : 'smooth',
      });
    });
  }

  // Cliques cedo esperam pela 2.ª bandeira
  const BANDEIRA_DE_REFERENCIA = 1; // a 2.ª
  const GIRO_LIVRE = 0.5; // 45 dos 90 graus
  const GIRO_COMPLETO = 1; // 90 graus
  let temporizador = 0;

  function nomeDaPagina(endereco) {
    return endereco.pathname.split('/').pop() || 'index.html';
  }

  // ligação clicada, se leva a outra página
  function ligacaoParaOutraPagina(evento) {
    const comTecla = evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey;
    if (evento.button !== 0 || comTecla) return null;
    if (!(evento.target instanceof Element)) return null;
    const ligacao = evento.target.closest('a[href]');
    if (!(ligacao instanceof HTMLAnchorElement) || ligacao.hasAttribute('download')) return null;
    if (ligacao.target && ligacao.target !== '_self') return null;
    const destino = new URL(ligacao.href);
    const mesmaPagina =
      destino.origin === window.location.origin && nomeDaPagina(destino) === nomeDaPagina(window.location);
    return mesmaPagina ? null : ligacao;
  }

  document.addEventListener(
    'click',
    (evento) => {
      const ligacao = NLK.bandeiras && ligacaoParaOutraPagina(evento);
      if (!ligacao) return;
      if (NLK.bandeiras.faltaParaGirar(BANDEIRA_DE_REFERENCIA, GIRO_LIVRE) === 0) return;
      evento.preventDefault();
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(
        () => window.location.assign(ligacao.href),
        NLK.bandeiras.faltaParaGirar(BANDEIRA_DE_REFERENCIA, GIRO_COMPLETO)
      );
    },
    true
  );
  // pagehide cancela o clique adiado (cache do browser)
  window.addEventListener('pagehide', () => window.clearTimeout(temporizador));

  // ano da mensagem vem de NLK.anoAtual
  document.querySelectorAll('.ano-atual').forEach((elemento) => {
    elemento.textContent = String(NLK.anoAtual());
  });

  // mensagem entra suave ao chegar ao ecrã
  const aRevelar = Array.from(document.querySelectorAll('.revelar'));
  if (semMovimento || !('IntersectionObserver' in window)) {
    aRevelar.forEach((elemento) => elemento.classList.add('visivel'));
  } else {
    const vigia = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add('visivel');
          vigia.unobserve(entrada.target);
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -6% 0px' }
    );
    aRevelar.forEach((elemento) => vigia.observe(elemento));
  }

  if (NLK.bandeiras) {
    NLK.bandeiras.iniciar(eventos);
  } else {
    frases.forEach(mostrarFrase);
    inicio.classList.add('pronto');
  }
})(window.NLK);
