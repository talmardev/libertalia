'use strict';

// Árvore genealógica em SVG: um cartão por pessoa, fios dos casais e dos filhos e coroas.
// Usada na página da Família Real e, sem interação, no cartão da página inicial.
(function (NLK) {
  const LARGURA = 124;
  const ALTURA = 76;
  const PASSO_LINHA = 128; // distância vertical entre linhas de cartões
  const MARGEM = 16;
  const TOPO = 32; // espaço para as coroas por cima da primeira linha
  const RAIO = 10;

  // Coroa dourada dos monarcas (38 x 24).
  function coroaMonarca() {
    return NLK.criarSvg('g', { class: 'coroa coroa-monarca' }, [
      NLK.criarSvg('path', {
        class: 'coroa-corpo',
        d: 'M2.5 20.5 L1.2 6 L10 12.2 L19 1.4 L28 12.2 L36.8 6 L35.5 20.5 Z',
      }),
      NLK.criarSvg('rect', { class: 'coroa-corpo', x: '2.2', y: '19.8', width: '33.6', height: '4', rx: '1' }),
    ]);
  }

  // Coroa de bronze do herdeiro, com pérolas e uma cruz (40 x 28).
  function coroaHerdeiro() {
    const perolas = [
      [1.8, 9],
      [14, 6.4],
      [26, 6.4],
      [38.2, 9],
    ].map((ponto) =>
      NLK.criarSvg('circle', { class: 'coroa-perola', cx: ponto[0], cy: ponto[1], r: '1.9' })
    );
    return NLK.criarSvg(
      'g',
      { class: 'coroa coroa-herdeiro' },
      [
        NLK.criarSvg('path', {
          class: 'coroa-corpo',
          d: 'M3 22 L1.8 10.5 L9.5 15.5 L14 8.2 L20 14.5 L26 8.2 L30.5 15.5 L38.2 10.5 L37 22 Z',
        }),
        NLK.criarSvg('rect', { class: 'coroa-corpo', x: '2.8', y: '21.2', width: '34.4', height: '4.6', rx: '1.2' }),
        NLK.criarSvg('path', { class: 'coroa-cruz', d: 'M20 0.8 V8.6 M17.4 3.4 H22.6' }),
      ].concat(perolas)
    );
  }

  // Coroa de cada papel (só os monarcas e o herdeiro têm).
  NLK.criarCoroa = (papel) => (papel === 'monarca' ? coroaMonarca() : papel === 'herdeiro' ? coroaHerdeiro() : null);

  // Coroa sozinha, como ícone (ficha da pessoa).
  NLK.criarIconeCoroa = (papel) => {
    const coroa = NLK.criarCoroa(papel);
    return coroa ? NLK.criarSvg('svg', { viewBox: '0 0 40 28', 'aria-hidden': 'true', focusable: 'false' }, [coroa]) : null;
  };

  // Onde a coroa assenta, por cima do canto esquerdo do cartão.
  const POSICAO_COROA = { monarca: 'translate(10 -22)', herdeiro: 'translate(8 -26)' };

  // Posições dos nomes (linha de base) conforme o cartão tem uma ou duas linhas de nome.
  const BASE_NOME = { 1: [27], 2: [22, 38] };
  const BASE_DATAS = 56;
  const BASE_LOCAL = 70;

  function topoDa(pessoa) {
    return TOPO + pessoa.linha * PASSO_LINHA;
  }

  // Sombra suave dos cartões: um desfoque definido uma vez por árvore (o id não pode repetir-se).
  let contadorDeArvores = 0;

  function criarSombra() {
    contadorDeArvores += 1;
    const id = 'arvore-sombra-' + contadorDeArvores;
    const definicoes = NLK.criarSvg('defs', {}, [
      NLK.criarSvg('filter', { id, x: '-20%', y: '-20%', width: '140%', height: '160%' }, [
        NLK.criarSvg('feGaussianBlur', { stdDeviation: '2.4' }),
      ]),
    ]);
    return { id, definicoes };
  }

  function criarCartao(pessoa, interativa, idSombra) {
    const atributos = {
      class:
        'pessoa pessoa-' +
        (pessoa.sexo === 'f' ? 'feminino' : 'masculino') +
        ' pessoa-' +
        pessoa.papel,
      transform: 'translate(' + (pessoa.x - LARGURA / 2) + ' ' + topoDa(pessoa) + ')',
      'data-pessoa': pessoa.id,
    };
    if (interativa) {
      atributos.tabindex = '0';
      atributos.role = 'button';
      atributos['aria-pressed'] = 'false';
      atributos['aria-label'] = NLK.etiquetaDaPessoa(pessoa);
    }

    const fundo = NLK.criarSvg('rect', {
      class: 'pessoa-fundo',
      width: LARGURA,
      height: ALTURA,
      rx: RAIO,
    });

    const nomes = pessoa.nome.map((linha, i) =>
      NLK.criarSvg(
        'text',
        { class: 'pessoa-nome', x: LARGURA / 2, y: BASE_NOME[pessoa.nome.length][i] },
        [linha]
      )
    );

    const coroa = NLK.criarCoroa(pessoa.papel);
    if (coroa) coroa.setAttribute('transform', POSICAO_COROA[pessoa.papel]);
    const corpo = NLK.criarSvg('g', { class: 'pessoa-corpo' }, [
      NLK.criarSvg('rect', {
        class: 'pessoa-sombra',
        y: 3,
        width: LARGURA,
        height: ALTURA,
        rx: RAIO,
        filter: 'url(#' + idSombra + ')',
      }),
      fundo,
      ...nomes,
      NLK.criarSvg('text', { class: 'pessoa-datas', x: LARGURA / 2, y: BASE_DATAS }, [NLK.datasDoCartao(pessoa)]),
      NLK.criarSvg('text', { class: 'pessoa-local', x: LARGURA / 2, y: BASE_LOCAL }, [pessoa.local]),
      coroa,
    ]);

    return { grupo: NLK.criarSvg('g', atributos, [corpo]), fundo };
  }

  // Fios de uma união: linha grossa entre os cônjuges (com o ano do casamento) e, a partir do meio
  // dela (ou de baixo do cartão, se for só um progenitor), a barra e as descidas até aos filhos.
  function criarFios(uniao) {
    const fios = [];
    const etiquetas = [];
    const conjuges = uniao.conjuges.slice().sort((a, b) => a.x - b.x);
    const primeiro = conjuges[0];
    const meioY = topoDa(primeiro) + ALTURA / 2;
    let origemX = primeiro.x;
    let origemY = topoDa(primeiro) + ALTURA;

    if (conjuges.length === 2) {
      const esquerda = conjuges[0].x + LARGURA / 2;
      const direita = conjuges[1].x - LARGURA / 2;
      origemX = (esquerda + direita) / 2;
      origemY = meioY;
      fios.push(
        NLK.criarSvg('line', { class: 'fio fio-casal', x1: esquerda, y1: meioY, x2: direita, y2: meioY })
      );
      if (uniao.ano !== null) {
        etiquetas.push(
          NLK.criarSvg('text', { class: 'casal-rotulo', x: origemX, y: meioY - 9 }, ['m. ' + uniao.ano])
        );
      }
    }

    if (uniao.filhos.length > 0) {
      const topoFilhos = topoDa(uniao.filhos[0]);
      const barraY = topoDa(primeiro) + ALTURA + (PASSO_LINHA - ALTURA) / 2;
      const centros = uniao.filhos.map((filho) => filho.x);
      const minimo = Math.min(origemX, ...centros);
      const maximo = Math.max(origemX, ...centros);
      let d = '';
      if (minimo === maximo) {
        d = 'M' + origemX + ' ' + origemY + ' V' + topoFilhos;
      } else {
        d = 'M' + origemX + ' ' + origemY + ' V' + barraY + ' M' + minimo + ' ' + barraY + ' H' + maximo;
        centros.forEach((x) => {
          d += ' M' + x + ' ' + barraY + ' V' + topoFilhos;
        });
      }
      fios.push(NLK.criarSvg('path', { class: 'fio fio-filhos', d }));
    }

    return { fios, etiquetas };
  }

  // Desenha a árvore dentro de "contentor". Opções: interativa (por omissão sim). Sem interação o
  // desenho fica escondido dos leitores de ecrã (é só uma imagem).
  NLK.criarArvore = function (contentor, familia, opcoes) {
    const interativa = !opcoes || opcoes.interativa !== false;

    const esquerda = Math.min(...familia.pessoas.map((p) => p.x)) - LARGURA / 2 - MARGEM;
    const direita = Math.max(...familia.pessoas.map((p) => p.x)) + LARGURA / 2 + MARGEM;
    const linhas = Math.max(...familia.pessoas.map((p) => p.linha));
    const altura = TOPO + linhas * PASSO_LINHA + ALTURA + MARGEM;

    const camadaFios = NLK.criarSvg('g', { class: 'arvore-fios' });
    const camadaRotulos = NLK.criarSvg('g', { class: 'arvore-rotulos' });
    familia.unioes.forEach((uniao) => {
      const desenho = criarFios(uniao);
      desenho.fios.forEach((fio) => camadaFios.appendChild(fio));
      desenho.etiquetas.forEach((etiqueta) => camadaRotulos.appendChild(etiqueta));
    });

    const sombra = criarSombra();
    const cartoes = {};
    const fundos = {};
    const camadaPessoas = NLK.criarSvg('g', { class: 'arvore-pessoas' });
    familia.pessoas.forEach((pessoa) => {
      const cartao = criarCartao(pessoa, interativa, sombra.id);
      cartoes[pessoa.id] = cartao.grupo;
      fundos[pessoa.id] = cartao.fundo;
      camadaPessoas.appendChild(cartao.grupo);
    });

    const svg = NLK.criarSvg(
      'svg',
      {
        class: 'arvore-svg' + (interativa ? ' arvore-interativa' : ''),
        viewBox: esquerda + ' 0 ' + (direita - esquerda) + ' ' + altura,
        role: interativa ? 'group' : null,
        'aria-label': interativa ? 'Árvore genealógica da Família Real' : null,
        'aria-hidden': interativa ? null : 'true',
        focusable: 'false',
      },
      [sombra.definicoes, camadaFios, camadaRotulos, camadaPessoas]
    );
    contentor.appendChild(svg);

    return { svg, cartoes, fundos };
  };
})(window.NLK);
