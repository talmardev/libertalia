'use strict';

// Página inicial: entrada animada e mensagem
(function (NLK) {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;

  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frases = Array.from(inicio.querySelectorAll('.inicio-frase'));
  const descer = inicio.querySelector('.inicio-descer');

  // feriado: sem entrada, tudo já de pé
  const semEntrada = Boolean(NLK.feriados && NLK.feriados.ativo);
  if (semEntrada) inicio.classList.add('sem-entrada');

  function mostrarFrase(frase) {
    frase.classList.add('visivel');
  }

  // Marcos da entrada, avisados por bandeiras.js.
  const eventos = {
    // frase aparece quando a sua bandeira sobe
    aoSubir(indice) {
      if (frases[indice]) mostrarFrase(frases[indice]);
      if (indice === 0) ligarRolagemLenta();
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

  function comTecla(evento) {
    return evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey;
  }

  function nomeDaPagina(endereco) {
    return endereco.pathname.split('/').pop() || 'index.html';
  }

  // ligação clicada, se leva a outra página
  function ligacaoParaOutraPagina(evento) {
    if (evento.button !== 0 || comTecla(evento)) return null;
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

  // rolagem lenta enquanto a entrada dura
  const FATOR_LENTO = 0.1; // fração do que se pede
  const VELOCIDADE_LENTA = 70; // píxeis por segundo, no máximo
  const ATRASO_LENTO = 0.5; // segundos de rolagem em atraso
  const MAXIMO_PENDENTE = VELOCIDADE_LENTA * ATRASO_LENTO;
  const PIXEIS_POR_LINHA = 16; // rodas que medem em linhas
  let pendente = 0; // quanto falta rolar, com sinal
  let posicao = 0; // posição própria, com frações de píxel
  let ultimoQuadro = null;
  let quadroPedido = false;
  let toqueY = null; // onde o dedo estava

  // verdadeiro até a 2.ª bandeira girar 45 graus
  function entradaEmCurso() {
    return NLK.bandeiras.faltaParaGirar(BANDEIRA_DE_REFERENCIA, GIRO_LIVRE) > 0;
  }

  function menuAberto() {
    return document.documentElement.classList.contains('menu-aberto');
  }

  // avança no máximo VELOCIDADE_LENTA por segundo
  function avancar(agora) {
    const segundos = ultimoQuadro === null ? 1 / 60 : Math.min(agora - ultimoQuadro, 50) / 1000;
    ultimoQuadro = agora;
    const limite = VELOCIDADE_LENTA * segundos;
    const passo = Math.max(-limite, Math.min(limite, pendente));
    pendente -= passo;
    // algo mexeu na página: segue a real
    if (Math.abs(window.scrollY - posicao) > 1.5) posicao = window.scrollY;
    posicao += passo;
    window.scrollTo(0, posicao);
    if (pendente !== 0) {
      window.requestAnimationFrame(avancar);
    } else {
      quadroPedido = false;
      ultimoQuadro = null;
    }
  }

  // junta o pedido; a página segue devagar
  function acrescentar(pixeis) {
    pendente = Math.max(-MAXIMO_PENDENTE, Math.min(MAXIMO_PENDENTE, pendente + pixeis * FATOR_LENTO));
    if (quadroPedido) return;
    quadroPedido = true;
    posicao = window.scrollY;
    window.requestAnimationFrame(avancar);
  }

  function aoRolarRato(evento) {
    if (!entradaEmCurso()) {
      desligarRolagemLenta();
      return;
    }
    const horizontal = Math.abs(evento.deltaX) > Math.abs(evento.deltaY);
    if (!evento.cancelable || menuAberto() || comTecla(evento) || horizontal) return;
    evento.preventDefault();
    const unidade = evento.deltaMode === 1 ? PIXEIS_POR_LINHA : evento.deltaMode === 2 ? window.innerHeight : 1;
    acrescentar(evento.deltaY * unidade);
  }

  function aoTocar(evento) {
    if (!entradaEmCurso()) {
      desligarRolagemLenta();
      return;
    }
    const sozinho = evento.touches.length === 1 && !menuAberto();
    toqueY = sozinho ? evento.touches[0].clientY : null;
  }

  // o dedo manda no gesto, sem inércia
  function aoMoverToque(evento) {
    if (toqueY === null || evento.touches.length !== 1 || !evento.cancelable) {
      toqueY = null;
      return;
    }
    const y = evento.touches[0].clientY;
    const delta = toqueY - y;
    toqueY = y;
    evento.preventDefault();
    if (entradaEmCurso()) acrescentar(delta);
    else window.scrollBy(0, delta); // gesto passou o fim da entrada
  }

  // arranca com a 1.ª bandeira
  function ligarRolagemLenta() {
    if (!entradaEmCurso()) return;
    document.addEventListener('wheel', aoRolarRato, { passive: false });
    document.addEventListener('touchstart', aoTocar, { passive: true });
    document.addEventListener('touchmove', aoMoverToque, { passive: false });
  }

  // sai no primeiro pedido depois do fim
  function desligarRolagemLenta() {
    document.removeEventListener('wheel', aoRolarRato);
    document.removeEventListener('touchstart', aoTocar);
    document.removeEventListener('touchmove', aoMoverToque);
  }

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
    NLK.bandeiras.iniciar(eventos, { semEntrada });
  } else {
    frases.forEach(mostrarFrase);
    inicio.classList.add('pronto');
  }
})(window.NLK);
