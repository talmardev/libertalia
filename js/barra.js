'use strict';

(function (NLK) {
  // Ligações de cada lado da esfera armilar. Acrescentar páginas novas aqui.
  const ESQUERDA = [
    { pagina: 'inicio', texto: 'Início', href: 'index.html' },
    { pagina: 'familia', texto: 'Família Real', href: 'familia.html' },
  ];
  const DIREITA = [
    { pagina: 'assembleia', texto: 'Assembleia do Reino', href: 'assembleia.html' },
    { pagina: 'asaf', texto: 'ASAF', href: 'asaf.html' },
  ];

  const barra = document.getElementById('barra');
  if (!barra) return;

  const paginaAtual = document.body.getAttribute('data-pagina');

  function ligacaoAtual(ligacao) {
    return ligacao.pagina === paginaAtual ? 'page' : null;
  }

  function lista(ligacoes, classe) {
    const itens = ligacoes.map((ligacao) =>
      NLK.criar('li', {}, [
        NLK.criar(
          'a',
          {
            class: 'barra-ligacao',
            href: ligacao.href,
            'aria-current': ligacaoAtual(ligacao),
          },
          [ligacao.texto]
        ),
      ])
    );
    return NLK.criar('ul', { class: 'barra-lista ' + classe }, itens);
  }

  const marca = NLK.criar(
    'a',
    { class: 'barra-marca', href: 'index.html', 'aria-label': 'New Libertalia Kingdom, página inicial' },
    [NLK.criar('img', { src: 'media/esferaarmilar.png', alt: '', width: '60', height: '60' })]
  );

  // Menu lateral, só em telemóvel (até 640px, ver base.css): tem as mesmas ligações das duas
  // listas da barra, pela ordem, e abre com o botão dos três traços.

  function icone(desenho) {
    return NLK.criarSvg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [
      NLK.criarSvg('path', {
        d: desenho,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
      }),
    ]);
  }

  const botao = NLK.criar(
    'button',
    {
      class: 'barra-menu-botao',
      type: 'button',
      'aria-label': 'Abrir menu',
      'aria-expanded': 'false',
      'aria-controls': 'menu-lateral',
    },
    [icone('M4 6.5h16M4 12h16M4 17.5h16')]
  );

  const fechar = NLK.criar('button', { class: 'menu-fechar', type: 'button', 'aria-label': 'Fechar menu' }, [
    icone('M6 6l12 12M18 6L6 18'),
  ]);

  const itensDoMenu = ESQUERDA.concat(DIREITA).map((ligacao) =>
    NLK.criar('li', {}, [
      NLK.criar(
        'a',
        { class: 'menu-ligacao', href: ligacao.href, 'aria-current': ligacaoAtual(ligacao) },
        [ligacao.texto]
      ),
    ])
  );

  const menu = NLK.criar(
    'div',
    { class: 'menu-lateral', id: 'menu-lateral', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu' },
    [
      NLK.criar('div', { class: 'menu-cabecalho' }, [fechar, NLK.criar('span', { class: 'menu-titulo' }, ['Menu'])]),
      NLK.criar('nav', { 'aria-label': 'Páginas' }, [NLK.criar('ul', { class: 'menu-lista' }, itensDoMenu)]),
      NLK.criar('div', { class: 'menu-rodape' }, [
        NLK.criar('img', { src: 'media/esferaarmilar.png', alt: '', width: '44', height: '44' }),
        NLK.criar('span', {}, ['New Libertalia Kingdom']),
      ]),
    ]
  );

  const fundo = NLK.criar('div', { class: 'menu-fundo' });

  const raiz = document.documentElement;
  const telemovel = window.matchMedia('(max-width: 640px)');

  function aberto() {
    return raiz.classList.contains('menu-aberto');
  }

  function abrir() {
    if (aberto()) return;
    raiz.classList.add('menu-aberto');
    botao.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(() => fechar.focus());
  }

  // devolverFoco: o foco volta ao botão que abriu o menu (não quando o ecrã deixa de ser de telemóvel).
  function encerrar(devolverFoco) {
    if (!aberto()) return;
    raiz.classList.remove('menu-aberto');
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  }

  botao.addEventListener('click', abrir);
  fechar.addEventListener('click', () => encerrar(true));
  fundo.addEventListener('click', () => encerrar(true));

  // A ligação da página em que já se está só fecha o menu, em vez de recarregar a página.
  menu.addEventListener('click', (evento) => {
    const ligacao = evento.target.closest('a');
    if (ligacao && ligacao.getAttribute('aria-current') === 'page') {
      evento.preventDefault();
      encerrar(true);
    }
  });

  // Escape fecha o menu. O Tab não sai dele enquanto está aberto.
  document.addEventListener('keydown', (evento) => {
    if (!aberto()) return;
    if (evento.key === 'Escape') {
      evento.preventDefault();
      encerrar(true);
      return;
    }
    if (evento.key !== 'Tab') return;
    const focaveis = [fechar].concat(Array.from(menu.querySelectorAll('a')));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!menu.contains(document.activeElement)) {
      evento.preventDefault();
      primeiro.focus();
    } else if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  });

  // Se o ecrã deixar de ser de telemóvel, ou se voltar a esta página pelo histórico, o menu fecha.
  window.addEventListener('resize', () => {
    if (aberto() && !telemovel.matches) encerrar(false);
  });
  window.addEventListener('pageshow', (evento) => {
    if (evento.persisted) encerrar(false);
  });

  barra.appendChild(
    NLK.criar('nav', { class: 'barra-nav', 'aria-label': 'Principal' }, [
      botao,
      lista(ESQUERDA, 'barra-lista-esquerda'),
      marca,
      lista(DIREITA, 'barra-lista-direita'),
    ])
  );
  document.body.appendChild(fundo);
  document.body.appendChild(menu);
})(window.NLK);
