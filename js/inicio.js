'use strict';

// Página inicial: cada declaração do lema aparece com a sua bandeira, a etiqueta "Desça para
// continuar" aparece no fim da entrada, a mensagem de Sua Majestade surge ao descer e o ano da
// mensagem vem do relógio de quem abre o site.
(function (NLK) {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;

  // Menor ano que a mensagem mostra, e o que fica quando a data não se pode determinar.
  const ANO_MINIMO = 2026;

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

  // Ano da mensagem: o do relógio do dispositivo de quem abre o site, nunca abaixo de ANO_MINIMO.
  // Se não for possível saber a data, fica o ano que já está escrito no HTML (o mesmo ANO_MINIMO).
  function anoAtual() {
    try {
      const ano = new Date().getFullYear();
      return Number.isFinite(ano) ? Math.max(ANO_MINIMO, ano) : ANO_MINIMO;
    } catch (erro) {
      return ANO_MINIMO;
    }
  }

  document.querySelectorAll('.ano-atual').forEach((elemento) => {
    elemento.textContent = String(anoAtual());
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
