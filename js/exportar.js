'use strict';

// Descarregar desenhos do site como PNG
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

  // clona com os estilos do CSS escritos
  NLK.clonarComEstilos = function (raiz) {
    const copia = raiz.cloneNode(true);
    const originais = [raiz, ...raiz.querySelectorAll('*')];
    const copias = [copia, ...copia.querySelectorAll('*')];
    originais.forEach((original, i) => {
      const estilo = window.getComputedStyle(original);
      PROPRIEDADES.forEach((propriedade) => {
        copias[i].style.setProperty(propriedade, estilo.getPropertyValue(propriedade));
      });
    });
    return copia;
  };

  // Fora do ecrã, mas na página (CSS aplica-se)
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

  // SVG sobre fundo branco, devolve o PNG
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

  // guarda o SVG como PNG (devolve promessa)
  NLK.descarregarSvgComoPng = (svg, largura, altura, nome) =>
    criarPng(svg, largura, altura).then((blob) => guardar(blob, nome));

  // Botão de descarga; aoClicar devolve uma promessa
  NLK.criarBotaoDescarregar = function (cartao, rotulo, aoClicar) {
    const icone = NLK.criarIcone('M12 4v11M7.5 10.8L12 15.3l4.5-4.5M5 19.5h14', '2', 'round');
    const botao = NLK.criar('button', { class: 'botao-descarregar', type: 'button', title: rotulo, 'aria-label': rotulo }, [
      icone,
    ]);

    botao.addEventListener('click', () => {
      if (botao.disabled) return;
      botao.disabled = true;
      botao.setAttribute('aria-busy', 'true');
      Promise.resolve()
        .then(aoClicar)
        .catch((erro) => {
          console.error(erro);
          window.alert('Não foi possível criar a imagem.');
        })
        .then(() => {
          botao.disabled = false;
          botao.removeAttribute('aria-busy');
        });
    });

    cartao.classList.add('com-descarga');
    cartao.appendChild(botao);
    return botao;
  };

  // desenha em tamanho fixo e descarrega
  function descarregarDesenho(larguraHospedeiro, desenhar, nome) {
    const hospedeiro = NLK.criarHospedeiro(larguraHospedeiro);
    let svg;
    let caixa;
    try {
      const desenho = desenhar(hospedeiro);
      caixa = desenho.svg.getAttribute('viewBox').split(' ').map(Number);
      svg = NLK.clonarComEstilos(desenho.svg);
    } finally {
      hospedeiro.remove();
    }
    const [x, y, largura, altura] = caixa;
    svg.setAttribute('width', largura);
    svg.setAttribute('height', altura);
    svg.insertBefore(NLK.criarSvg('rect', { x, y, width: largura, height: altura, fill: '#ffffff' }), svg.firstChild);
    return NLK.descarregarSvgComoPng(svg, largura, altura, nome);
  }

  // Árvore redesenhada em tamanho fixo
  NLK.descarregarArvore = (familia) =>
    descarregarDesenho(1600, (hospedeiro) => NLK.criarArvore(hospedeiro, familia, { interativa: false }), 'familia-real.png');

  // Organograma redesenhado em tamanho fixo
  NLK.descarregarOrganograma = (dados) =>
    descarregarDesenho(
      dados.largura,
      (hospedeiro) => NLK.criarOrganograma(hospedeiro, dados, { interativo: false }),
      'organograma-libertalia.png'
    );
})(window.NLK);
