'use strict';

// Rodapé com logótipos e ligações externas
(function (NLK) {
  // logótipos, da esquerda para a direita
  const LOGOTIPOS = [
    { src: 'media/logosgoverno/governolibertalia.png', alt: 'Governo de New Libertalia Kingdom' },
    { src: 'media/logosgoverno/ministeriodatecnologia.png', alt: 'Ministério da Tecnologia' },
  ];

  // Ligações externas, acrescentar aqui
  const LIGACOES = [
    {
      nome: 'NationStates',
      descricao: 'A nação New Libertalia Kingdom no NationStates',
      href: 'https://www.nationstates.net/nation=new_libertalia_kingdom',
      icone: 'globo',
    },
    {
      nome: 'GitHub',
      descricao: 'Repositório do site no GitHub',
      href: 'https://github.com/talmardev/libertalia',
      icone: 'github',
    },
  ];

  const GITHUB =
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

  // Ícones inline, herdam a cor do texto
  function iconeGithub() {
    return NLK.criarSvg(
      'svg',
      { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true', focusable: 'false' },
      [NLK.criarSvg('path', { d: GITHUB })]
    );
  }

  function iconeGlobo() {
    const tracos = { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' };
    return NLK.criarSvg(
      'svg',
      { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false' },
      [
        NLK.criarSvg('circle', Object.assign({ cx: '12', cy: '12', r: '9.25' }, tracos)),
        NLK.criarSvg('ellipse', Object.assign({ cx: '12', cy: '12', rx: '4', ry: '9.25' }, tracos)),
        NLK.criarSvg('path', Object.assign({ d: 'M2.75 12h18.5M3.7 8h16.6M3.7 16h16.6' }, tracos)),
      ]
    );
  }

  const rodape = document.getElementById('rodape');
  if (!rodape) return;

  const paginaAtual = document.body.getAttribute('data-pagina');
  const navegacao = NLK.navegacao || { inicio: null, grupos: [] };

  // coluna de ligações do site
  function colunaDoSite(titulo, ligacoes) {
    return NLK.criar('nav', { class: 'rodape-coluna', 'aria-label': titulo }, [
      NLK.criar('h2', { class: 'rodape-coluna-titulo' }, [titulo]),
      NLK.criar(
        'ul',
        { class: 'rodape-lista' },
        ligacoes.map((ligacao) =>
          NLK.criar('li', {}, [
            NLK.criar(
              'a',
              {
                class: 'rodape-link',
                href: ligacao.href,
                'aria-current': ligacao.pagina === paginaAtual ? 'page' : null,
              },
              [ligacao.texto]
            ),
          ])
        )
      ),
    ]);
  }

  const marca = NLK.criar('div', { class: 'rodape-marca' }, [
    NLK.criar(
      'div',
      { class: 'rodape-logotipos' },
      LOGOTIPOS.map((logotipo) =>
        NLK.criar('img', { class: 'rodape-logotipo', src: logotipo.src, alt: logotipo.alt, width: '163', height: '64' })
      )
    ),
    NLK.criar('p', { class: 'rodape-titulo' }, ['Ao Serviço de Sua Majestade']),
    NLK.criar('p', { class: 'rodape-subtitulo' }, ['Site de New Libertalia Kingdom']),
  ]);

  const colunas = navegacao.grupos.map((grupo) => colunaDoSite(grupo.texto, grupo.ligacoes));

  const externas = NLK.criar('nav', { class: 'rodape-coluna', 'aria-label': 'Fora do site' }, [
    NLK.criar('h2', { class: 'rodape-coluna-titulo' }, ['Fora do site']),
    NLK.criar(
      'ul',
      { class: 'rodape-lista' },
      LIGACOES.map((ligacao) =>
        NLK.criar('li', {}, [
          NLK.criar(
            'a',
            {
              class: 'rodape-link rodape-externa',
              href: ligacao.href,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': ligacao.descricao + ' (abre num novo separador)',
            },
            [ligacao.icone === 'github' ? iconeGithub() : iconeGlobo(), ligacao.nome]
          ),
        ])
      )
    ),
  ]);

  const topo = NLK.criar('button', { class: 'rodape-topo', type: 'button' }, ['Voltar ao topo']);
  topo.addEventListener('click', () => window.scrollTo(0, 0));

  const fim = NLK.criar('div', { class: 'rodape-fim' }, [
    NLK.criar('div', { class: 'rodape-fim-conteudo' }, [
      NLK.criar('p', { class: 'rodape-lema' }, ['Pro Pace, Pro Regno, Pro Libertalia']),
      topo,
    ]),
  ]);

  const palco = NLK.criar('div', { class: 'rodape-bandeiras-palco' });
  const tela = NLK.criar('canvas', { 'aria-hidden': 'true' });
  const bandeiras = NLK.criar('div', { class: 'rodape-bandeiras' }, [tela, palco]);

  rodape.appendChild(NLK.criar('div', { class: 'rodape-conteudo' }, [marca].concat(colunas, [externas])));
  rodape.appendChild(fim);
  // o perfil das embaixadas já as tem
  const temBandeiras = !document.querySelector('.perfil-bandeiras');
  if (temBandeiras) rodape.appendChild(bandeiras);

  // bandeiras.js só carrega quando o rodapé se aproxima
  function carregarBandeiras(depois) {
    if (NLK.criarBandeiras) {
      depois();
      return;
    }
    const script = NLK.criar('script', { src: 'js/bandeiras.js' });
    script.addEventListener('load', depois);
    document.head.appendChild(script);
  }

  function iniciarBandeiras() {
    const quantas = window.matchMedia('(max-width: 720px)').matches ? 3 : 7;
    const ordem = [];
    for (let i = 0; i < quantas; i += 1) ordem.push(0);
    const instancia = NLK.criarBandeiras(tela, palco, 3, { imagens: ['media/bandeira.png'], ordem });
    if (instancia) instancia.iniciar({}, { semEntrada: true });
  }

  if (temBandeiras && window.IntersectionObserver) {
    const vigia = new IntersectionObserver((entradas) => {
      if (!entradas[entradas.length - 1].isIntersecting) return;
      vigia.disconnect();
      carregarBandeiras(iniciarBandeiras);
    }, { rootMargin: '400px 0px' });
    vigia.observe(rodape);
  }
})(window.NLK);
