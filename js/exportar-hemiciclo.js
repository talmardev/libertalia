'use strict';

// Imagem PNG de uma legislatura da Assembleia
(function (NLK) {
  const LARGURA = 1000; // largura do hemiciclo na imagem
  const MARGEM = 40;
  const TAMANHO_TITULO = 34;
  const TAMANHO_LEGENDA = 17;
  const LINHA = 30; // altura de cada linha da legenda
  const DIAMETRO = 12; // bolinha da cor do partido
  const AMOSTRA = 22; // largura da amostra do contorno do governo
  const COR_TITULO = '#00228e';
  const COR_FORTE = '#101b3d';
  const COR_TEXTO = '#3b4566';
  const TAMANHO_APOIO = 20; // linha por baixo do título
  const DESCIDA_APOIO = 52; // do título ao hemiciclo, com essa linha
  const COR_APOIO = '#5a6482';

  const tela = document.createElement('canvas').getContext('2d');

  const texto = (conteudo, negrito = false) => ({ tipo: 'texto', conteudo, negrito });
  const bolinha = (cor) => ({ tipo: 'bolinha', cor });
  const amostra = () => ({ tipo: 'amostra' });
  const folga = (largura) => ({ tipo: 'folga', largura });

  function medirTexto(conteudo, peso, tamanho, fonte) {
    tela.font = peso + ' ' + tamanho + 'px ' + fonte;
    return tela.measureText(conteudo).width;
  }

  // tipos de letra da página
  function fontes() {
    return {
      fonte: window.getComputedStyle(document.body).fontFamily,
      fonteTitulo: window.getComputedStyle(document.querySelector('.cartao-titulo')).fontFamily,
    };
  }

  // bolinha da cor dada, com contorno suave
  function desenharBolinha(cx, cy, diametro, cor) {
    return NLK.criarSvg('circle', {
      cx,
      cy,
      r: diametro / 2,
      fill: cor,
      stroke: 'rgba(16, 27, 61, 0.25)',
      'stroke-width': 1,
    });
  }

  function larguraDe(parte, fonte) {
    if (parte.tipo === 'texto') return medirTexto(parte.conteudo, parte.negrito ? 700 : 400, TAMANHO_LEGENDA, fonte);
    if (parte.tipo === 'bolinha') return DIAMETRO + 6;
    if (parte.tipo === 'amostra') return AMOSTRA + 8;
    return parte.largura;
  }

  // reparte unidades por linhas (sem as partir)
  function distribuir(unidades, espaco, fonte) {
    const linhas = [];
    let atual = null;
    unidades.forEach((partes) => {
      const largura = partes.reduce((soma, parte) => soma + larguraDe(parte, fonte), 0);
      if (atual && atual.largura + espaco + largura <= LARGURA) {
        atual.itens.push({ partes, x: atual.largura + espaco });
        atual.largura += espaco + largura;
      } else {
        atual = { itens: [{ partes, x: 0 }], largura };
        linhas.push(atual);
      }
    });
    return linhas;
  }

  // Desenha linhas centradas, devolve o fim
  function desenharLinhas(destino, linhas, topo, fonte) {
    linhas.forEach((linha, i) => {
      const y = topo + i * LINHA + LINHA / 2;
      const inicio = MARGEM + (LARGURA - linha.largura) / 2;
      linha.itens.forEach((item) => {
        let x = inicio + item.x;
        item.partes.forEach((parte) => {
          if (parte.tipo === 'texto') {
            destino.appendChild(
              NLK.criarSvg(
                'text',
                {
                  x,
                  y,
                  'font-family': fonte,
                  'font-size': TAMANHO_LEGENDA,
                  'font-weight': parte.negrito ? 700 : 400,
                  'dominant-baseline': 'central',
                  fill: parte.negrito ? COR_FORTE : COR_TEXTO,
                },
                [parte.conteudo]
              )
            );
          } else if (parte.tipo === 'bolinha') {
            destino.appendChild(desenharBolinha(x + DIAMETRO / 2, y, DIAMETRO, parte.cor));
          } else if (parte.tipo === 'amostra') {
            destino.appendChild(
              NLK.criarSvg('rect', {
                x: x + 1,
                y: y - 5,
                width: AMOSTRA - 2,
                height: 10,
                rx: 5,
                fill: 'none',
                stroke: COR_FORTE,
                'stroke-width': 2,
              })
            );
          }
          x += larguraDe(parte, fonte);
        });
      });
    });
    return topo + linhas.length * LINHA;
  }

  // legenda do governo em unidades inteiras
  function unidadesDoGoverno(governo) {
    const partidos = governo.partidos;
    const unidades = [[amostra(), texto('Governo:', true)]];
    partidos.forEach((partido, i) => {
      const penultimo = i === partidos.length - 2;
      unidades.push([bolinha(partido.cor), texto(partido.rotulo + (penultimo ? '' : ','))]);
      if (penultimo) unidades.push([texto('e')]);
    });
    const lugares = governo.lugares;
    unidades.push([texto('com')]);
    unidades.push([
      texto(NLK.formatarInteiro(lugares) + ' ' + (lugares === 1 ? 'deputado' : 'deputados'), true),
      texto('.'),
    ]);
    return unidades;
  }

  // Um item por partido, pela ordem do hemiciclo
  function unidadesDosPartidos(resumo) {
    return resumo.hemiciclo.map((linha) => [
      bolinha(linha.partido.cor),
      texto(linha.partido.rotulo),
      folga(8),
      texto(NLK.formatarInteiro(linha.lugares), true),
    ]);
  }

  // desenha em largura fixa; devolve SVG e altura
  function prepararHemiciclo(dados, margemTopo) {
    const hospedeiro = NLK.criarHospedeiro(LARGURA);
    const contentor = NLK.criar('div', { class: 'hemiciclo' });
    hospedeiro.appendChild(contentor);
    try {
      const hemiciclo = NLK.criarHemiciclo(contentor, { margemTopo });
      hemiciclo.definir(dados);
      const caixa = contentor.getBoundingClientRect();
      const centro = ['.hemiciclo-numero', '.hemiciclo-nome'].map((seletor) => {
        const elemento = contentor.querySelector(seletor);
        const retangulo = elemento.getBoundingClientRect();
        const estilo = window.getComputedStyle(elemento);
        return {
          conteudo: elemento.textContent,
          x: retangulo.left - caixa.left + retangulo.width / 2,
          y: retangulo.top - caixa.top + retangulo.height / 2,
          tamanho: estilo.fontSize,
          peso: estilo.fontWeight,
          cor: estilo.color,
          espacamento: estilo.letterSpacing,
        };
      });
      const svg = NLK.clonarComEstilos(hemiciclo.svg);
      const altura = Number(hemiciclo.svg.getAttribute('viewBox').split(' ')[3]);
      return { svg, altura, centro };
    } finally {
      hospedeiro.remove();
    }
  }

  // Hemiciclo aninhado, com o texto do centro
  function camadasDoHemiciclo(hemiciclo, topo, fonte) {
    hemiciclo.svg.removeAttribute('class');
    hemiciclo.svg.style.removeProperty('height');
    hemiciclo.svg.setAttribute('x', MARGEM);
    hemiciclo.svg.setAttribute('y', topo);
    hemiciclo.svg.setAttribute('width', LARGURA);
    hemiciclo.svg.setAttribute('height', hemiciclo.altura);
    hemiciclo.svg.setAttribute('overflow', 'visible');

    const camadas = [hemiciclo.svg];
    hemiciclo.centro.forEach((parte) => {
      camadas.push(
        NLK.criarSvg(
          'text',
          {
            x: MARGEM + parte.x,
            y: topo + parte.y,
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            'font-family': fonte,
            'font-size': parte.tamanho,
            'font-weight': parte.peso,
            'letter-spacing': parte.espacamento,
            fill: parte.cor,
            style: 'font-variant-numeric: tabular-nums',
          },
          [parte.conteudo]
        )
      );
    });
    return camadas;
  }

  // SVG da imagem: fundo branco e camadas
  function criarRaiz(camadas, fim) {
    const largura = LARGURA + 2 * MARGEM;
    const altura = fim + MARGEM - 10;
    const raiz = NLK.criarSvg(
      'svg',
      { width: largura, height: altura, viewBox: '0 0 ' + largura + ' ' + altura },
      [NLK.criarSvg('rect', { width: largura, height: altura, fill: '#ffffff' })].concat(camadas)
    );
    return { raiz, largura, altura };
  }

  // opcoes: titulo, apoio, nome e ajustes
  NLK.descarregarHemiciclo = function (resumo, opcoes) {
    const id = resumo.legislatura.id.replace(/[^a-z0-9]+/g, '-');
    const {
      titulo = resumo.legislatura.titulo,
      apoio = null,
      nome = 'assembleia-' + id + '.png',
      ajustes = {},
    } = opcoes || {};
    const { fonte, fonteTitulo } = fontes();
    const dados = Object.assign(NLK.dadosDoHemiciclo(resumo), ajustes);
    const hemiciclo = prepararHemiciclo(dados, resumo.governo || dados.semMaioria ? 12 : 40);

    // Hemiciclo aninhado, por baixo do título.
    const baseTitulo = MARGEM + TAMANHO_TITULO - 6;
    const topoHemiciclo = baseTitulo + (apoio ? DESCIDA_APOIO : 20);

    const camadas = [
      NLK.criarSvg(
        'text',
        {
          x: MARGEM + LARGURA / 2,
          y: baseTitulo,
          'text-anchor': 'middle',
          'font-family': fonteTitulo,
          'font-size': TAMANHO_TITULO,
          'font-weight': 600,
          fill: COR_TITULO,
        },
        [titulo]
      ),
    ];
    if (apoio) {
      camadas.push(
        NLK.criarSvg(
          'text',
          {
            x: MARGEM + LARGURA / 2,
            y: baseTitulo + 30,
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            'font-family': fonte,
            'font-size': TAMANHO_APOIO,
            fill: COR_APOIO,
          },
          [apoio]
        )
      );
    }
    camadas.push(...camadasDoHemiciclo(hemiciclo, topoHemiciclo, fonte));

    // Legendas: o governo (se houver) e os partidos.
    const legendas = NLK.criarSvg('g');
    let fim = topoHemiciclo + hemiciclo.altura;
    if (resumo.governo) {
      fim = desenharLinhas(legendas, distribuir(unidadesDoGoverno(resumo.governo), 5, fonte), fim + 16, fonte);
    }
    fim = desenharLinhas(legendas, distribuir(unidadesDosPartidos(resumo), 28, fonte), fim + (resumo.governo ? 10 : 18), fonte);
    camadas.push(legendas);

    const imagem = criarRaiz(camadas, fim);
    return NLK.descarregarSvgComoPng(imagem.raiz, imagem.largura, imagem.altura, nome);
  };

  // Peças comuns às imagens de hemiciclos.
  NLK.imagemHemiciclo = {
    LARGURA,
    MARGEM,
    TAMANHO_TITULO,
    COR_TITULO,
    COR_FORTE,
    COR_TEXTO,
    medirTexto,
    fontes,
    desenharBolinha,
    preparar: prepararHemiciclo,
    camadas: camadasDoHemiciclo,
    criarRaiz,
  };
})(window.NLK);
