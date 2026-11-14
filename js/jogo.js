'use strict';

// Jogo dos serviços de inteligência
(function (NLK) {
  const CHANCE = 1; // probabilidade ao carregar a página
  const CHAVE_SESSAO = 'nlk-jogo';
  const VELOCIDADE = 24; // milissegundos por letra
  const SAIDA = 400; // milissegundos, como no CSS
  const SEM_FALANTE = '#inicio';
  const ESCURO = '#0a1030';

  const raiz = document.documentElement;
  const semMovimento = NLK.semMovimento();
  let aberto = false;
  let carregado = false;

  // só uma vez por separador
  function primeiraVez() {
    try {
      if (sessionStorage.getItem(CHAVE_SESSAO) !== null) return false;
      sessionStorage.setItem(CHAVE_SESSAO, '1');
      return true;
    } catch (erro) {
      return false;
    }
  }

  // estilos e história só carregam quando faz falta
  function carregar(aoTerminar, aoFalhar) {
    if (carregado) {
      aoTerminar();
      return;
    }
    const pedidos = [
      NLK.criar('link', { rel: 'stylesheet', href: 'css/jogo.css' }),
      NLK.criar('script', { src: 'js/dados-jogo.js' }),
    ];
    let faltam = pedidos.length;
    let falhou = false;
    pedidos.forEach((no) => {
      no.addEventListener('load', () => {
        faltam -= 1;
        if (faltam === 0 && !falhou) {
          carregado = true;
          aoTerminar();
        }
      });
      no.addEventListener('error', () => {
        if (falhou) return;
        falhou = true;
        aoFalhar();
      });
      document.head.appendChild(no);
    });
  }

  function forma(etiqueta, atributos) {
    return NLK.criarSvg(
      etiqueta,
      Object.assign({ fill: ESCURO, stroke: '#ffffff', 'stroke-opacity': '0.5', 'stroke-width': '2' }, atributos)
    );
  }

  // silhueta simples, até haver retratos
  function criarSilhueta(tipo) {
    const formas = [];
    if (tipo === 'mulher') {
      formas.push(
        forma('path', {
          d: 'M50 118C46 60 78 52 100 52C124 52 154 62 150 118C152 168 164 204 154 232L46 232C36 204 54 168 50 118Z',
        })
      );
    }
    formas.push(
      forma('rect', { x: '86', y: '160', width: '28', height: '50' }),
      forma('path', { d: 'M8 300C8 238 48 208 100 204C152 208 192 238 192 300Z' }),
      forma('ellipse', { cx: '100', cy: '116', rx: '40', ry: '50' })
    );
    if (tipo === 'sombra') {
      formas.push(
        forma('path', { d: 'M62 82C62 30 138 30 138 82Z' }),
        forma('ellipse', { cx: '100', cy: '82', rx: '68', ry: '9' })
      );
    }
    return NLK.criarSvg(
      'svg',
      {
        class: 'jogo-silhueta',
        viewBox: '0 0 200 300',
        preserveAspectRatio: 'xMidYMax meet',
        'aria-hidden': 'true',
        focusable: 'false',
      },
      formas
    );
  }

  // foto da personagem, se houver, senão silhueta
  function criarFigura(personagem) {
    if (personagem.retrato) return NLK.criar('img', { class: 'jogo-foto', src: personagem.retrato, alt: '' });
    return criarSilhueta(personagem.silhueta);
  }

  // desenha o jogo e trata da conversa
  function exibir(dados) {
    const foco = document.activeElement;
    let estado = { cena: dados.inicio, indice: 0 };
    let falante = SEM_FALANTE;
    let figura = null;
    let temporizador = 0;
    let escrevendo = false;
    let escolhendo = false;
    let fechado = false;
    let completar = null;

    const placa = NLK.criar('div', { class: 'jogo-placa' });
    const retrato = NLK.criar('div', { class: 'jogo-retrato', 'aria-hidden': 'true' }, [placa]);
    const nome = NLK.criar('div', { class: 'jogo-nome' });
    const dito = NLK.criar('span', { class: 'jogo-dito' });
    const resto = NLK.criar('span', { class: 'jogo-resto' });
    const texto = NLK.criar('p', { class: 'jogo-texto' }, [dito, resto]);
    const seta = NLK.criar('span', { class: 'jogo-seta', 'aria-hidden': 'true' });
    const caixa = NLK.criar('div', { class: 'jogo-caixa' }, [nome, texto, seta]);
    const escolhas = NLK.criar('div', { class: 'jogo-escolhas', role: 'group', 'aria-label': 'Escolhas', hidden: '' });
    const palco = NLK.criar('div', { class: 'jogo-palco' }, [retrato, NLK.criar('div', { class: 'jogo-coluna' }, [escolhas, caixa])]);

    const fimTexto = NLK.criar('p', { class: 'jogo-fim-texto' });
    const recomecar = NLK.criar('button', { type: 'button', class: 'jogo-botao' }, ['Jogar de novo']);
    const voltar = NLK.criar('button', { type: 'button', class: 'jogo-botao principal' }, ['Voltar ao site']);
    const fim = NLK.criar('div', { class: 'jogo-fim', hidden: '' }, [
      NLK.criar('h2', { class: 'jogo-fim-titulo' }, ['Fim']),
      fimTexto,
      NLK.criar('div', { class: 'jogo-fim-botoes' }, [recomecar, voltar]),
    ]);

    const sair = NLK.criar('button', { type: 'button', class: 'jogo-sair', 'aria-label': 'Sair do jogo' }, [
      NLK.criarIconeFechar(),
      NLK.criar('span', {}, ['Sair']),
    ]);
    const jogo = NLK.criar(
      'div',
      { class: 'jogo', role: 'dialog', 'aria-modal': 'true', 'aria-label': dados.titulo, tabindex: '-1' },
      [NLK.criar('p', { class: 'jogo-etiqueta' }, [dados.titulo]), sair, palco, fim]
    );

    // quem fala: retrato, nome e lado
    function definirFalante(id) {
      if (id === falante) return;
      falante = id;
      const personagem = id ? dados.personagens[id] : null;
      if (id && !personagem) console.warn('Personagem desconhecida: ' + id);
      if (figura) figura.remove();
      figura = null;
      palco.classList.toggle('sem-retrato', !personagem);
      nome.hidden = !personagem;
      if (!personagem) {
        palco.classList.remove('direita');
        return;
      }
      figura = criarFigura(personagem);
      retrato.appendChild(figura);
      placa.style.backgroundColor = personagem.cor;
      nome.style.backgroundColor = personagem.cor;
      nome.textContent = personagem.nome;
      palco.classList.toggle('direita', personagem.lado === 'direita');
      // reinicia a entrada do retrato
      retrato.classList.remove('entra');
      void retrato.offsetWidth;
      retrato.classList.add('entra');
    }

    function pintar(letras, quantas) {
      dito.textContent = letras.slice(0, quantas).join('');
      resto.textContent = letras.slice(quantas).join('');
    }

    // escreve letra a letra
    function escrever(frase, aoAcabar) {
      const letras = Array.from(frase);
      let feitas = 0;
      escrevendo = true;
      caixa.classList.remove('pronto');
      function terminar() {
        window.clearTimeout(temporizador);
        escrevendo = false;
        pintar(letras, letras.length);
        caixa.classList.add('pronto');
        aoAcabar();
      }
      function dar() {
        feitas += 1;
        pintar(letras, feitas);
        if (feitas >= letras.length) terminar();
        else temporizador = window.setTimeout(dar, VELOCIDADE);
      }
      completar = terminar;
      if (semMovimento) {
        terminar();
        return;
      }
      pintar(letras, 0);
      temporizador = window.setTimeout(dar, VELOCIDADE);
    }

    function passoAtual() {
      const cena = dados.cenas[estado.cena];
      return cena ? cena[estado.indice] : undefined;
    }

    function ir(cena) {
      if (!NLK.tem(dados.cenas, cena)) {
        console.warn('Cena desconhecida: ' + cena);
        encerrar('');
        return;
      }
      estado = { cena, indice: 0 };
      apresentar();
    }

    function seguir() {
      estado.indice += 1;
      apresentar();
    }

    // passo sem texto: age logo
    function resolver(passo) {
      if (passo.escolhas) abrirEscolhas(passo.escolhas);
      else if (passo.vai) ir(passo.vai);
      else if (passo.fim !== undefined) encerrar(passo.fim);
      else seguir();
    }

    function apresentar() {
      const passo = passoAtual();
      if (!passo) {
        encerrar('');
        return;
      }
      if (!passo.texto) {
        resolver(passo);
        return;
      }
      definirFalante(passo.quem || null);
      escrever(passo.texto, () => {
        if (passo.escolhas) abrirEscolhas(passo.escolhas);
      });
    }

    // clique, toque ou tecla: acelera ou segue
    function avancar() {
      if (fechado || escolhendo || !fim.hidden) return;
      if (escrevendo) {
        completar();
        return;
      }
      resolver(passoAtual() || {});
    }

    function abrirEscolhas(lista) {
      escolhendo = true;
      caixa.classList.remove('pronto');
      escolhas.textContent = '';
      lista.forEach((opcao, indice) => {
        const botao = NLK.criar('button', { type: 'button', class: 'jogo-escolha' }, [
          NLK.criar('span', { class: 'jogo-escolha-numero' }, [String(indice + 1)]),
          NLK.criar('span', { class: 'jogo-escolha-texto' }, [opcao.texto]),
        ]);
        botao.addEventListener('click', () => escolher(opcao));
        botao.addEventListener('mouseenter', () => botao.focus({ preventScroll: true }));
        escolhas.appendChild(botao);
      });
      escolhas.hidden = false;
      escolhas.firstChild.focus({ preventScroll: true });
    }

    function escolher(opcao) {
      escolhendo = false;
      escolhas.hidden = true;
      escolhas.textContent = '';
      jogo.focus({ preventScroll: true });
      if (opcao.vai) ir(opcao.vai);
      else seguir();
    }

    function encerrar(final) {
      window.clearTimeout(temporizador);
      escrevendo = false;
      escolhendo = false;
      escolhas.hidden = true;
      palco.hidden = true;
      fimTexto.textContent = final || '';
      fimTexto.hidden = !final;
      fim.hidden = false;
      voltar.focus({ preventScroll: true });
    }

    function recomecarJogo() {
      estado = { cena: dados.inicio, indice: 0 };
      falante = SEM_FALANTE;
      fim.hidden = true;
      palco.hidden = false;
      jogo.focus({ preventScroll: true });
      apresentar();
    }

    // o Tab fica dentro do jogo
    function prender(evento) {
      const botoes = Array.from(jogo.querySelectorAll('button')).filter((botao) => botao.offsetParent !== null);
      const atual = document.activeElement;
      if (botoes.length === 0) {
        evento.preventDefault();
        return;
      }
      const primeiro = botoes[0];
      const ultimo = botoes[botoes.length - 1];
      if (evento.shiftKey && (atual === primeiro || atual === jogo)) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && atual === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      } else if (!jogo.contains(atual)) {
        evento.preventDefault();
        primeiro.focus();
      }
    }

    function aoTecla(evento) {
      const tecla = evento.key;
      if (tecla === 'Escape') {
        evento.preventDefault();
        fechar();
        return;
      }
      if (tecla === 'Tab') {
        prender(evento);
        return;
      }
      if (escolhendo) {
        const botoes = Array.from(escolhas.children);
        const posicao = botoes.indexOf(document.activeElement);
        if (tecla === 'ArrowDown' || tecla === 'ArrowRight') {
          evento.preventDefault();
          botoes[(posicao + 1) % botoes.length].focus();
        } else if (tecla === 'ArrowUp' || tecla === 'ArrowLeft') {
          evento.preventDefault();
          botoes[posicao <= 0 ? botoes.length - 1 : posicao - 1].focus();
        } else if (/^[1-9]$/.test(tecla) && botoes[Number(tecla) - 1]) {
          evento.preventDefault();
          botoes[Number(tecla) - 1].click();
        }
        return;
      }
      const emBotao = evento.target && evento.target.tagName === 'BUTTON';
      if (!emBotao && (tecla === 'Enter' || tecla === ' ' || tecla === 'ArrowRight' || tecla === 'ArrowDown')) {
        evento.preventDefault();
        avancar();
      }
    }

    function remover() {
      window.clearTimeout(temporizador);
      jogo.remove();
      raiz.classList.remove('jogo-aberto');
      raiz.style.paddingRight = '';
      document.removeEventListener('keydown', aoTecla);
      if (foco && foco !== document.body && document.contains(foco)) foco.focus();
      aberto = false;
    }

    function fechar() {
      if (fechado) return;
      fechado = true;
      window.clearTimeout(temporizador);
      jogo.classList.remove('aberto');
      window.setTimeout(remover, semMovimento ? 0 : SAIDA);
    }

    jogo.addEventListener('click', (evento) => {
      if (evento.target.closest('.jogo-escolhas, .jogo-sair, .jogo-fim')) return;
      avancar();
    });
    sair.addEventListener('click', fechar);
    voltar.addEventListener('click', fechar);
    recomecar.addEventListener('click', recomecarJogo);
    // a página por trás não deve rolar
    ['wheel', 'touchmove'].forEach((tipo) => {
      jogo.addEventListener(tipo, (evento) => evento.stopPropagation(), { passive: true });
    });

    const larguraBarra = window.innerWidth - raiz.clientWidth;
    if (larguraBarra > 0) raiz.style.paddingRight = larguraBarra + 'px';
    raiz.classList.add('jogo-aberto');
    document.body.appendChild(jogo);
    document.addEventListener('keydown', aoTecla);
    window.requestAnimationFrame(() => jogo.classList.add('aberto'));
    jogo.focus({ preventScroll: true });
    apresentar();
  }

  function abrir() {
    if (aberto) return;
    aberto = true;
    carregar(
      () => exibir(NLK.dadosJogo),
      () => {
        aberto = false;
      }
    );
  }

  NLK.jogo = {
    // para ver o jogo quando se quiser
    mostrar: abrir,
  };

  // sorteio ao carregar, sem pisar feriado nem bandeiras
  const feriado = NLK.feriados && NLK.feriados.ativo;
  const naPaginaInicial = document.getElementById('inicio') !== null;
  if (!feriado && !naPaginaInicial && Math.random() < CHANCE && primeiraVez()) {
    window.addEventListener('DOMContentLoaded', abrir);
  }
})(window.NLK);
