'use strict';

(function (NLK) {
  // Ligações de cada lado da esfera armilar. Acrescentar páginas novas aqui.
  const ESQUERDA = [{ pagina: 'inicio', texto: 'Início', href: 'index.html' }];
  const DIREITA = [{ pagina: 'assembleia', texto: 'Assembleia do Reino', href: 'assembleia.html' }];

  const barra = document.getElementById('barra');
  if (!barra) return;

  const paginaAtual = document.body.getAttribute('data-pagina');

  function lista(ligacoes, classe) {
    const itens = ligacoes.map((ligacao) =>
      NLK.criar('li', {}, [
        NLK.criar(
          'a',
          {
            class: 'barra-ligacao',
            href: ligacao.href,
            'aria-current': ligacao.pagina === paginaAtual ? 'page' : null,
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

  barra.appendChild(
    NLK.criar('nav', { class: 'barra-nav', 'aria-label': 'Principal' }, [
      lista(ESQUERDA, 'barra-lista-esquerda'),
      marca,
      lista(DIREITA, 'barra-lista-direita'),
    ])
  );
})(window.NLK);
