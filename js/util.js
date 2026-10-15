'use strict';

window.NLK = window.NLK || {};

(function (NLK) {
  const NS_SVG = 'http://www.w3.org/2000/svg';

  // Aplica atributos e filhos a um elemento. A chave "estilo" aceita um objeto.
  function preencher(elemento, atributos, filhos) {
    Object.keys(atributos || {}).forEach((chave) => {
      const valor = atributos[chave];
      if (valor === null || valor === undefined) return;
      if (chave === 'estilo') Object.assign(elemento.style, valor);
      else elemento.setAttribute(chave, valor);
    });
    (filhos || []).forEach((filho) => {
      if (filho === null || filho === undefined) return;
      elemento.appendChild(typeof filho === 'string' ? document.createTextNode(filho) : filho);
    });
    return elemento;
  }

  NLK.criar = (etiqueta, atributos, filhos) =>
    preencher(document.createElement(etiqueta), atributos, filhos);

  NLK.criarSvg = (etiqueta, atributos, filhos) =>
    preencher(document.createElementNS(NS_SVG, etiqueta), atributos, filhos);

  const formatoInteiro = new Intl.NumberFormat('pt-PT');
  const formatoDecimal = new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  NLK.formatarInteiro = (n) => formatoInteiro.format(n);
  NLK.formatarDecimal = (n) => formatoDecimal.format(n);

  // Menor ano que o site assume, e o que fica quando a data não se pode determinar.
  NLK.ANO_MINIMO = 2026;

  // Ano do relógio de quem abre o site, nunca abaixo de ANO_MINIMO. Serve para o ano da mensagem de
  // Sua Majestade e para as idades dos vivos na árvore da Família Real.
  NLK.anoAtual = () => {
    try {
      const ano = new Date().getFullYear();
      return Number.isFinite(ano) ? Math.max(NLK.ANO_MINIMO, ano) : NLK.ANO_MINIMO;
    } catch (erro) {
      return NLK.ANO_MINIMO;
    }
  };
})(window.NLK);
