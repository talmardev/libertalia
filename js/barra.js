'use strict';

// Barra de navegação e menu lateral
(function (NLK) {
  // Páginas novas entram nestes grupos
  const INICIO = { pagina: 'inicio', texto: 'Início', href: 'index.html' };
  const ESQUERDA = {
    id: 'libertalia',
    texto: 'Libertalia',
    ligacoes: [
      { pagina: 'constituicao', texto: 'Constituição', href: 'constituicao.html' },
      { pagina: 'familia', texto: 'Família Real', href: 'familia.html' },
      { pagina: 'assembleia', texto: 'Assembleia do Reino', href: 'assembleia.html' },
    ],
  };
  const DIREITA = {
    id: 'exterior',
    texto: 'Exterior',
    ligacoes: [
      { pagina: 'asaf', texto: 'ASAF', href: 'asaf.html' },
      { pagina: 'embaixadas', texto: 'Embaixadas', href: 'embaixadas/index.html' },
    ],
  };
  const GRUPOS = [ESQUERDA, DIREITA];
  NLK.navegacao = { inicio: INICIO, grupos: GRUPOS }; // o rodapé usa as mesmas ligações

  const barra = document.getElementById('barra');
  if (!barra) return;

  const paginaAtual = document.body.getAttribute('data-pagina');

  // item da lista; a página atual leva aria-current
  function item(ligacao, classe) {
    return NLK.criar('li', {}, [
      NLK.criar(
        'a',
        { class: classe, href: ligacao.href, 'aria-current': ligacao.pagina === paginaAtual ? 'page' : null },
        [ligacao.texto]
      ),
    ]);
  }

  const botoesDeGrupo = [];

  // grupo da barra: botão e painel
  function grupo(dados) {
    const botaoGrupo = NLK.criar(
      'button',
      {
        class: 'barra-grupo-botao',
        type: 'button',
        'aria-expanded': 'false',
        'aria-controls': 'painel-' + dados.id,
        'data-ativo': dados.ligacoes.some((ligacao) => ligacao.pagina === paginaAtual) ? 'true' : null,
      },
      [NLK.criar('span', {}, [dados.texto]), NLK.criarIcone('M6 9.5l6 6 6-6', '2.4', 'round')]
    );
    const painel = NLK.criar(
      'ul',
      { class: 'barra-painel', id: 'painel-' + dados.id },
      dados.ligacoes.map((ligacao) => item(ligacao, 'barra-ligacao'))
    );
    const elemento = NLK.criar('div', { class: 'barra-grupo' }, [botaoGrupo, painel]);
    botoesDeGrupo.push(botaoGrupo);
    // clique alterna; rato a sair fecha
    botaoGrupo.addEventListener('click', () => {
      const abrirAgora = botaoGrupo.getAttribute('aria-expanded') !== 'true';
      fecharGrupos(botaoGrupo);
      botaoGrupo.setAttribute('aria-expanded', abrirAgora ? 'true' : 'false');
    });
    elemento.addEventListener('mouseleave', () => fecharGrupos(null));
    return elemento;
  }

  function fecharGrupos(exceto) {
    botoesDeGrupo.forEach((b) => {
      if (b !== exceto) b.setAttribute('aria-expanded', 'false');
    });
  }

  function lista(dados, classe) {
    return NLK.criar('div', { class: 'barra-lista ' + classe }, [grupo(dados)]);
  }

  const listaEsquerda = lista(ESQUERDA, 'barra-lista-esquerda');
  const listaDireita = lista(DIREITA, 'barra-lista-direita');

  const marca = NLK.criar(
    'a',
    { class: 'barra-marca', href: 'index.html', 'aria-label': 'New Libertalia Kingdom, página inicial' },
    [NLK.criar('img', { src: 'media/esferaarmilar.png', alt: '', width: '60', height: '60' })]
  );

  // Menu lateral, só em telemóvel (até 640px)

  const botao = NLK.criar(
    'button',
    {
      class: 'barra-menu-botao',
      type: 'button',
      'aria-label': 'Abrir menu',
      'aria-expanded': 'false',
      'aria-controls': 'menu-lateral',
    },
    [NLK.criarIcone('M4 6.5h16M4 12h16M4 17.5h16')]
  );

  const fechar = NLK.criar('button', { class: 'menu-fechar', type: 'button', 'aria-label': 'Fechar menu' }, [
    NLK.criarIconeFechar(),
  ]);

  function listaDoMenu(ligacoes) {
    return NLK.criar('ul', { class: 'menu-lista' }, ligacoes.map((ligacao) => item(ligacao, 'menu-ligacao')));
  }

  const blocosDoMenu = [listaDoMenu([INICIO])];
  GRUPOS.forEach((dados) => {
    blocosDoMenu.push(NLK.criar('h2', { class: 'menu-grupo' }, [dados.texto]), listaDoMenu(dados.ligacoes));
  });

  const menu = NLK.criar(
    'div',
    { class: 'menu-lateral', id: 'menu-lateral', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu' },
    [
      NLK.criar('div', { class: 'menu-cabecalho' }, [fechar, NLK.criar('span', { class: 'menu-titulo' }, ['Menu'])]),
      NLK.criar('nav', { 'aria-label': 'Páginas' }, blocosDoMenu),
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

  // devolverFoco: o foco volta ao botão
  function encerrar(devolverFoco) {
    if (!aberto()) return;
    raiz.classList.remove('menu-aberto');
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  }

  botao.addEventListener('click', abrir);
  fechar.addEventListener('click', () => encerrar(true));
  fundo.addEventListener('click', () => encerrar(true));

  // ligação da página atual só fecha o menu
  menu.addEventListener('click', (evento) => {
    const ligacao = evento.target.closest('a');
    if (ligacao && ligacao.getAttribute('aria-current') === 'page') {
      evento.preventDefault();
      encerrar(true);
    }
  });

  // clique fora fecha os painéis, Escape também
  document.addEventListener('click', (evento) => {
    if (!evento.target.closest('.barra-grupo')) fecharGrupos(null);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    const aAberto = botoesDeGrupo.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (!aAberto) return;
    fecharGrupos(null);
    if (barra.contains(document.activeElement)) aAberto.focus();
  });

  // Escape fecha, Tab não sai do menu
  document.addEventListener('keydown', (evento) => {
    if (!aberto()) return;
    if (evento.key === 'Escape') {
      evento.preventDefault();
      encerrar(true);
      return;
    }
    if (evento.key !== 'Tab') return;
    const focaveis = [fechar, ...menu.querySelectorAll('a')];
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

  // fecha em ecrã largo ou ao voltar
  window.addEventListener('resize', () => {
    if (aberto() && !telemovel.matches) encerrar(false);
  });
  window.addEventListener('pageshow', (evento) => {
    if (evento.persisted) encerrar(false);
  });

  barra.appendChild(
    NLK.criar('nav', { class: 'barra-nav', 'aria-label': 'Principal' }, [
      botao,
      listaEsquerda,
      marca,
      listaDireita,
    ])
  );
  document.body.appendChild(fundo);
  document.body.appendChild(menu);
})(window.NLK);
