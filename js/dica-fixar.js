'use strict';

// Dica ao passar o rato: o clique fixa
(function (NLK) {
  const ATRASO = 300; // parado numa linha antes de aparecer
  const ATRASO_NA_LISTA = 2000; // a passar pela lista, aparece na mesma
  const SAIDA = 150; // folga entre dois itens
  const FOLGA = 14;
  const PALAVRAS = { p: 'este partido', n: 'esta nação', a: 'esta aliança' };

  // uma só dica para as listas
  NLK.criarDicaFixar = function () {
    const palavra = NLK.criar('strong');
    const seta = NLK.criar('span', { class: 'dica-seta' });
    const caixa = NLK.criar('div', { class: 'dica-fixar', 'aria-hidden': 'true' }, [
      NLK.criar('span', { class: 'dica-texto' }, ['Clique para fixar ', palavra]),
      seta,
    ]);
    document.body.appendChild(caixa);

    let temporizador = null;
    let itemAtual = null;
    let naLista = 0; // quando o rato entrou na lista
    const aprendidos = {}; // tipos que o utilizador já fixou

    const aVer = () => caixa.classList.contains('visivel');

    // onde começa o texto da célula
    function inicioDoTexto(celula) {
      const intervalo = document.createRange();
      intervalo.selectNodeContents(celula);
      const r = intervalo.getBoundingClientRect();
      return r.width > 0 ? r.left : celula.getBoundingClientRect().right;
    }

    function mostrar(item, chave) {
      if (!item.isConnected) return;
      palavra.textContent = PALAVRAS[chave.charAt(0)] || 'esta seleção';
      const linha = item.getBoundingClientRect();
      const rotulo = (item.querySelector('.nacao-botao, .partido-nome') || item).getBoundingClientRect();
      const largura = caixa.offsetWidth;
      const altura = caixa.offsetHeight;
      // ao lado do nome, sem tapar números
      const aoLado =
        item.tagName === 'TR' && item.children.length > 1 && inicioDoTexto(item.children[1]) - rotulo.right >= largura + 2 * FOLGA;
      const abaixo = linha.bottom + 8;
      const emCima = !aoLado && abaixo + altura > window.innerHeight - 8;
      let esquerda;
      let topo;
      if (aoLado) {
        esquerda = rotulo.right + FOLGA;
        topo = linha.top + (linha.height - altura) / 2;
        seta.style.left = '';
      } else {
        const centro = rotulo.left + rotulo.width / 2;
        esquerda = Math.min(Math.max(centro - largura / 2, 8), window.innerWidth - largura - 8);
        topo = emCima ? linha.top - altura - 8 : abaixo;
        seta.style.left = centro - esquerda - 5 + 'px';
      }
      // já à vista: desliza para a linha nova
      caixa.classList.toggle('desliza', aVer());
      caixa.classList.toggle('dica-lado', aoLado);
      caixa.classList.toggle('dica-baixo', !aoLado && !emCima);
      caixa.classList.toggle('dica-cima', emCima);
      caixa.style.left = esquerda + 'px';
      caixa.style.top = topo + 'px';
      caixa.classList.add('visivel');
    }

    function esconder() {
      clearTimeout(temporizador);
      temporizador = null;
      itemAtual = null;
      caixa.classList.remove('visivel');
    }

    window.addEventListener('scroll', esconder, { passive: true });
    window.addEventListener('resize', esconder);

    return {
      // item da lista sob o rato, ou null
      apontar(item, chave) {
        if (!naLista) naLista = Date.now();
        if (item === itemAtual) return;
        clearTimeout(temporizador);
        temporizador = null;
        itemAtual = item;
        if (!item) {
          // o rato passa por entre dois itens
          if (aVer()) temporizador = setTimeout(esconder, SAIDA);
          return;
        }
        if (aprendidos[chave.charAt(0)]) {
          esconder();
          return;
        }
        // sem espera: à vista ou 2 s
        if (aVer() || Date.now() - naLista >= ATRASO_NA_LISTA) mostrar(item, chave);
        else temporizador = setTimeout(() => mostrar(item, chave), ATRASO);
      },
      // o rato saiu da lista
      sair() {
        naLista = 0;
        esconder();
      },
      esconder,
      // aprende-se por tipo de seleção
      aprender(chave) {
        aprendidos[chave.charAt(0)] = true;
        esconder();
      },
    };
  };
})(window.NLK);
