'use strict';

// Aviso de feriado: bandeira e texto
(function (NLK) {
  // Feriados por dia e mês: acrescentar aqui
  const FERIADOS = [
    {
      id: 'estabelecimento',
      dia: 7,
      mes: 5,
      ocasiao: 'Dia do Estabelecimento de Libertalia',
      texto: 'Esta é a bandeira que nos une, feliz Dia do Estabelecimento',
    },
    {
      id: 'libertalia',
      dia: 1,
      mes: 6,
      ocasiao: 'Dia de Libertalia',
      texto: 'Hoje é o Dia de Libertalia, Viva Libertalia!',
    },
    {
      id: 'cidadao',
      dia: 11,
      mes: 8,
      ocasiao: 'Dia do Cidadão',
      texto:
        'Em Libertalia o Cidadão é o pilar da nossa Democracia, hoje é o dia de todos os cidadãos. Feliz Dia do Cidadão',
    },
    {
      id: 'democracia',
      dia: 14,
      mes: 9,
      ocasiao: 'Dia da Democracia',
      texto:
        'Sem Democracia, o nosso País não existiria. Nunca a devemos tomar como garantida, todos devemos garantir que ela não se torna mito. Viva a Democracia! Viva Libertalia!',
    },
    {
      id: 'independencia',
      dia: 23,
      mes: 11,
      ocasiao: 'Dia da Declaração de Independência',
      texto: 'Hoje em 1937 foi declarada a nossa independência. Viva Libertalia!',
    },
  ];

  const CHAVE_SESSAO = 'nlk-sessao';
  const ENTRADA_DO_TEXTO = 1200; // milissegundos, como no CSS
  const PERMANENCIA = 7000; // milissegundos, com tudo à vista
  const SAIDA = 600; // milissegundos, como no CSS
  const TEMPO_MAXIMO = 15000; // sem bandeira, o texto aparece

  const raiz = document.documentElement;
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let aberto = false;

  // feriado de hoje, pelo relógio local
  function feriadoDeHoje() {
    const hoje = new Date();
    return FERIADOS.find((feriado) => feriado.dia === hoje.getDate() && feriado.mes === hoje.getMonth() + 1) || null;
  }

  // só a 1.ª página de cada separador conta
  function primeiraVisita() {
    try {
      if (sessionStorage.getItem(CHAVE_SESSAO) !== null) return false;
      sessionStorage.setItem(CHAVE_SESSAO, '1');
      return true;
    } catch (erro) {
      // sem armazenamento nunca repete
      return false;
    }
  }

  // bandeiras.js só carrega quando faz falta
  function carregarBandeiras(depois) {
    if (NLK.criarBandeiras) {
      depois();
      return;
    }
    const script = NLK.criar('script', { src: 'js/bandeiras.js' });
    script.addEventListener('load', depois);
    script.addEventListener('error', depois);
    document.head.appendChild(script);
  }

  // desenha o aviso e trata do seu fim
  function exibir(feriado) {
    const foco = document.activeElement;
    let bandeiras = null;
    let temporizador = 0;
    let textoVisivel = false;
    let pronto = false;
    let fechado = false;

    const tela = NLK.criar('canvas', { class: 'feriado-bandeira', 'aria-hidden': 'true' });
    const palco = NLK.criar('div', { class: 'feriado-palco', 'aria-hidden': 'true' });
    const aviso = NLK.criar(
      'div',
      {
        class: 'feriado',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': feriado.ocasiao,
        'aria-describedby': 'feriado-texto',
        tabindex: '-1',
      },
      [tela, NLK.criar('p', { class: 'feriado-texto', id: 'feriado-texto' }, [feriado.texto]), palco]
    );
    const seguranca = window.setTimeout(mostrarTexto, TEMPO_MAXIMO);

    // o texto entra quando a bandeira chega
    function mostrarTexto() {
      if (textoVisivel) return;
      textoVisivel = true;
      window.clearTimeout(seguranca);
      aviso.classList.add('com-texto');
      temporizador = window.setTimeout(ficarPronto, semMovimento ? 0 : ENTRADA_DO_TEXTO);
    }

    // só agora o toque fecha
    function ficarPronto() {
      pronto = true;
      aviso.classList.add('pronto');
      temporizador = window.setTimeout(fechar, PERMANENCIA);
    }

    function aoTecla(evento) {
      if (evento.key === 'Tab') {
        evento.preventDefault();
      } else if (pronto && (evento.key === 'Escape' || evento.key === 'Enter' || evento.key === ' ')) {
        evento.preventDefault();
        fechar();
      }
    }

    function remover() {
      if (bandeiras) bandeiras.parar();
      aviso.remove();
      raiz.classList.remove('feriado-aberto');
      raiz.style.paddingRight = '';
      document.removeEventListener('keydown', aoTecla);
      if (foco && foco !== document.body && document.contains(foco)) foco.focus();
      aberto = false;
    }

    function fechar() {
      if (fechado) return;
      fechado = true;
      window.clearTimeout(seguranca);
      window.clearTimeout(temporizador);
      aviso.classList.remove('aberto');
      window.setTimeout(remover, semMovimento ? 0 : SAIDA);
    }

    // a página por trás não rola nem salta
    const larguraBarra = window.innerWidth - raiz.clientWidth;
    if (larguraBarra > 0) raiz.style.paddingRight = larguraBarra + 'px';
    raiz.classList.add('feriado-aberto');
    document.body.appendChild(aviso);
    aviso.addEventListener('click', () => {
      if (pronto) fechar();
    });
    document.addEventListener('keydown', aoTecla);
    window.requestAnimationFrame(() => aviso.classList.add('aberto'));
    aviso.focus({ preventScroll: true });

    // sem bandeira, o texto aparece logo
    bandeiras = NLK.criarBandeiras ? NLK.criarBandeiras(tela, palco, 1) : null;
    if (bandeiras) bandeiras.iniciar({ aoTerminar: mostrarTexto, aoFalhar: mostrarTexto });
    else mostrarTexto();
  }

  function abrir(feriado) {
    if (aberto) return;
    aberto = true;
    carregarBandeiras(() => exibir(feriado));
  }

  // a visita conta em qualquer página
  const primeira = primeiraVisita();
  const hoje = primeira ? feriadoDeHoje() : null;

  NLK.feriados = {
    // verdadeiro na 1.ª página de um feriado
    ativo: Boolean(hoje),
    // para ver um feriado a qualquer dia
    mostrar(id) {
      const feriado = FERIADOS.find((item) => item.id === id);
      if (feriado) abrir(feriado);
    },
  };

  // os scripts com defer acabam antes deste evento
  if (hoje) window.addEventListener('DOMContentLoaded', () => abrir(hoje));
})(window.NLK);
