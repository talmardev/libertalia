'use strict';

// Imagens PNG da ASAF, desenhadas em largura fixa
(function (NLK) {
  const peca = NLK.imagemHemiciclo;
  const { LARGURA, MARGEM, TAMANHO_TITULO, COR_TITULO, COR_FORTE, COR_TEXTO } = peca;
  const MARGEM_TOPO = 12; // margem pequena: não há linha da maioria
  const LINHA_TITULO = 42; // distância entre linhas do título
  const TAMANHO_META = 20;
  const LINHA_META = 28;
  const COR_META = '#5a6482';
  const TAMANHO_SELO = 19;
  const ALTURA_SELO = 38;
  const MARGEM_SELO = 22; // do texto do selo à borda
  const ESPACAMENTO_SELO = 0.06; // em tamanhos da letra, como no CSS
  const TAMANHO_ESTADO = 20;
  const ESPACO_ESTADO = 16; // entre o selo e a frase
  const FONTE_CARIMBO = 'Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif'; // como no CSS
  const TAMANHO_CARIMBO = 34;
  const ESPACAMENTO_CARIMBO = 0.08;
  const BORDA_CARIMBO = 4.5;
  const FOLGA_CARIMBO = 3; // entre a borda e a linha de dentro
  const MARGEM_H_CARIMBO = 26;
  const ALTURA_CARIMBO = 62;
  const RAIO_CARIMBO = 11.5; // o mesmo nos dois
  const SOBRA_CARIMBO = 14; // o que a inclinação ocupa a mais
  const INCLINACAO_CARIMBO = -7;
  const TAMANHO_LEGENDA = 22;
  const LINHA_LEGENDA = 34;
  const DIAMETRO = 16; // bolinha da cor do voto
  const ESPACO_BOLINHA = 9;
  const ESPACO_NUMERO = 10;
  const ESPACO_ITENS = 44;

  const escrever = (conteudo, atributos) => NLK.criarSvg('text', atributos, [conteudo]);

  // equilibra as linhas, sem criar mais linhas
  function equilibrar(ajustar, minimo) {
    const linhas = ajustar(LARGURA);
    if (linhas.length < 2) return linhas;
    let baixo = minimo();
    let alto = LARGURA;
    while (alto - baixo > 1) {
      const meio = Math.floor((baixo + alto) / 2);
      if (ajustar(meio).length === linhas.length) alto = meio;
      else baixo = meio;
    }
    return ajustar(alto);
  }

  // parte o texto em linhas quase iguais
  function quebrar(conteudo, medir) {
    const palavras = conteudo.split(/\s+/).filter((palavra) => palavra !== '');
    const ajustar = (maximo) => {
      const linhas = [];
      palavras.forEach((palavra) => {
        const ultima = linhas.length - 1;
        if (ultima >= 0 && medir(linhas[ultima] + ' ' + palavra) <= maximo) linhas[ultima] += ' ' + palavra;
        else linhas.push(palavra);
      });
      return linhas;
    };
    return equilibrar(ajustar, () => Math.max(...palavras.map(medir)));
  }

  // Cores do selo vêm do CSS da página
  function coresDoSelo(estado) {
    const hospedeiro = NLK.criarHospedeiro(LARGURA);
    try {
      const selo = NLK.criar('span', { class: 'selo selo-' + estado });
      hospedeiro.appendChild(selo);
      const estilo = window.getComputedStyle(selo);
      return { fundo: estilo.backgroundColor, texto: estilo.color };
    } finally {
      hospedeiro.remove();
    }
  }

  // carimbo inclinado de tinta gasta, como na página
  function desenharCarimbo(rotulo, cor, cx, cy) {
    const texto = rotulo.toUpperCase();
    const espacamento = ESPACAMENTO_CARIMBO * TAMANHO_CARIMBO;
    const largura = Math.round(
      peca.medirTexto(texto, 400, TAMANHO_CARIMBO, FONTE_CARIMBO) + espacamento * texto.length + 2 * (MARGEM_H_CARIMBO + BORDA_CARIMBO)
    );
    const x = cx - largura / 2;
    const y = cy - ALTURA_CARIMBO / 2;
    const linha = (recuo, espessura) =>
      NLK.criarSvg('rect', {
        x: x + recuo,
        y: y + recuo,
        width: largura - 2 * recuo,
        height: ALTURA_CARIMBO - 2 * recuo,
        rx: Math.max(RAIO_CARIMBO - recuo, 2),
        fill: 'none',
        stroke: cor,
        'stroke-width': espessura,
      });
    // tinta só onde o ruído é branco
    const filtro = NLK.criarSvg('filter', { id: 'nlk-tinta', 'color-interpolation-filters': 'sRGB' }, [
      NLK.criarSvg('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.56, numOctaves: 3, seed: 7 }),
      NLK.criarSvg('feColorMatrix', { values: '0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 20 0 0 0 -4.4' }),
    ]);
    const mascara = NLK.criarSvg('mask', { id: 'nlk-gasto', maskUnits: 'userSpaceOnUse', x, y, width: largura, height: ALTURA_CARIMBO }, [
      NLK.criarSvg('rect', { x, y, width: largura, height: ALTURA_CARIMBO, filter: 'url(#nlk-tinta)' }),
    ]);
    const tinta = NLK.criarSvg('g', { transform: 'rotate(' + INCLINACAO_CARIMBO + ' ' + cx + ' ' + cy + ')', mask: 'url(#nlk-gasto)' }, [
      linha(BORDA_CARIMBO / 2, BORDA_CARIMBO),
      linha(BORDA_CARIMBO + FOLGA_CARIMBO + 0.75, 1.5),
      escrever(texto, {
        x: cx,
        y: cy + 1,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-family': FONTE_CARIMBO,
        'font-size': TAMANHO_CARIMBO,
        'font-weight': 400,
        'letter-spacing': espacamento,
        fill: cor,
      }),
    ]);
    return NLK.criarSvg('g', {}, [NLK.criarSvg('defs', {}, [filtro, mascara]), tinta]);
  }

  // legenda em linhas iguais, como o título
  function repartirLegenda(medidas) {
    const ajustar = (maximo) => {
      const linhas = [];
      let atual = null;
      medidas.forEach((m) => {
        if (atual && atual.largura + ESPACO_ITENS + m.largura <= maximo) {
          atual.itens.push(m);
          atual.largura += ESPACO_ITENS + m.largura;
        } else {
          atual = { itens: [m], largura: m.largura };
          linhas.push(atual);
        }
      });
      return linhas;
    };
    return equilibrar(ajustar, () => Math.max(...medidas.map((m) => m.largura)));
  }

  // Legenda centrada, em uma ou mais linhas
  function desenharLegenda(destino, itens, topo, fonte) {
    const medidas = itens.map((item) => {
      const lugares = NLK.formatarInteiro(item.lugares);
      const larguraNome = peca.medirTexto(item.nome, 400, TAMANHO_LEGENDA, fonte);
      const larguraLugares = peca.medirTexto(lugares, 700, TAMANHO_LEGENDA, fonte);
      return {
        item,
        lugares,
        larguraNome,
        larguraLugares,
        largura: DIAMETRO + ESPACO_BOLINHA + larguraNome + ESPACO_NUMERO + larguraLugares,
      };
    });
    const linhas = repartirLegenda(medidas);
    linhas.forEach((linha, i) => {
      const total = linha.itens.reduce((soma, m) => soma + m.largura, 0) + ESPACO_ITENS * (linha.itens.length - 1);
      const y = topo + i * LINHA_LEGENDA + LINHA_LEGENDA / 2;
      let x = MARGEM + (LARGURA - total) / 2;
      linha.itens.forEach((m) => {
        destino.appendChild(peca.desenharBolinha(x + DIAMETRO / 2, y, DIAMETRO, m.item.cor));
        x += DIAMETRO + ESPACO_BOLINHA;
        destino.appendChild(
          escrever(m.item.nome, { x, y, 'dominant-baseline': 'central', 'font-family': fonte, 'font-size': TAMANHO_LEGENDA, fill: COR_TEXTO })
        );
        x += m.larguraNome + ESPACO_NUMERO;
        destino.appendChild(
          escrever(m.lugares, {
            x,
            y,
            'dominant-baseline': 'central',
            'font-family': fonte,
            'font-size': TAMANHO_LEGENDA,
            'font-weight': 700,
            fill: COR_FORTE,
          })
        );
        x += m.larguraLugares + ESPACO_ITENS;
      });
    });
    return topo + linhas.length * LINHA_LEGENDA;
  }

  // título e apoio centrados (devolve a altura final)
  function desenharCabecalho(camadas, titulo, apoio, fonte, fonteTitulo) {
    const meio = MARGEM + LARGURA / 2;
    const linhasTitulo = quebrar(titulo, (linha) => peca.medirTexto(linha, 600, TAMANHO_TITULO, fonteTitulo));
    const baseTitulo = MARGEM + TAMANHO_TITULO - 6;
    linhasTitulo.forEach((linha, i) => {
      camadas.push(
        escrever(linha, {
          x: meio,
          y: baseTitulo + i * LINHA_TITULO,
          'text-anchor': 'middle',
          'font-family': fonteTitulo,
          'font-size': TAMANHO_TITULO,
          'font-weight': 600,
          fill: COR_TITULO,
        })
      );
    });
    const linhasMeta = quebrar(apoio, (linha) => peca.medirTexto(linha, 400, TAMANHO_META, fonte));
    const centroMeta = baseTitulo + Math.max(0, linhasTitulo.length - 1) * LINHA_TITULO + 30;
    linhasMeta.forEach((linha, i) => {
      camadas.push(
        escrever(linha, {
          x: meio,
          y: centroMeta + i * LINHA_META,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-family': fonte,
          'font-size': TAMANHO_META,
          fill: COR_META,
        })
      );
    });
    return centroMeta + Math.max(0, linhasMeta.length - 1) * LINHA_META;
  }

  NLK.descarregarVotacaoAsaf = function (resumo) {
    const votacao = resumo.votacao;
    const { fonte, fonteTitulo } = peca.fontes();
    const estado = NLK.descreverEstadoAsaf(resumo);
    const cores = coresDoSelo(resumo.estado);
    const hemiciclo = peca.preparar(NLK.dadosDaVotacaoAsaf(resumo), MARGEM_TOPO);
    const camadas = [];

    // Título e proponente, centrados.
    const fimMeta = desenharCabecalho(camadas, votacao.titulo, NLK.descreverVotacaoAsaf(votacao), fonte, fonteTitulo);

    // em curso: selo e frase; o resto, carimbo
    const emCurso = resumo.estado === 'em-curso';
    const topoSelo = fimMeta + (emCurso ? 26 : 18);
    const alturaSelo = emCurso ? ALTURA_SELO : ALTURA_CARIMBO + 2 * SOBRA_CARIMBO;
    if (emCurso) {
      const rotulo = estado.rotulo.toUpperCase();
      const espacamento = ESPACAMENTO_SELO * TAMANHO_SELO;
      const larguraSelo = peca.medirTexto(rotulo, 700, TAMANHO_SELO, fonte) + espacamento * rotulo.length + 2 * MARGEM_SELO;
      const frase = estado.texto;
      const larguraFrase = peca.medirTexto(frase, 400, TAMANHO_ESTADO, fonte);
      const esquerda = MARGEM + (LARGURA - larguraSelo - (ESPACO_ESTADO + larguraFrase)) / 2;
      const centroSelo = topoSelo + ALTURA_SELO / 2;
      camadas.push(
        NLK.criarSvg('rect', { x: esquerda, y: topoSelo, width: larguraSelo, height: ALTURA_SELO, rx: ALTURA_SELO / 2, fill: cores.fundo }),
        escrever(rotulo, {
          x: esquerda + larguraSelo / 2,
          y: centroSelo,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-family': fonte,
          'font-size': TAMANHO_SELO,
          'font-weight': 700,
          'letter-spacing': espacamento,
          fill: cores.texto,
        }),
        escrever(frase, {
          x: esquerda + larguraSelo + ESPACO_ESTADO,
          y: centroSelo,
          'dominant-baseline': 'central',
          'font-family': fonte,
          'font-size': TAMANHO_ESTADO,
          fill: COR_TEXTO,
        })
      );
    } else {
      camadas.push(desenharCarimbo(estado.rotulo, cores.texto, MARGEM + LARGURA / 2, topoSelo + alturaSelo / 2));
    }

    // Hemiciclo com total ao centro, legenda por baixo
    const topoHemiciclo = topoSelo + alturaSelo + (emCurso ? 16 : 4);
    camadas.push(...peca.camadas(hemiciclo, topoHemiciclo, fonte));
    const legenda = NLK.criarSvg('g');
    const fim = desenharLegenda(legenda, NLK.legendaDosVotosAsaf(resumo), topoHemiciclo + hemiciclo.altura + 20, fonte);
    camadas.push(legenda);

    const imagem = peca.criarRaiz(camadas, fim);
    const id = votacao.id.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    return NLK.descarregarSvgComoPng(imagem.raiz, imagem.largura, imagem.altura, 'asaf-' + id + '.png');
  };

  // imagem dos deputados: hemiciclo por aliança
  NLK.descarregarDeputadosAsaf = function (resumo) {
    const { fonte, fonteTitulo } = peca.fontes();
    const hemiciclo = peca.preparar(NLK.dadosDosDeputadosAsaf(resumo), MARGEM_TOPO);
    const camadas = [];

    const fimMeta = desenharCabecalho(camadas, resumo.legislatura.titulo, 'Deputados da ASAF', fonte, fonteTitulo);
    const topoHemiciclo = fimMeta + 22;
    camadas.push(...peca.camadas(hemiciclo, topoHemiciclo, fonte));
    const legenda = NLK.criarSvg('g');
    const aliancas = resumo.aliancas.map((a) => ({ cor: a.cor, nome: a.sigla, lugares: a.lugares }));
    const fim = desenharLegenda(legenda, aliancas, topoHemiciclo + hemiciclo.altura + 20, fonte);
    camadas.push(legenda);

    const imagem = peca.criarRaiz(camadas, fim);
    const id = resumo.legislatura.id.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    return NLK.descarregarSvgComoPng(imagem.raiz, imagem.largura, imagem.altura, 'asaf-deputados-' + id + '.png');
  };
})(window.NLK);
