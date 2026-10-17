'use strict';

// Página da Família Real: desenha a árvore e mostra a ficha da pessoa ao passar o rato, ao tocar ou
// ao focar com o teclado. Um clique ou toque fixa a ficha; outro clique, tocar fora ou Esc liberta-a.
(function (NLK) {
  const raiz = document.getElementById('arvore');
  const quadro = document.getElementById('quadro');
  const ficha = document.getElementById('ficha');
  if (!raiz || !quadro || !ficha) return;

  const familia = NLK.carregarFamilia(NLK.dadosFamilia);
  const arvore = NLK.criarArvore(raiz, familia);

  // A lista da linha de sucessão, por baixo da árvore, não tem interação.
  const sucessao = document.getElementById('sucessao');
  if (sucessao) NLK.criarSucessao(sucessao, familia);

  // Botão redondo, no canto do cartão, que descarrega a árvore em PNG.
  NLK.criarBotaoDescarregar(quadro.closest('.cartao'), 'Descarregar a árvore em PNG', () =>
    NLK.descarregarArvore(familia)
  );

  // O simulador, por baixo da lista, tem os seus próprios controlos.
  const simulador = document.getElementById('simulador');
  if (simulador) NLK.criarSimulador(simulador, familia, NLK.dadosFamilia);

  // Retratos pequenos, um por pessoa que tenha retrato. Pedem-se logo, para já estarem prontos quando
  // a ficha abre, e a mesma imagem volta a ser usada de cada vez.
  const retratos = {};
  familia.pessoas.forEach((pessoa) => {
    if (!pessoa.retrato) return;
    retratos[pessoa.id] = NLK.criar('img', {
      class: 'ficha-retrato',
      src: pessoa.retrato,
      alt: 'Retrato de ' + pessoa.nomeCompleto,
      width: '480',
      height: '720',
    });
  });

  // Em ecrãs estreitos a ficha é uma gaveta fixa por baixo do ecrã (ver familia.css).
  const gaveta = window.matchMedia('(max-width: 720px)');

  // rato: pessoa sob o rato. foco: pessoa focada com o teclado. fixada: escolhida com um clique ou toque.
  const estado = { rato: null, foco: null, fixada: null };
  let exibida = null;
  let exibidaFixada = false;

  function idDe(alvo) {
    const cartao = alvo && alvo.closest ? alvo.closest('[data-pessoa]') : null;
    return cartao ? cartao.getAttribute('data-pessoa') : null;
  }

  function iconeFechar() {
    return NLK.criarSvg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [
      NLK.criarSvg('path', {
        d: 'M6 6l12 12M18 6L6 18',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
      }),
    ]);
  }

  // Ficha

  function preencherFicha(id, fixada) {
    // As idades dos vivos contam com o ano do relógio de quem abre o site.
    const dados = NLK.fichaDaPessoa(familia.porId[id], NLK.anoAtual());
    const coroa = NLK.criarIconeCoroa(dados.papel);
    const linhas = NLK.criar(
      'dl',
      { class: 'ficha-linhas' },
      dados.linhas.map((linha) =>
        NLK.criar('div', { class: 'ficha-linha' }, [
          NLK.criar('dt', {}, [linha.rotulo]),
          NLK.criar('dd', {}, [linha.valor]),
        ])
      )
    );

    const detalhes = [
      NLK.criar('div', { class: 'ficha-cabecalho' }, [
        coroa ? NLK.criar('span', { class: 'ficha-coroa' }, [coroa]) : null,
        NLK.criar('p', { class: 'ficha-nome' }, [dados.nome]),
      ]),
      NLK.criar('p', { class: 'ficha-titulo' }, [dados.titulo]),
      linhas,
    ];
    const retrato = retratos[id] || null;

    ficha.textContent = '';
    ficha.appendChild(
      NLK.criar('button', { class: 'ficha-fechar', type: 'button', 'aria-label': 'Fechar' }, [iconeFechar()])
    );
    // Com retrato, o texto vai numa coluna ao lado dele. Sem retrato, a ficha fica como sempre foi.
    if (retrato) {
      ficha.appendChild(retrato);
      ficha.appendChild(NLK.criar('div', { class: 'ficha-texto' }, detalhes));
    } else {
      detalhes.forEach((no) => ficha.appendChild(no));
    }
    ficha.classList.toggle('com-retrato', retrato !== null);
    ficha.classList.toggle('fixada', fixada);
  }

  // Põe a ficha por baixo do cartão (ou por cima, se não houver espaço), dentro do quadro.
  function posicionar(id) {
    if (gaveta.matches) {
      ficha.style.left = '';
      ficha.style.top = '';
      return;
    }
    const caixaQuadro = quadro.getBoundingClientRect();
    const caixa = arvore.fundos[id].getBoundingClientRect();
    const largura = ficha.offsetWidth;
    const altura = ficha.offsetHeight;
    const espacoAbaixo = window.innerHeight - caixa.bottom;
    const porBaixo = espacoAbaixo >= altura + 16 || espacoAbaixo >= caixa.top;
    const topo = porBaixo ? caixa.bottom + 10 : caixa.top - altura - 10;
    let esquerda = caixa.left + caixa.width / 2 - largura / 2;
    esquerda = Math.max(caixaQuadro.left + 8, Math.min(esquerda, caixaQuadro.right - largura - 8));
    ficha.style.left = esquerda - caixaQuadro.left + 'px';
    ficha.style.top = topo - caixaQuadro.top + 'px';
  }

  // Na gaveta, se o cartão ficou tapado, a página sobe um pouco para o mostrar acima dela.
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  function garantirVisivel(id) {
    const caixa = arvore.fundos[id].getBoundingClientRect();
    const topoGaveta = ficha.getBoundingClientRect().top;
    if (caixa.bottom > topoGaveta - 12) {
      window.scrollBy({
        top: caixa.bottom - topoGaveta + 24,
        behavior: semMovimento.matches ? 'auto' : 'smooth',
      });
    }
  }

  // Estado

  function aplicar() {
    const id = estado.rato !== null ? estado.rato : estado.foco !== null ? estado.foco : estado.fixada;
    Object.keys(arvore.cartoes).forEach((chave) => {
      const cartao = arvore.cartoes[chave];
      cartao.classList.toggle('ativa', chave === id);
      cartao.setAttribute('aria-pressed', chave === estado.fixada ? 'true' : 'false');
      if (chave === id) cartao.setAttribute('aria-describedby', 'ficha');
      else cartao.removeAttribute('aria-describedby');
    });

    if (id === null) {
      ficha.hidden = true;
      exibida = null;
      return;
    }
    const fixada = id === estado.fixada;
    if (exibida !== id || exibidaFixada !== fixada) {
      preencherFicha(id, fixada);
      exibida = id;
      exibidaFixada = fixada;
    }
    ficha.hidden = false;
    posicionar(id);
  }

  function apontar(id) {
    if (id === estado.rato) return;
    estado.rato = id;
    aplicar();
  }

  function alternarFixada(id) {
    estado.fixada = estado.fixada === id ? null : id;
    aplicar();
    if (estado.fixada !== null && gaveta.matches) garantirVisivel(estado.fixada);
  }

  function libertar() {
    if (estado.fixada === null) return;
    estado.fixada = null;
    aplicar();
  }

  // Rato: a ficha aparece ao passar por cima. Clique ou toque: fixa ou liberta.
  arvore.svg.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') apontar(idDe(e.target));
  });
  arvore.svg.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') apontar(null);
  });
  arvore.svg.addEventListener('click', (e) => {
    const id = idDe(e.target);
    if (id !== null) alternarFixada(id);
  });

  // Teclado: focar um cartão mostra a ficha, e Enter ou espaço fixam-na.
  arvore.svg.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    estado.foco = idDe(e.target);
    aplicar();
  });
  arvore.svg.addEventListener('focusout', () => {
    estado.foco = null;
    aplicar();
  });
  arvore.svg.addEventListener('keydown', (e) => {
    const id = idDe(e.target);
    if (id !== null && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      alternarFixada(id);
    }
  });

  ficha.addEventListener('click', (e) => {
    if (e.target.closest('.ficha-fechar')) libertar();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.pessoa, .ficha')) libertar();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') libertar();
  });

  // Se o ecrã mudar ou a árvore rolar na horizontal, o cartão mexe-se e a ficha acompanha-o.
  function reposicionar() {
    if (exibida !== null) posicionar(exibida);
  }
  window.addEventListener('resize', reposicionar);
  raiz.addEventListener('scroll', reposicionar, { passive: true });

  // Em ecrãs estreitos a árvore rola na horizontal e começa a meio, onde está o trono.
  if (raiz.scrollWidth > raiz.clientWidth) {
    raiz.scrollLeft = (raiz.scrollWidth - raiz.clientWidth) / 2;
  }
})(window.NLK);
