'use strict';

// Descarregar desenhos do site como imagem PNG. A imagem não vê o CSS da página, por isso o SVG é
// copiado com os estilos já escritos em cada elemento, desenhado numa tela e guardado como ficheiro.
(function (NLK) {
  const ESCALA = 2; // pixéis da imagem por pixel do desenho
  const PROPRIEDADES = [
    'fill',
    'fill-opacity',
    'stroke',
    'stroke-width',
    'stroke-opacity',
    'stroke-linecap',
    'stroke-linejoin',
    'opacity',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'letter-spacing',
    'text-anchor',
  ];

  // Copia o elemento e escreve em cada cópia os estilos que o CSS dá ao original.
  NLK.clonarComEstilos = function (raiz) {
    const copia = raiz.cloneNode(true);
    const originais = [raiz].concat(Array.from(raiz.querySelectorAll('*')));
    const copias = [copia].concat(Array.from(copia.querySelectorAll('*')));
    originais.forEach((original, i) => {
      const estilo = window.getComputedStyle(original);
      PROPRIEDADES.forEach((propriedade) => {
        copias[i].style.setProperty(propriedade, estilo.getPropertyValue(propriedade));
      });
    });
    return copia;
  };

  // Contentor fora do ecrã, mas dentro da página (para o CSS se aplicar), com a largura pedida.
  NLK.criarHospedeiro = function (largura) {
    const hospedeiro = NLK.criar('div', {
      'aria-hidden': 'true',
      estilo: {
        position: 'fixed',
        left: '-10000px',
        top: '0',
        width: largura + 'px',
        visibility: 'hidden',
        pointerEvents: 'none',
      },
    });
    document.body.appendChild(hospedeiro);
    return hospedeiro;
  };

  // Desenha o SVG (com largura e altura próprias) sobre fundo branco e devolve o PNG.
  function criarPng(svg, largura, altura) {
    const texto = new XMLSerializer().serializeToString(svg);
    const endereco = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
    return new Promise((resolver, rejeitar) => {
      const imagem = new Image();
      imagem.onload = () => {
        const tela = document.createElement('canvas');
        tela.width = Math.round(largura * ESCALA);
        tela.height = Math.round(altura * ESCALA);
        const contexto = tela.getContext('2d');
        contexto.fillStyle = '#ffffff';
        contexto.fillRect(0, 0, tela.width, tela.height);
        contexto.drawImage(imagem, 0, 0, tela.width, tela.height);
        tela.toBlob((blob) => (blob ? resolver(blob) : rejeitar(new Error('Sem PNG.'))), 'image/png');
      };
      imagem.onerror = () => rejeitar(new Error('Imagem inválida.'));
      imagem.src = endereco;
    });
  }

  function guardar(blob, nome) {
    const endereco = URL.createObjectURL(blob);
    const ligacao = NLK.criar('a', { href: endereco, download: nome });
    document.body.appendChild(ligacao);
    ligacao.click();
    ligacao.remove();
    setTimeout(() => URL.revokeObjectURL(endereco), 10000);
  }

  // Guarda o SVG como PNG com o nome dado. Devolve uma promessa.
  NLK.descarregarSvgComoPng = (svg, largura, altura, nome) =>
    criarPng(svg, largura, altura).then((blob) => guardar(blob, nome));

  // Botão redondo, meio transparente, no canto de cima à direita do cartão. "aoClicar" faz a
  // descarga e devolve uma promessa; enquanto ela não acaba o botão fica parado.
  NLK.criarBotaoDescarregar = function (cartao, rotulo, aoClicar) {
    const icone = NLK.criarSvg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [
      NLK.criarSvg('path', {
        d: 'M12 4v11M7.5 10.8L12 15.3l4.5-4.5M5 19.5h14',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ]);
    const botao = NLK.criar('button', { class: 'botao-descarregar', type: 'button', title: rotulo, 'aria-label': rotulo }, [
      icone,
    ]);

    botao.addEventListener('click', () => {
      if (botao.disabled) return;
      botao.disabled = true;
      botao.setAttribute('aria-busy', 'true');
      Promise.resolve()
        .then(aoClicar)
        .catch(() => window.alert('Não foi possível criar a imagem.'))
        .then(() => {
          botao.disabled = false;
          botao.removeAttribute('aria-busy');
        });
    });

    cartao.classList.add('com-descarga');
    cartao.appendChild(botao);
    return botao;
  };

  // A árvore genealógica tal como aparece na página, sem título, num desenho novo e fixo (não
  // depende do tamanho do ecrã nem de nenhuma ficha aberta).
  NLK.descarregarArvore = function (familia) {
    const hospedeiro = NLK.criarHospedeiro(1600);
    let svg;
    let caixa;
    try {
      const arvore = NLK.criarArvore(hospedeiro, familia, { interativa: false });
      caixa = arvore.svg.getAttribute('viewBox').split(' ').map(Number);
      svg = NLK.clonarComEstilos(arvore.svg);
    } finally {
      hospedeiro.remove();
    }
    const [x, y, largura, altura] = caixa;
    svg.setAttribute('width', largura);
    svg.setAttribute('height', altura);
    svg.insertBefore(NLK.criarSvg('rect', { x, y, width: largura, height: altura, fill: '#ffffff' }), svg.firstChild);
    return NLK.descarregarSvgComoPng(svg, largura, altura, 'familia-real.png');
  };
})(window.NLK);
