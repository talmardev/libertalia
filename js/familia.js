'use strict';

// Página da Família Real: árvore e ficha
(function (NLK) {
  const raiz = document.getElementById('arvore');
  const quadro = document.getElementById('quadro');
  const ficha = document.getElementById('ficha');
  if (!raiz || !quadro || !ficha) return;

  const familia = NLK.carregarFamilia(NLK.dadosFamilia);
  const arvore = NLK.criarArvore(raiz, familia);

  // lista de sucessão, sem interação
  const sucessao = document.getElementById('sucessao');
  if (sucessao) NLK.criarSucessao(sucessao, familia);

  // botão que descarrega a árvore em PNG
  NLK.criarBotaoDescarregar(quadro.closest('.cartao'), 'Descarregar a árvore em PNG', () =>
    NLK.descarregarArvore(familia)
  );

  // simulador com controlos próprios
  const simulador = document.getElementById('simulador');
  if (simulador) NLK.criarSimulador(simulador, familia, NLK.dadosFamilia);

  // retratos pedidos logo, para não piscarem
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

  // ecrã estreito: ficha em gaveta
  const gaveta = window.matchMedia('(max-width: 720px)');

  // rato, foco (teclado) e fixada (clique)
  const estado = { rato: null, foco: null, fixada: null };
  let exibida = null;
  let exibidaFixada = false;

  function idDe(alvo) {
    const cartao = alvo && alvo.closest ? alvo.closest('[data-pessoa]') : null;
    return cartao ? cartao.getAttribute('data-pessoa') : null;
  }

  // Ficha

  // título, nome e linhas da pessoa
  function detalhesDaFicha(id) {
    // idades dos vivos: ano do relógio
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

    return [
      NLK.criar('p', { class: 'ficha-titulo' }, [dados.titulo]),
      NLK.criar('div', { class: 'ficha-cabecalho' }, [
        coroa ? NLK.criar('span', { class: 'ficha-coroa' }, [coroa]) : null,
        NLK.criar('p', { class: 'ficha-nome' }, [dados.nome]),
      ]),
      linhas,
    ];
  }

  function preencherFicha(id, fixada) {
    const detalhes = detalhesDaFicha(id);
    // quem tem biografia avisa do clique
    if (familia.porId[id].biografia) {
      detalhes.push(
        NLK.criar('p', { class: 'ficha-dica' }, [
          NLK.criar('span', { class: 'ficha-pilula' }, [
            NLK.criar('span', { class: 'dica-rato ficha-pilula-verbo' }, ['Clique']),
            NLK.criar('span', { class: 'dica-toque ficha-pilula-verbo' }, ['Toque']),
            ' para ler a biografia',
          ]),
        ])
      );
    }
    const retrato = retratos[id] || null;

    ficha.textContent = '';
    ficha.appendChild(
      NLK.criar('button', { class: 'ficha-fechar', type: 'button', 'aria-label': 'Fechar' }, [NLK.criarIconeFechar()])
    );
    // com retrato, texto numa coluna ao lado
    if (retrato) {
      ficha.appendChild(retrato);
      ficha.appendChild(NLK.criar('div', { class: 'ficha-texto' }, detalhes));
    } else {
      detalhes.forEach((no) => ficha.appendChild(no));
    }
    ficha.classList.toggle('com-retrato', retrato !== null);
    ficha.classList.toggle('fixada', fixada);
  }

  // por baixo do cartão, ou por cima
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

  // Estado

  function aplicar() {
    const id = estado.rato || estado.foco || estado.fixada;
    Object.keys(arvore.cartoes).forEach((chave) => {
      const cartao = arvore.cartoes[chave];
      cartao.classList.toggle('ativa', chave === id);
      if (!familia.porId[chave].biografia) cartao.setAttribute('aria-pressed', chave === estado.fixada ? 'true' : 'false');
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
    if (estado.fixada !== null && gaveta.matches) NLK.rolarAteVisivel(arvore.fundos[estado.fixada], ficha);
  }

  function libertar() {
    if (estado.fixada === null) return;
    estado.fixada = null;
    aplicar();
  }

  // Biografia em janela, só para quem a tem

  let biografia = null;
  let libertarPagina = null;

  // quem tem biografia abre uma janela
  familia.pessoas.forEach((pessoa) => {
    const cartao = arvore.cartoes[pessoa.id];
    if (!pessoa.biografia || !cartao) return;
    cartao.removeAttribute('aria-pressed');
    cartao.setAttribute('aria-haspopup', 'dialog');
  });

  // em pé e estreito não se acerta
  const biografiaEmPe = window.matchMedia('(max-width: 899px) and (orientation: portrait)');
  const LETRA_MINIMA = 13;
  const LETRA_MAXIMA = 30;

  // maior letra e entrelinha sem rolar
  function ajustarTexto() {
    if (biografia === null) return;
    const corpo = biografia.querySelector('.bio-corpo');
    const texto = biografia.querySelector('.bio-texto');
    texto.style.fontSize = '';
    texto.style.lineHeight = '';
    if (biografiaEmPe.matches) return;
    // sem barra a mexer na largura
    corpo.style.overflowY = 'hidden';
    const cabe = () => corpo.scrollHeight <= corpo.clientHeight;
    let baixo = LETRA_MINIMA;
    let alto = LETRA_MAXIMA;
    while (alto - baixo > 0.2) {
      const meio = (baixo + alto) / 2;
      texto.style.fontSize = meio + 'px';
      if (cabe()) baixo = meio;
      else alto = meio;
    }
    texto.style.fontSize = baixo + 'px';
    texto.style.lineHeight = '1.6';
    if (!cabe()) {
      corpo.style.overflowY = '';
      return;
    }
    let menor = 1.6;
    let maior = 2;
    while (maior - menor > 0.01) {
      const meio = (menor + maior) / 2;
      texto.style.lineHeight = String(meio);
      if (cabe()) menor = meio;
      else maior = meio;
    }
    texto.style.lineHeight = String(menor);
    corpo.style.overflowY = '';
  }
  window.addEventListener('resize', ajustarTexto);

  function fecharBiografia() {
    if (biografia === null) return;
    biografia.parentNode.removeChild(biografia);
    biografia = null;
    libertarPagina();
  }

  function abrirBiografia(id) {
    const pessoa = familia.porId[id];
    fecharBiografia();
    estado.rato = null;
    estado.fixada = null;
    aplicar();

    const fechar = NLK.criar('button', { class: 'bio-fechar', type: 'button', 'aria-label': 'Fechar' }, [
      NLK.criarIconeFechar(),
    ]);
    // miniatura primeiro, depois a versão grande
    const imagem = pessoa.retrato
      ? NLK.criar('img', {
          class: 'bio-retrato',
          src: pessoa.retrato,
          alt: 'Retrato de ' + pessoa.nomeCompleto,
          width: '480',
          height: '720',
        })
      : null;
    if (imagem && pessoa.retratoGrande) {
      const grande = new Image();
      grande.onload = () => {
        imagem.src = pessoa.retratoGrande;
      };
      grande.src = pessoa.retratoGrande;
    }
    const caixa = NLK.criar(
      'section',
      { class: imagem ? 'bio' : 'bio sem-foto', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Biografia de ' + pessoa.nomeCompleto, tabindex: '-1' },
      [
        fechar,
        imagem
          ? NLK.criar('div', { class: 'bio-foto', estilo: { backgroundImage: 'url(' + pessoa.retrato + ')' } }, [imagem])
          : null,
        NLK.criar(
          'div',
          { class: 'bio-corpo' },
          detalhesDaFicha(id).concat([
            NLK.criar('p', { class: 'bio-rotulo' }, ['Biografia']),
            NLK.criar('div', { class: 'bio-texto' }, pessoa.biografia.map((texto) => NLK.criar('p', {}, [texto]))),
          ])
        ),
      ]
    );
    biografia = NLK.criar('div', { class: 'bio-fundo' }, [caixa]);
    biografia.addEventListener('click', (e) => {
      if (e.target === biografia || e.target.closest('.bio-fechar')) fecharBiografia();
    });
    libertarPagina = NLK.prenderPagina('bio-aberta');
    document.body.appendChild(biografia);
    ajustarTexto();
    caixa.focus();
  }

  // com biografia abre janela, senão fixa
  function acionar(id) {
    if (familia.porId[id].biografia) abrirBiografia(id);
    else alternarFixada(id);
  }

  // rato mostra, clique ou toque fixa
  arvore.svg.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') apontar(idDe(e.target));
  });
  arvore.svg.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') apontar(null);
  });
  arvore.svg.addEventListener('click', (e) => {
    const id = idDe(e.target);
    if (id !== null) acionar(id);
  });

  // Teclado: foco mostra, Enter ou espaço fixa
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
      acionar(id);
    }
  });

  ficha.addEventListener('click', (e) => {
    if (e.target.closest('.ficha-fechar')) libertar();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.pessoa, .ficha')) libertar();
  });
  document.addEventListener('keydown', (e) => {
    if (biografia !== null) {
      if (e.key === 'Escape') fecharBiografia();
      // só o botão de fechar aceita foco
      else if (e.key === 'Tab') {
        e.preventDefault();
        biografia.querySelector('.bio-fechar').focus();
      }
      return;
    }
    if (e.key === 'Escape') libertar();
  });

  // ficha acompanha o cartão ao rolar
  function reposicionar() {
    if (exibida !== null) posicionar(exibida);
  }
  window.addEventListener('resize', reposicionar);
  raiz.addEventListener('scroll', reposicionar, { passive: true });

  // começa a meio, onde está o trono
  if (raiz.scrollWidth > raiz.clientWidth) {
    raiz.scrollLeft = (raiz.scrollWidth - raiz.clientWidth) / 2;
  }
})(window.NLK);
