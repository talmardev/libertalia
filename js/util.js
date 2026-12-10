'use strict';

window.NLK = window.NLK || {};

// Criar elementos e funções comuns às páginas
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

  // ícone de traço, na cor do texto
  NLK.criarIcone = (desenho, espessura = '2.2', juncao = null) =>
    NLK.criarSvg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [
      NLK.criarSvg('path', {
        d: desenho,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': espessura,
        'stroke-linecap': 'round',
        'stroke-linejoin': juncao,
      }),
    ]);

  // cruz de fechar
  NLK.criarIconeFechar = () => NLK.criarIcone('M6 6l12 12M18 6L6 18');

  // bolinha com a cor dada
  NLK.criarBolinha = (cor) => NLK.criar('span', { class: 'bolinha', estilo: { backgroundColor: cor } });

  // botões redondos de escolha única
  NLK.criarChips = (contentor, nome, itens, aoMudar) => {
    contentor.textContent = '';
    return itens.map((item, indice) => {
      const entrada = NLK.criar('input', { type: 'radio', name: nome, value: item.id });
      entrada.addEventListener('change', () => aoMudar(item, indice));
      contentor.appendChild(NLK.criar('label', { class: 'chip' }, [entrada, NLK.criar('span', {}, [item.texto])]));
      return entrada;
    });
  };

  // mantém a escolha visível no seletor
  NLK.centrarChip = (contentor, entrada) => {
    if (contentor.scrollWidth <= contentor.clientWidth) return;
    const chip = entrada.parentElement;
    contentor.scrollLeft = chip.offsetLeft - (contentor.clientWidth - chip.offsetWidth) / 2;
  };

  // quem pediu menos movimento no sistema
  NLK.semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // verdadeiro só na 1.ª vez do separador
  NLK.primeiraVezNoSeparador = (chave) => {
    try {
      if (sessionStorage.getItem(chave) !== null) return false;
      sessionStorage.setItem(chave, '1');
      return true;
    } catch (erro) {
      // sem armazenamento nunca repete
      return false;
    }
  };

  // janela por cima: página parada, devolve o libertar
  NLK.prenderPagina = (classe) => {
    const raiz = document.documentElement;
    const foco = document.activeElement;
    const larguraBarra = window.innerWidth - raiz.clientWidth;
    if (larguraBarra > 0) raiz.style.paddingRight = larguraBarra + 'px';
    raiz.classList.add(classe);
    return () => {
      raiz.classList.remove(classe);
      raiz.style.paddingRight = '';
      if (foco && foco !== document.body && document.contains(foco)) foco.focus();
    };
  };

  // a gaveta tapou o elemento: a página sobe
  NLK.rolarAteVisivel = (elemento, gaveta) => {
    const caixa = elemento.getBoundingClientRect();
    const topoGaveta = gaveta.getBoundingClientRect().top;
    if (caixa.bottom <= topoGaveta - 12) return;
    window.scrollBy({
      top: caixa.bottom - topoGaveta + 24,
      behavior: NLK.semMovimento() ? 'auto' : 'smooth',
    });
  };

  // limita o valor ao intervalo
  NLK.limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

  // espaço fixo: não deixa quebrar a linha
  NLK.ESPACO_FIXO = String.fromCharCode(160);

  // propriedade do próprio objeto
  NLK.tem = (objeto, chave) => Object.prototype.hasOwnProperty.call(objeto, chave);

  // endereço partilhável, sem recarregar a página
  NLK.guardarEndereco = (texto) => {
    try {
      history.replaceState(null, '', location.pathname + location.search + (texto === '' ? '' : '#' + texto));
    } catch (erro) {
      // file:// pode não deixar mudar o endereço
    }
  };

  // endereço atual em minúsculas, ou vazio
  NLK.lerEndereco = () => {
    try {
      return decodeURIComponent(location.hash.replace(/^#/, '')).toLowerCase();
    } catch (erro) {
      return '';
    }
  };

  // tira ".html" do endereço mostrado no navegador
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const limpo = location.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    if (limpo !== location.pathname) {
      try {
        history.replaceState(null, '', limpo + location.search + location.hash);
      } catch (erro) {
        // sem permissão: fica o endereço normal
      }
    }
  }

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
    const ano = new Date().getFullYear();
    return Number.isFinite(ano) ? Math.max(NLK.ANO_MINIMO, ano) : NLK.ANO_MINIMO;
  };
})(window.NLK);
