'use strict';

// Imagens PNG da ASAF. Votação: título, proponente, selo do resultado, hemiciclo pintado pelo voto
// de cada partido e legenda com os números. Deputados: hemiciclo pintado por aliança e legenda das
// alianças. São desenhadas de novo numa largura fixa, por isso não dependem do ecrã nem de
// destaques. Usam as peças de js/exportar-hemiciclo.js.
(function (NLK) {
  const peca = NLK.imagemHemiciclo;
  const { LARGURA, MARGEM, TAMANHO_TITULO, COR_TITULO, COR_FORTE, COR_TEXTO } = peca;
  const MARGEM_TOPO = 12; // sem linha da maioria não é preciso espaço por cima dos lugares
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
  const TAMANHO_LEGENDA = 22;
  const LINHA_LEGENDA = 34;
  const DIAMETRO = 16; // bolinha da cor do voto
  const ESPACO_BOLINHA = 9;
  const ESPACO_NUMERO = 10;
  const ESPACO_ITENS = 44;

  const escrever = (conteudo, atributos) => NLK.criarSvg('text', atributos, [conteudo]);

  // Parte o texto em linhas de, no máximo, LARGURA e iguala-as: usa a menor largura que dá o mesmo
  // número de linhas. "medir" devolve a largura de uma linha.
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
    const linhas = ajustar(LARGURA);
    if (linhas.length < 2) return linhas;
    let baixo = Math.max.apply(null, palavras.map(medir));
    let alto = LARGURA;
    while (alto - baixo > 1) {
      const meio = Math.floor((baixo + alto) / 2);
      if (ajustar(meio).length === linhas.length) alto = meio;
      else baixo = meio;
    }
    return ajustar(alto);
  }

  // As cores do selo são as que o CSS da página lhe dá (css/asaf.css).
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

  // Reparte os itens da legenda por linhas de, no máximo, LARGURA e iguala-as, como o título.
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
    const linhas = ajustar(LARGURA);
    if (linhas.length < 2) return linhas;
    let baixo = Math.max.apply(null, medidas.map((m) => m.largura));
    let alto = LARGURA;
    while (alto - baixo > 1) {
      const meio = Math.floor((baixo + alto) / 2);
      if (ajustar(meio).length === linhas.length) alto = meio;
      else baixo = meio;
    }
    return ajustar(alto);
  }

  // Legenda centrada: bolinha, nome e deputados de cada item, numa só linha ou, se não couber,
  // em várias. Devolve o fim da última linha.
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
        destino.appendChild(
          NLK.criarSvg('circle', {
            cx: x + DIAMETRO / 2,
            cy: y,
            r: DIAMETRO / 2,
            fill: m.item.cor,
            stroke: 'rgba(16, 27, 61, 0.25)',
            'stroke-width': 1,
          })
        );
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

  // Título e linha de apoio, centrados, a partir do topo da imagem. Acrescenta-os a "camadas" e
  // devolve a altura do centro da última linha de apoio.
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
    const fonte = window.getComputedStyle(document.body).fontFamily;
    const fonteTitulo = window.getComputedStyle(document.querySelector('.cartao-titulo')).fontFamily;
    const estado = NLK.descreverEstadoAsaf(resumo);
    const cores = coresDoSelo(resumo.estado);
    const hemiciclo = peca.preparar(NLK.dadosDaVotacaoAsaf(resumo), MARGEM_TOPO);
    const camadas = [];

    // Título e proponente, centrados.
    const fimMeta = desenharCabecalho(camadas, votacao.titulo, NLK.descreverVotacaoAsaf(votacao), fonte, fonteTitulo);

    // Selo do resultado e, numa votação em curso, a frase sobre o que falta votar.
    const rotulo = estado.rotulo.toUpperCase();
    const espacamento = ESPACAMENTO_SELO * TAMANHO_SELO;
    const larguraSelo = peca.medirTexto(rotulo, 700, TAMANHO_SELO, fonte) + espacamento * rotulo.length + 2 * MARGEM_SELO;
    const frase = resumo.estado === 'em-curso' ? estado.texto : '';
    const larguraFrase = frase ? peca.medirTexto(frase, 400, TAMANHO_ESTADO, fonte) : 0;
    const esquerda = MARGEM + (LARGURA - larguraSelo - (frase ? ESPACO_ESTADO + larguraFrase : 0)) / 2;
    const topoSelo = fimMeta + 26;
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
      })
    );
    if (frase) {
      camadas.push(
        escrever(frase, {
          x: esquerda + larguraSelo + ESPACO_ESTADO,
          y: centroSelo,
          'dominant-baseline': 'central',
          'font-family': fonte,
          'font-size': TAMANHO_ESTADO,
          fill: COR_TEXTO,
        })
      );
    }

    // Hemiciclo com o total ao centro e, por baixo, a legenda dos votos.
    const topoHemiciclo = topoSelo + ALTURA_SELO + 16;
    peca.camadas(hemiciclo, topoHemiciclo, fonte).forEach((camada) => camadas.push(camada));
    const legenda = NLK.criarSvg('g');
    const fim = desenharLegenda(legenda, NLK.legendaDosVotosAsaf(resumo), topoHemiciclo + hemiciclo.altura + 20, fonte);
    camadas.push(legenda);

    const imagem = peca.criarRaiz(camadas, fim);
    const id = votacao.id.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    return NLK.descarregarSvgComoPng(imagem.raiz, imagem.largura, imagem.altura, 'asaf-' + id + '.png');
  };

  // Imagem dos deputados de uma legislatura: hemiciclo pintado por aliança, com o total ao centro,
  // e uma legenda com os lugares de cada aliança.
  NLK.descarregarDeputadosAsaf = function (resumo) {
    const fonte = window.getComputedStyle(document.body).fontFamily;
    const fonteTitulo = window.getComputedStyle(document.querySelector('.cartao-titulo')).fontFamily;
    const hemiciclo = peca.preparar(NLK.dadosDosDeputadosAsaf(resumo), MARGEM_TOPO);
    const camadas = [];

    const fimMeta = desenharCabecalho(camadas, resumo.legislatura.titulo, 'Deputados da ASAF', fonte, fonteTitulo);
    const topoHemiciclo = fimMeta + 22;
    peca.camadas(hemiciclo, topoHemiciclo, fonte).forEach((camada) => camadas.push(camada));
    const legenda = NLK.criarSvg('g');
    const aliancas = resumo.aliancas.map((a) => ({ cor: a.cor, nome: a.sigla, lugares: a.lugares }));
    const fim = desenharLegenda(legenda, aliancas, topoHemiciclo + hemiciclo.altura + 20, fonte);
    camadas.push(legenda);

    const imagem = peca.criarRaiz(camadas, fim);
    const id = resumo.legislatura.id.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    return NLK.descarregarSvgComoPng(imagem.raiz, imagem.largura, imagem.altura, 'asaf-deputados-' + id + '.png');
  };
})(window.NLK);
