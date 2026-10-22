'use strict';

// Página da Constituição: organograma e ficha
(function (NLK) {
  const raiz = document.getElementById('organograma');
  const quadro = document.getElementById('org-quadro');
  const ficha = document.getElementById('org-ficha');
  if (!raiz || !quadro || !ficha) return;

  const dados = NLK.dadosOrganograma;
  const organograma = NLK.criarOrganograma(raiz, dados);
  const caixas = {};
  dados.caixas.forEach((caixa) => {
    caixas[caixa.id] = caixa;
  });

  // botão que descarrega o organograma em PNG
  NLK.criarBotaoDescarregar(quadro.closest('.cartao'), 'Descarregar o organograma em PNG', () =>
    NLK.descarregarOrganograma(dados)
  );

  // ecrã estreito: ficha em gaveta
  const gaveta = window.matchMedia('(max-width: 720px)');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  // rato, foco (teclado) e fixada (clique)
  const estado = { rato: null, foco: null, fixada: null };
  let exibida = null;
  let exibidaFixada = false;
  let origemDoFoco = null;

  function idDe(alvo) {
    const caixa = alvo && alvo.closest ? alvo.closest('[data-caixa]') : null;
    return caixa ? caixa.getAttribute('data-caixa') : null;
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

  // caixas ligadas a esta por um fio
  function vizinhasDe(id) {
    const ids = [];
    organograma.ligacoes.forEach((ligacao) => {
      if (ligacao.de === id) ids.push(ligacao.para);
      if (ligacao.para === id) ids.push(ligacao.de);
    });
    return ids;
  }

  // Ficha

  function preencherFicha(id, fixada) {
    const caixa = caixas[id];
    ficha.textContent = '';
    ficha.className = 'org-ficha org-ficha-' + caixa.grupo + (fixada ? ' fixada' : '');
    ficha.appendChild(
      NLK.criar('button', { class: 'org-ficha-fechar', type: 'button', 'aria-label': 'Fechar' }, [iconeFechar()])
    );
    ficha.appendChild(NLK.criar('p', { class: 'org-ficha-grupo' }, [dados.grupos[caixa.grupo].nome]));
    ficha.appendChild(NLK.criar('p', { class: 'org-ficha-titulo' }, [caixa.nome]));
    ficha.appendChild(NLK.criar('p', { class: 'org-ficha-resumo' }, [caixa.resumo]));

    // ao passar só há o resumo
    if (!fixada) {
      ficha.appendChild(NLK.criar('p', { class: 'org-ficha-dica' }, ['Clique para ver os detalhes e os artigos.']));
      return;
    }
    // artigos primeiro, sempre à vista
    if (caixa.artigos.length > 0) {
      ficha.appendChild(
        NLK.criar(
          'div',
          { class: 'org-ficha-artigos' },
          [NLK.criar('span', { class: 'org-ficha-rotulo' }, ['Artigos'])].concat(
            caixa.artigos.map((numero) =>
              NLK.criar(
                'a',
                { class: 'org-ficha-artigo', href: '#artigo-' + numero, 'aria-label': 'Artigo ' + numero },
                [String(numero)]
              )
            )
          )
        )
      );
    }
    if (caixa.pagina) {
      ficha.appendChild(NLK.criar('a', { class: 'org-ficha-pagina', href: caixa.pagina.href }, [caixa.pagina.texto]));
    }
    if (caixa.pontos.length > 0) {
      ficha.appendChild(
        NLK.criar(
          'ul',
          { class: 'org-ficha-pontos' },
          caixa.pontos.map((ponto) => NLK.criar('li', {}, [ponto]))
        )
      );
    }
  }

  // área de dois retângulos que se tapam
  function sobreposicao(a, b) {
    const largura = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const altura = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return largura > 0 && altura > 0 ? largura * altura : 0;
  }

  // escolhe o lado que tapa menos
  function posicionar(id) {
    if (gaveta.matches) {
      ficha.style.left = '';
      ficha.style.top = '';
      return;
    }
    const caixaQuadro = quadro.getBoundingClientRect();
    const alvo = organograma.fundos[id].getBoundingClientRect();
    const largura = ficha.offsetWidth;
    const altura = ficha.offsetHeight;
    const margemBarra = 90;
    const meio = alvo.left + alvo.width / 2 - largura / 2;
    const opcoes = [
      [alvo.right + 12, alvo.top - 8],
      [alvo.left - largura - 12, alvo.top - 8],
      [meio, alvo.bottom + 10],
      [meio, alvo.top - altura - 10],
    ];
    const vizinhas = vizinhasDe(id).map((outra) => organograma.fundos[outra].getBoundingClientRect());
    let melhor = null;
    opcoes.forEach((opcao) => {
      const esquerda = Math.max(caixaQuadro.left + 8, Math.min(opcao[0], caixaQuadro.right - largura - 8));
      // a ficha pode passar do ecrã
      const topo = Math.max(margemBarra, Math.min(opcao[1], window.innerHeight - Math.min(altura, 300) - 12));
      const retangulo = { left: esquerda, top: topo, right: esquerda + largura, bottom: topo + altura };
      const custo =
        4 * sobreposicao(retangulo, alvo) + vizinhas.reduce((soma, vizinha) => soma + sobreposicao(retangulo, vizinha), 0);
      if (melhor === null || custo < melhor.custo) melhor = { esquerda, topo, custo };
    });
    ficha.style.left = melhor.esquerda - caixaQuadro.left + 'px';
    ficha.style.top = melhor.topo - caixaQuadro.top + 'px';
  }

  // gaveta tapou a caixa: a página sobe
  function garantirVisivel(id) {
    const caixa = organograma.fundos[id].getBoundingClientRect();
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
    // teclado, depois fixada, depois rato
    const id = estado.foco !== null ? estado.foco : estado.fixada !== null ? estado.fixada : estado.rato;
    const vizinhas = id === null ? [] : vizinhasDe(id);
    organograma.svg.classList.toggle('com-destaque', id !== null);
    Object.keys(organograma.caixas).forEach((chave) => {
      const caixa = organograma.caixas[chave];
      caixa.classList.toggle('ativa', chave === id);
      caixa.classList.toggle('vizinha', vizinhas.indexOf(chave) >= 0);
      caixa.setAttribute('aria-pressed', chave === estado.fixada ? 'true' : 'false');
      if (chave === id) caixa.setAttribute('aria-describedby', 'org-ficha');
      else caixa.removeAttribute('aria-describedby');
    });
    organograma.ligacoes.forEach((ligacao) => {
      const ativa = id !== null && (ligacao.de === id || ligacao.para === id);
      ligacao.grupo.classList.toggle('ativa', ativa);
      if (ligacao.rotulo) ligacao.rotulo.classList.toggle('ativa', ativa);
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

  // porTeclado: foco vai para a ficha
  function alternarFixada(id, porTeclado) {
    const fixar = estado.fixada !== id;
    estado.fixada = fixar ? id : null;
    aplicar();
    if (fixar && gaveta.matches) garantirVisivel(id);
    if (fixar && porTeclado) {
      origemDoFoco = organograma.caixas[id];
      ficha.tabIndex = -1;
      ficha.focus({ preventScroll: true });
    }
  }

  function libertar() {
    if (estado.fixada === null) return;
    const devolver = origemDoFoco !== null && ficha.contains(document.activeElement);
    estado.fixada = null;
    aplicar();
    if (devolver) origemDoFoco.focus();
    origemDoFoco = null;
  }

  // rato mostra, clique ou toque fixa
  organograma.svg.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') apontar(idDe(e.target));
  });
  organograma.svg.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') apontar(null);
  });
  organograma.svg.addEventListener('click', (e) => {
    const id = idDe(e.target);
    if (id !== null) alternarFixada(id, false);
  });

  // Teclado: foco mostra, Enter ou espaço fixa
  organograma.svg.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    estado.foco = idDe(e.target);
    aplicar();
  });
  organograma.svg.addEventListener('focusout', () => {
    estado.foco = null;
    aplicar();
  });
  organograma.svg.addEventListener('keydown', (e) => {
    const id = idDe(e.target);
    if (id !== null && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      alternarFixada(id, true);
    }
  });

  // fechar, ou seguir para um artigo
  ficha.addEventListener('click', (e) => {
    if (e.target.closest('.org-ficha-fechar, .org-ficha-artigo')) libertar();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.caixa, .org-ficha')) libertar();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') libertar();
  });

  // ficha acompanha a caixa ao rolar
  function reposicionar() {
    if (exibida !== null) posicionar(exibida);
  }
  window.addEventListener('resize', reposicionar);
  raiz.addEventListener('scroll', reposicionar, { passive: true });

  // se rola, começa na Assembleia
  if (raiz.scrollWidth > raiz.clientWidth) {
    const assembleia = organograma.fundos.assembleia.getBoundingClientRect();
    const centro = assembleia.left - raiz.getBoundingClientRect().left + raiz.scrollLeft + assembleia.width / 2;
    raiz.scrollLeft = Math.max(0, Math.min(centro - raiz.clientWidth / 2, raiz.scrollWidth - raiz.clientWidth));
  }

  // volta ao artigo do endereço
  if (window.location.hash.length > 1) {
    try {
      const alvo = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (alvo) alvo.scrollIntoView();
    } catch (erro) {
      // endereço mal formado, fica onde está
    }
  }
})(window.NLK);
