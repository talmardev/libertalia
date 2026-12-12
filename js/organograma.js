'use strict';

// Organograma do Estado em SVG, com interação opcional
(function (NLK) {
  const RAIO = 10;
  const RAIO_ZONA = 16; // cantos do fundo de cada braço
  const LINHA_TITULO = 18;
  const LINHA_SUB = 15;
  const LINHA_ITEM = 17;
  const FOLGA_SUB = 3;
  const FOLGA_ITENS = 8;
  const MARGEM_ITENS = 14;
  const CURVA = 7; // raio dos cantos dos fios
  const SETA = 10; // comprimento da ponta
  const LARGURA_SETA = 8;
  const LETRA_ROTULO = 6.2; // largura média de uma letra
  const LETRA_LEGENDA = 6.3;
  const ALTURA_DA_LEGENDA = 64; // faixa de baixo, só da legenda
  const TRACEJADO_DOCUMENTO = '5 4';

  function medirConteudo(caixa) {
    const linhasTitulo = caixa.titulo.length;
    const linhasSub = (caixa.sub || []).length;
    const colunas = caixa.colunas || 1;
    const linhasItens = caixa.itens ? Math.ceil(caixa.itens.length / colunas) : 0;
    const altura =
      linhasTitulo * LINHA_TITULO +
      (linhasSub ? FOLGA_SUB + linhasSub * LINHA_SUB : 0) +
      (linhasItens ? FOLGA_ITENS + linhasItens * LINHA_ITEM : 0);
    return { linhasTitulo, linhasSub, linhasItens, colunas, altura };
  }

  function texto(classe, x, y, conteudo) {
    return NLK.criarSvg('text', { class: classe, x, y }, [conteudo]);
  }

  // uma coluna ao centro, duas à esquerda
  function criarItens(caixa, medida, base) {
    const nos = [];
    const destaques = caixa.destaques || [];
    caixa.itens.forEach((item, i) => {
      const coluna = Math.floor(i / medida.linhasItens);
      const linha = i % medida.linhasItens;
      const y = base + linha * LINHA_ITEM + 12;
      const destaque = destaques.includes(item);
      const classe = 'caixa-item' + (destaque ? ' caixa-item-destaque' : '');
      if (medida.colunas === 1) {
        nos.push(texto(classe, caixa.l / 2, y, item));
        return;
      }
      const larguraColuna = (caixa.l - 2 * MARGEM_ITENS) / medida.colunas;
      const x = MARGEM_ITENS + coluna * larguraColuna;
      nos.push(NLK.criarSvg('circle', { class: 'caixa-marca' + (destaque ? ' caixa-marca-destaque' : ''), cx: x + 3, cy: y - 4, r: 3 }));
      nos.push(texto(classe + ' caixa-item-esquerda', x + 12, y, item));
    });
    return nos;
  }

  function criarCaixa(caixa, interativo) {
    const medida = medirConteudo(caixa);
    const topo = Math.max(8, (caixa.a - medida.altura) / 2);
    const fundo = NLK.criarSvg('rect', {
      class: 'caixa-fundo',
      width: caixa.l,
      height: caixa.a,
      rx: RAIO,
      'stroke-dasharray': caixa.documento ? TRACEJADO_DOCUMENTO : null,
    });
    const nos = [fundo];

    caixa.titulo.forEach((linha, i) => {
      nos.push(texto('caixa-titulo', caixa.l / 2, topo + i * LINHA_TITULO + 14, linha));
    });
    const baseSub = topo + medida.linhasTitulo * LINHA_TITULO + FOLGA_SUB;
    (caixa.sub || []).forEach((linha, i) => {
      nos.push(texto('caixa-sub', caixa.l / 2, baseSub + i * LINHA_SUB + 11.5, linha));
    });
    if (caixa.itens) {
      const baseItens = baseSub + (medida.linhasSub ? medida.linhasSub * LINHA_SUB : -FOLGA_SUB) + FOLGA_ITENS;
      nos.push(...criarItens(caixa, medida, baseItens));
    }
    if (caixa.coroa && NLK.criarCoroa) {
      const coroa = NLK.criarCoroa('monarca');
      coroa.setAttribute('transform', 'translate(' + (caixa.l / 2 - 19) + ' -22)');
      nos.push(coroa);
    }

    const atributos = {
      class: 'caixa caixa-' + caixa.grupo + (caixa.documento ? ' caixa-documento' : ''),
      transform: 'translate(' + caixa.x + ' ' + caixa.y + ')',
      'data-caixa': caixa.id,
    };
    if (interativo) {
      atributos.tabindex = '0';
      atributos.role = 'button';
      atributos['aria-pressed'] = 'false';
      atributos['aria-label'] = caixa.nome;
    }
    const grupo = NLK.criarSvg('g', atributos, [NLK.criarSvg('g', { class: 'caixa-corpo' }, nos)]);
    return { grupo, fundo };
  }

  // Cantos redondos (fundos dos braços e fios)

  // onde a curva do canto começa e acaba
  function cantoRedondo(anterior, atual, seguinte, raioMaximo) {
    const antes = Math.hypot(atual[0] - anterior[0], atual[1] - anterior[1]);
    const depois = Math.hypot(seguinte[0] - atual[0], seguinte[1] - atual[1]);
    const raio = Math.min(raioMaximo, antes / 2, depois / 2);
    return {
      entrada: [atual[0] - ((atual[0] - anterior[0]) / antes) * raio, atual[1] - ((atual[1] - anterior[1]) / antes) * raio],
      saida: [atual[0] + ((seguinte[0] - atual[0]) / depois) * raio, atual[1] + ((seguinte[1] - atual[1]) / depois) * raio],
    };
  }

  // reta até ao canto e curva por cima
  function curvaDoCanto(atual, canto) {
    return ' L' + canto.entrada[0] + ' ' + canto.entrada[1] + ' Q' + atual[0] + ' ' + atual[1] + ' ' + canto.saida[0] + ' ' + canto.saida[1];
  }

  // polígono fechado de cantos redondos
  function caminhoFechado(pontos) {
    const total = pontos.length;
    const cantos = pontos.map((atual, i) => cantoRedondo(pontos[(i + total - 1) % total], atual, pontos[(i + 1) % total], RAIO_ZONA));
    let d = 'M' + cantos[0].saida[0] + ' ' + cantos[0].saida[1];
    for (let i = 1; i <= total; i += 1) d += curvaDoCanto(pontos[i % total], cantos[i % total]);
    return d + ' Z';
  }

  // título no canto de cima, à esquerda
  function criarZona(zona, grupos) {
    const inicio = zona.pontos[0];
    const ponto = zona.tituloEm || [inicio[0] + 12, inicio[1] + 20];
    return NLK.criarSvg('g', { class: 'zona zona-' + zona.grupo }, [
      NLK.criarSvg('path', { class: 'zona-fundo', d: caminhoFechado(zona.pontos) }),
      NLK.criarSvg('text', { class: 'zona-titulo', x: ponto[0], y: ponto[1] }, [grupos[zona.grupo].nome.toUpperCase()]),
    ]);
  }

  // Pontos de ligação

  function pontoDe(especificacao, caixas) {
    if (typeof especificacao[0] === 'number') return { x: especificacao[0], y: especificacao[1], lado: null };
    const caixa = caixas[especificacao[0]];
    const lado = especificacao[1];
    const d = especificacao[2] || 0;
    if (lado === 'cima') return { x: caixa.x + caixa.l / 2 + d, y: caixa.y, lado };
    if (lado === 'baixo') return { x: caixa.x + caixa.l / 2 + d, y: caixa.y + caixa.a, lado };
    if (lado === 'esquerda') return { x: caixa.x, y: caixa.y + caixa.a / 2 + d, lado };
    return { x: caixa.x + caixa.l, y: caixa.y + caixa.a / 2 + d, lado };
  }

  // fio ortogonal, com meio opcional
  function pontosDoFio(ligacao, caixas) {
    const a = pontoDe(ligacao.de, caixas);
    const b = pontoDe(ligacao.para, caixas);
    const inicio = [a.x, a.y];
    const fim = [b.x, b.y];
    if (ligacao.via) return [inicio].concat(ligacao.via, [fim]);
    const verticalA = a.lado !== 'esquerda' && a.lado !== 'direita';
    const verticalB = b.lado === 'cima' || b.lado === 'baixo';
    if (verticalA && verticalB) {
      if (a.x === b.x) return [inicio, fim];
      const meio = ligacao.meio !== undefined ? ligacao.meio : (a.y + b.y) / 2;
      return [inicio, [a.x, meio], [b.x, meio], fim];
    }
    if (!verticalA && !verticalB) {
      if (a.y === b.y) return [inicio, fim];
      const meio = ligacao.meio !== undefined ? ligacao.meio : (a.x + b.x) / 2;
      return [inicio, [meio, a.y], [meio, b.y], fim];
    }
    return verticalA ? [inicio, [a.x, b.y], fim] : [inicio, [b.x, a.y], fim];
  }

  function semRepetidos(pontos) {
    return pontos.filter((p, i) => i === 0 || p[0] !== pontos[i - 1][0] || p[1] !== pontos[i - 1][1]);
  }

  // linha com cantos redondos
  function caminhoDe(pontos) {
    let d = 'M' + pontos[0][0] + ' ' + pontos[0][1];
    for (let i = 1; i < pontos.length - 1; i += 1) {
      d += curvaDoCanto(pontos[i], cantoRedondo(pontos[i - 1], pontos[i], pontos[i + 1], CURVA));
    }
    const ultimo = pontos[pontos.length - 1];
    return d + ' L' + ultimo[0] + ' ' + ultimo[1];
  }

  // triângulo da ponta, a apontar para o fim
  function desenharSeta(penultimo, fim) {
    const comprimento = Math.hypot(fim[0] - penultimo[0], fim[1] - penultimo[1]);
    const ux = (fim[0] - penultimo[0]) / comprimento;
    const uy = (fim[1] - penultimo[1]) / comprimento;
    const bx = fim[0] - ux * SETA;
    const by = fim[1] - uy * SETA;
    const px = -uy * (LARGURA_SETA / 2);
    const py = ux * (LARGURA_SETA / 2);
    return {
      base: [bx, by],
      d: 'M' + fim[0] + ' ' + fim[1] + ' L' + (bx + px) + ' ' + (by + py) + ' L' + (bx - px) + ' ' + (by - py) + ' Z',
    };
  }

  // rótulo ao meio do segmento maior
  function pontoDoRotulo(pontos) {
    let melhor = 0;
    let comprimento = -1;
    for (let i = 0; i < pontos.length - 1; i += 1) {
      const c = Math.hypot(pontos[i + 1][0] - pontos[i][0], pontos[i + 1][1] - pontos[i][1]);
      if (c > comprimento) {
        comprimento = c;
        melhor = i;
      }
    }
    return [(pontos[melhor][0] + pontos[melhor + 1][0]) / 2, (pontos[melhor][1] + pontos[melhor + 1][1]) / 2];
  }

  function criarRotulo(conteudo, tipo, ponto) {
    const largura = Math.round(conteudo.length * LETRA_ROTULO + 16);
    return NLK.criarSvg('g', { class: 'rotulo rotulo-' + tipo, transform: 'translate(' + ponto[0] + ' ' + ponto[1] + ')' }, [
      NLK.criarSvg('rect', { class: 'rotulo-fundo', x: -largura / 2, y: -10, width: largura, height: 20, rx: 10 }),
      NLK.criarSvg('text', { class: 'rotulo-texto', x: 0, y: 4 }, [conteudo]),
    ]);
  }

  function criarLigacao(ligacao, caixas, tipos) {
    const tipo = tipos[ligacao.tipo] || {};
    const semSeta = ligacao.semSeta !== undefined ? ligacao.semSeta : tipo.semSeta;
    let pontos = semRepetidos(pontosDoFio(ligacao, caixas));
    const nos = [];
    if (!semSeta) {
      const seta = desenharSeta(pontos[pontos.length - 2], pontos[pontos.length - 1]);
      pontos = pontos.slice(0, -1).concat([seta.base]);
      nos.push(NLK.criarSvg('path', { class: 'ligacao-seta', d: seta.d }));
    }
    nos.unshift(
      NLK.criarSvg('path', {
        class: 'ligacao-fio',
        d: caminhoDe(pontos),
        'stroke-dasharray': tipo.tracejado || null,
      })
    );
    const grupo = NLK.criarSvg(
      'g',
      { class: 'ligacao ligacao-' + ligacao.tipo, 'data-de': ligacao.de[0], 'data-para': ligacao.para[0] },
      nos
    );
    let rotulo = null;
    if (ligacao.rotulo) {
      rotulo = criarRotulo(ligacao.rotulo, ligacao.tipo, ligacao.rotuloEm || pontoDoRotulo(pontos));
      rotulo.setAttribute('data-de', ligacao.de[0]);
      rotulo.setAttribute('data-para', ligacao.para[0]);
    }
    return { grupo, rotulo, de: ligacao.de[0], para: ligacao.para[0] };
  }

  // Legenda: cores das caixas e tipos de seta

  function larguraDoTexto(conteudo) {
    return Math.round(conteudo.length * LETRA_LEGENDA);
  }

  // linha de amostras centrada no desenho
  function criarFilaDaLegenda(largura, y, itens) {
    const total = itens.reduce((soma, item) => soma + item.largura, 0) + (itens.length - 1) * 28;
    let x = (largura - total) / 2;
    const nos = [];
    itens.forEach((item) => {
      nos.push(item.desenhar(x, y));
      x += item.largura + 28;
    });
    return nos;
  }

  function criarLegenda(dados) {
    const grupos = Object.keys(dados.grupos).map((chave) => {
      const nome = dados.grupos[chave].nome;
      return {
        largura: 22 + larguraDoTexto(nome),
        desenhar: (x, y) =>
          NLK.criarSvg('g', { class: 'legenda-item' }, [
            NLK.criarSvg('rect', { class: 'amostra amostra-' + chave, x, y: y - 6, width: 16, height: 12, rx: 3 }),
            NLK.criarSvg('text', { class: 'legenda-texto', x: x + 22, y: y + 4 }, [nome]),
          ]),
      };
    });
    const tipos = Object.keys(dados.tipos)
      .filter((chave) => !dados.tipos[chave].semLegenda)
      .map((chave) => {
        const tipo = dados.tipos[chave];
        return {
          largura: 46 + larguraDoTexto(tipo.nome),
          desenhar: (x, y) => {
            const seta = desenharSeta([x, y], [x + 34, y]);
            const fim = tipo.semSeta ? x + 34 : seta.base[0];
            const nos = [
              NLK.criarSvg('path', {
                class: 'ligacao-fio',
                d: 'M' + x + ' ' + y + ' L' + fim + ' ' + y,
                'stroke-dasharray': tipo.tracejado || null,
              }),
            ];
            if (!tipo.semSeta) nos.push(NLK.criarSvg('path', { class: 'ligacao-seta', d: seta.d }));
            nos.push(NLK.criarSvg('text', { class: 'legenda-texto', x: x + 44, y: y + 4 }, [tipo.nome]));
            return NLK.criarSvg('g', { class: 'legenda-item legenda-seta ligacao-' + chave }, nos);
          },
        };
      });
    const y = dados.altura - 50;
    return NLK.criarSvg('g', { class: 'org-legenda' }, criarFilaDaLegenda(dados.largura, y, grupos).concat(criarFilaDaLegenda(dados.largura, y + 26, tipos)));
  }

  // Desenha o organograma
  NLK.criarOrganograma = function (contentor, dados, opcoes) { // é preciso se odiar muito para fazer um ornograma por javascript
    const { interativo = true } = opcoes || {}; // dito isto é hora de dormir, assinado, eu 21/10/26 às 22:51

    const porId = {};
    dados.caixas.forEach((caixa) => {
      porId[caixa.id] = caixa;
    });

    const camadaZonas = NLK.criarSvg( 
      'g',
      { class: 'org-zonas' },
      (dados.zonas || []).map((zona) => criarZona(zona, dados.grupos))
    );

    const camadaLigacoes = NLK.criarSvg('g', { class: 'org-ligacoes' });
    const camadaRotulos = NLK.criarSvg('g', { class: 'org-rotulos' });
    const ligacoes = dados.ligacoes.map((ligacao) => {
      const desenho = criarLigacao(ligacao, porId, dados.tipos);
      camadaLigacoes.appendChild(desenho.grupo);
      if (desenho.rotulo) camadaRotulos.appendChild(desenho.rotulo);
      return desenho;
    });

    const camadaCaixas = NLK.criarSvg('g', { class: 'org-caixas' });
    const grupos = {};
    const fundos = {};
    dados.caixas.forEach((caixa) => {
      const desenho = criarCaixa(caixa, interativo);
      grupos[caixa.id] = desenho.grupo;
      fundos[caixa.id] = desenho.fundo;
      camadaCaixas.appendChild(desenho.grupo);
    });

    // sem legenda o desenho acaba mais cedo
    const semLegenda = Boolean(opcoes && opcoes.semLegenda);
    const svg = NLK.criarSvg(
      'svg',
      {
        class: 'org-svg' + (interativo ? ' org-interativo' : ''),
        viewBox: '0 0 ' + dados.largura + ' ' + (semLegenda ? dados.altura - ALTURA_DA_LEGENDA : dados.altura),
        role: interativo ? 'group' : null,
        'aria-label': interativo ? 'Organograma do Estado de New Libertalia Kingdom' : null,
        'aria-hidden': interativo ? null : 'true',
        focusable: 'false',
      },
      [camadaZonas, camadaLigacoes, camadaCaixas, camadaRotulos].concat(semLegenda ? [] : [criarLegenda(dados)])
    );
    contentor.appendChild(svg);

    return { svg, caixas: grupos, fundos, ligacoes };
  };

  const ORDEM_DA_LISTA = ['povo', 'legislativo', 'executivo', 'coroa', 'judiciario', 'estados'];

  // Lista simples por braço, para o telemóvel
  NLK.criarListaOrganograma = function (contentor, dados) {
    ORDEM_DA_LISTA.forEach((chave) => {
      const caixas = dados.caixas.filter((caixa) => caixa.grupo === chave);
      if (caixas.length === 0) return;
      const itens = caixas.map((caixa) => {
        const filhos = [NLK.criar('p', {}, [caixa.resumo])];
        if (caixa.artigos.length > 0) {
          const ligacoes = [];
          caixa.artigos.forEach((numero, i) => {
            if (i > 0) ligacoes.push(', ');
            ligacoes.push(NLK.criar('a', { href: '#artigo-' + numero }, [String(numero)]));
          });
          filhos.push(NLK.criar('p', { class: 'org-lista-artigos' }, ['Artigos: '].concat(ligacoes)));
        }
        if (caixa.pontos.length > 0) {
          filhos.push(NLK.criar('ul', {}, caixa.pontos.map((ponto) => NLK.criar('li', {}, [ponto]))));
        }
        if (caixa.pagina) filhos.push(NLK.criar('p', {}, [NLK.criar('a', { href: caixa.pagina.href }, [caixa.pagina.texto])]));
        const sub = (caixa.sub || []).join(' ');
        const titulo = NLK.criar('summary', {}, [caixa.nome]);
        if (sub) titulo.appendChild(NLK.criar('span', { class: 'org-lista-sub' }, [sub]));
        return NLK.criar('details', { class: 'org-lista-item' }, [titulo].concat(filhos));
      });
      contentor.appendChild(
        NLK.criar('section', { class: 'org-lista-grupo' }, [NLK.criar('h3', {}, [dados.grupos[chave].nome])].concat(itens))
      );
    });
  };
})(window.NLK);
