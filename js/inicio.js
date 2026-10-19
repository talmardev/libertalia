'use strict';

// Página inicial: cada declaração do lema aparece com a sua bandeira, a etiqueta "Desça para
// continuar" aparece no fim da entrada, a mensagem de Sua Majestade surge ao descer e o ano da
// mensagem vem do relógio de quem abre o site. Durante a entrada, sair para outra página espera
// pelas bandeiras.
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
    // Cada declaração aparece ao mesmo tempo que a sua bandeira começa a subir.
    aoSubir(indice) {
      if (frases[indice]) mostrarFrase(frases[indice]);
    },
    aoTerminar() {
      inicio.classList.add('pronto');
    },
  };

  // Etiqueta para continuar: desce até à mensagem, por baixo da barra fixa.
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

  // Para dar tempo a ver as bandeiras a subir, um clique numa ligação para outra página, feito antes
  // de a 2.ª bandeira girar 45 graus, só abre a página quando ela completar os 90 graus. Depois dos
  // 45 graus os cliques funcionam como sempre. Não muda nada na interface.
  const BANDEIRA_DE_REFERENCIA = 1; // a 2.ª
  const GIRO_LIVRE = 0.5; // 45 dos 90 graus
  const GIRO_COMPLETO = 1; // 90 graus
  let temporizador = 0;

  function nomeDaPagina(endereco) {
    return endereco.pathname.split('/').pop() || 'index.html';
  }

  // A ligação em que se clicou, se o clique levaria a outra página neste separador. Ficam de fora as
  // âncoras da própria página, as ligações para a página inicial, os novos separadores e os cliques
  // com teclas (Ctrl, Maiúsculas...) que também os abrem.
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
  // Se a página for deixada por outro meio (botão de voltar, endereço), o clique adiado cai: ao
  // regressar (a página pode vir da cache do browser) não deve levar a lado nenhum.
  window.addEventListener('pagehide', () => window.clearTimeout(temporizador));

  // Ano da mensagem: o do relógio do dispositivo de quem abre o site (NLK.anoAtual, em util.js).
  document.querySelectorAll('.ano-atual').forEach((elemento) => {
    elemento.textContent = String(NLK.anoAtual());
  });

  // A mensagem de Sua Majestade aparece quando chega ao ecrã.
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
