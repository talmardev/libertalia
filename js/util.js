'use strict';

window.NLK = window.NLK || {};

(function (NLK) {
  const NS_SVG = 'http://www.w3.org/2000/svg';

  // aplica atributos e filhos (estilo aceita objeto)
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

  // cor estável (hexadecimal) a partir de um texto
  NLK.corAutomatica = (texto) => {
    let soma = 0;
    for (let i = 0; i < texto.length; i += 1) soma = (soma * 31 + texto.charCodeAt(i)) >>> 0;
    const matiz = (soma % 360) / 30;
    const luz = 0.46;
    const forca = 0.62 * Math.min(luz, 1 - luz);
    const canal = (n) => {
      const k = (n + matiz) % 12;
      const valor = luz - forca * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(valor * 255).toString(16).padStart(2, '0');
    };
    return '#' + canal(0) + canal(8) + canal(4);
  };

  // ano mínimo, também usado sem data válida
  NLK.ANO_MINIMO = 2026;

  // Ano do relógio, nunca abaixo do mínimo
  NLK.anoAtual = () => {
    try {
      const ano = new Date().getFullYear();
      return Number.isFinite(ano) ? Math.max(NLK.ANO_MINIMO, ano) : NLK.ANO_MINIMO;
    } catch (erro) {
      return NLK.ANO_MINIMO;
    }
  };
})(window.NLK);
