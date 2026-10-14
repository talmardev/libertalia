'use strict';

window.NLK = window.NLK || {};

(function (NLK) {
  const PI = Math.PI;
  const PREENCHIMENTO = 0.43; // raio do lugar face ao espaço que lhe cabe
  const MARGEM = { topo: 40, lados: 6, base: 8 }; // em pixéis
  const EXTENSAO_LINHA = 12; // quanto a linha da maioria ultrapassa o último círculo

  function limitar(valor, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, valor));
  }

  function arredondar(n) {
    return Math.round(n * 100) / 100;
  }

  // Em ecrãs estreitos o buraco central cresce, para caber o texto do centro.
  function razaoInterior(largura) {
    return limitar(0.5 + (700 - largura) * 0.0003, 0.5, 0.58);
  }

  // Reparte "total" por valores proporcionais, pelo método do maior resto.
  function repartir(valores, total) {
    const soma = valores.reduce((a, b) => a + b, 0);
    const escalados = valores.map((v) => (v * total) / soma);
    const inteiros = escalados.map((v) => Math.floor(v));
    const restante = total - inteiros.reduce((a, b) => a + b, 0);
    escalados
      .map((v, i) => ({ i, resto: v - inteiros[i] }))
      .sort((a, b) => b.resto - a.resto)
      .slice(0, restante)
      .forEach((x) => {
        inteiros[x.i] += 1;
      });
    return inteiros;
  }

  // Escolhe o número de linhas que deixa os lugares o mais próximo possível de quadrados.
  function escolherLinhas(total, raioInterior, raioExterior) {
    let melhor = 1;
    let menorErro = Infinity;
    for (let linhas = 1; linhas <= 40; linhas += 1) {
      const passoRadial = (raioExterior - raioInterior) / linhas;
      let comprimento = 0;
      for (let i = 0; i < linhas; i += 1) comprimento += PI * (raioInterior + (i + 0.5) * passoRadial);
      const erro = Math.abs(Math.log(comprimento / total / passoRadial));
      if (erro < menorErro) {
        menorErro = erro;
        melhor = linhas;
      }
    }
    return melhor;
  }

  // Posições dos lugares, ordenadas da esquerda para a direita.
  function calcular(total, largura) {
    const raioExterior = (largura - 2 * MARGEM.lados) / 2;
    const raioInterior = raioExterior * razaoInterior(largura);
    const cx = largura / 2;
    const cy = MARGEM.topo + raioExterior;
    const geometria = {
      largura,
      altura: cy + MARGEM.base,
      cx,
      cy,
      raioExterior,
      raioInterior,
      passoRadial: 0,
      raioLugar: 0,
      passo: 0,
      raiosLinhas: [],
      lugares: [],
    };
    if (total < 1) return geometria;

    const linhas = escolherLinhas(total, raioInterior, raioExterior);
    const passoRadial = (raioExterior - raioInterior) / linhas;
    const raios = [];
    for (let i = 0; i < linhas; i += 1) raios.push(raioInterior + (i + 0.5) * passoRadial);

    // O raio do lugar e a repartição dependem um do outro: algumas voltas bastam.
    let raioLugar = PREENCHIMENTO * passoRadial;
    let passo = passoRadial;
    let contagens = [];
    for (let volta = 0; volta < 4; volta += 1) {
      const arcos = raios.map((r) => r * (PI - 2 * Math.asin(Math.min(1, raioLugar / r))));
      const somaArcos = arcos.reduce((a, b) => a + b, 0);
      const alvo = somaArcos / Math.max(1, total - linhas);
      contagens = repartir(arcos.map((a) => a / alvo + 1), total);
      let minimo = Infinity;
      arcos.forEach((a, i) => {
        if (contagens[i] > 1) minimo = Math.min(minimo, a / (contagens[i] - 1));
      });
      passo = Math.min(passoRadial, minimo);
      raioLugar = PREENCHIMENTO * passo;
    }

    const lugares = [];
    raios.forEach((r, i) => {
      const n = contagens[i];
      const margemAngular = Math.asin(Math.min(1, raioLugar / r));
      for (let j = 0; j < n; j += 1) {
        const angulo =
          n === 1 ? PI / 2 : PI - margemAngular - ((PI - 2 * margemAngular) * j) / (n - 1);
        lugares.push({
          x: cx + r * Math.cos(angulo),
          y: cy - r * Math.sin(angulo),
          angulo,
          raio: r,
          linha: i,
        });
      }
    });
    lugares.sort((a, b) => b.angulo - a.angulo || a.raio - b.raio);

    geometria.passoRadial = passoRadial;
    geometria.raioLugar = raioLugar;
    geometria.passo = passo;
    geometria.raiosLinhas = raios;
    geometria.lugares = lugares;
    return geometria;
  }

  // Linha que separa os primeiros "corte" lugares dos restantes, sem nunca atravessar um lugar:
  // sobe pelo intervalo entre dois lugares de cada linha e muda de lado pelo espaço entre linhas.
  function calcularContorno(g, corte) {
    const linhas = g.raiosLinhas.length;
    if (linhas === 0 || corte < 1 || corte >= g.lugares.length) return [];

    const angulos = g.raiosLinhas.map(() => []);
    const aEsquerda = g.raiosLinhas.map(() => 0);
    g.lugares.forEach((lugar, ordem) => {
      angulos[lugar.linha].push(lugar.angulo);
      if (ordem < corte) aEsquerda[lugar.linha] += 1;
    });

    // Em cada linha: ângulo do intervalo entre o último lugar da esquerda e o primeiro da direita.
    const cortes = angulos.map((lista, i) => {
      if (lista.length === 0) return PI / 2;
      const passoAngular = lista.length > 1 ? lista[0] - lista[1] : PI / 8;
      const n = aEsquerda[i];
      const antes = n > 0 ? lista[n - 1] : lista[0] + passoAngular;
      const depois = n < lista.length ? lista[n] : lista[lista.length - 1] - passoAngular;
      return (antes + depois) / 2;
    });

    const meio = g.passoRadial / 2;
    const ponto = (raio, angulo) => ({
      x: g.cx + raio * Math.cos(angulo),
      y: g.cy - raio * Math.sin(angulo),
    });
    const pontos = [ponto(g.raiosLinhas[0] - meio, cortes[0])];
    g.raiosLinhas.forEach((raio, i) => {
      pontos.push(ponto(raio + meio, cortes[i]));
      if (i < linhas - 1) pontos.push(ponto(raio + meio, cortes[i + 1]));
    });
    const ultima = linhas - 1;
    pontos.push(ponto(g.raiosLinhas[ultima] + meio + EXTENSAO_LINHA, cortes[ultima]));
    return pontos;
  }

  NLK.calcularHemiciclo = calcular;
  NLK.calcularContornoHemiciclo = calcularContorno;

  function lerCor(hex) {
    const partes = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!partes) return null;
    const n = parseInt(partes[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Luminância relativa (0 a 1). Cores claras ficam mal legíveis em texto sobre fundo branco.
  function luminancia(hex) {
    const cor = lerCor(hex);
    if (!cor) return 0;
    const [r, g, b] = cor.map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function escurecer(hex, fator) {
    const [r, g, b] = lerCor(hex).map((c) => Math.round(c * fator));
    return 'rgb(' + r + ', ' + g + ', ' + b + ')';
  }

  // Desenha um hemiciclo dentro de "contentor". O desenho usa pixéis reais e refaz-se ao redimensionar.
  NLK.criarHemiciclo = function (contentor) {
    const svg = NLK.criarSvg('svg', { class: 'hemiciclo-svg', role: 'img' });
    const numero = NLK.criar('strong', { class: 'hemiciclo-numero' });
    const nome = NLK.criar('span', { class: 'hemiciclo-nome' });
    const centro = NLK.criar('div', { class: 'hemiciclo-centro', 'aria-live': 'polite' }, [numero, nome]);
    contentor.appendChild(svg);
    contentor.appendChild(centro);

    let dados = null; // { grupos: [{ id, cor, rotulo, lugares }], total, maioria, rotuloTotal }
    let larguraDesenhada = 0;
    let destaque = null;
    let circulos = {};
    let tamanhos = null; // tamanhos máximos do texto do centro, em pixéis

    function grupoPorId(id) {
      return dados.grupos.find((g) => g.id === id) || null;
    }

    // O número usa a cor do partido. Cores muito claras levam um contorno para se lerem bem.
    function pintarNumero(cor) {
      numero.style.color = cor || '';
      const claro = cor && lerCor(cor) && luminancia(cor) > 0.3;
      numero.style.webkitTextStroke = claro ? '1px ' + escurecer(cor, 0.55) : '';
    }

    // Maior tamanho de texto que cabe no buraco: reduz até o bloco caber na altura disponível.
    function ajustarCentro() {
      if (!tamanhos) return;
      let fator = 1;
      for (let tentativa = 0; tentativa < 14; tentativa += 1) {
        numero.style.fontSize = Math.round(tamanhos.numero * fator) + 'px';
        nome.style.fontSize = Math.max(11, Math.round(tamanhos.nome * fator)) + 'px';
        if (centro.offsetHeight <= tamanhos.alturaMaxima) return;
        fator *= 0.93;
      }
    }

    function atualizarCentro() {
      const grupo = destaque ? grupoPorId(destaque) : null;
      numero.textContent = NLK.formatarInteiro(grupo ? grupo.lugares : dados.total);
      nome.textContent = grupo ? grupo.rotulo : dados.rotuloTotal;
      pintarNumero(grupo ? grupo.cor : null);
      ajustarCentro();
    }

    function aplicarDestaque() {
      Object.keys(circulos).forEach((id) => {
        circulos[id].forEach((c) => c.classList.toggle('destaque', id === destaque));
      });
      svg.classList.toggle('com-destaque', destaque !== null);
      atualizarCentro();
    }

    function desenhar() {
      const largura = Math.floor(contentor.getBoundingClientRect().width);
      if (!dados || largura < 40) return;
      larguraDesenhada = largura;

      const g = calcular(dados.total, largura);
      svg.setAttribute('viewBox', '0 0 ' + largura + ' ' + g.altura);
      svg.style.height = g.altura + 'px';
      svg.textContent = '';

      const camadaLugares = NLK.criarSvg('g');
      const espessuraAlvo = arredondar(g.passo * 0.6);
      circulos = {};
      let seguinte = 0;
      dados.grupos.forEach((grupo) => {
        circulos[grupo.id] = [];
        for (let i = 0; i < grupo.lugares; i += 1) {
          const lugar = g.lugares[seguinte];
          seguinte += 1;
          // O traço transparente alarga a área de contacto e evita falhas entre lugares.
          const circulo = NLK.criarSvg('circle', {
            class: 'lugar',
            cx: arredondar(lugar.x),
            cy: arredondar(lugar.y),
            r: arredondar(g.raioLugar),
            fill: grupo.cor,
            stroke: '#000000',
            'stroke-opacity': '0',
            'stroke-width': espessuraAlvo,
            'data-partido': grupo.id,
          });
          circulos[grupo.id].push(circulo);
          camadaLugares.appendChild(circulo);
        }
      });
      svg.appendChild(camadaLugares);

      // Linha da maioria: separa a metade esquerda da direita, a contornar os lugares.
      const contorno = calcularContorno(g, Math.floor(dados.total / 2));
      if (contorno.length > 0) {
        const fim = contorno[contorno.length - 1];
        svg.appendChild(
          NLK.criarSvg('g', { class: 'hemiciclo-maioria' }, [
            NLK.criarSvg('polyline', {
              class: 'hemiciclo-maioria-linha',
              points: contorno.map((p) => arredondar(p.x) + ',' + arredondar(p.y)).join(' '),
              'stroke-width': arredondar(limitar(g.passo * 0.07, 1, 2)),
            }),
            NLK.criarSvg(
              'text',
              {
                class: 'hemiciclo-maioria-texto',
                x: arredondar(fim.x),
                y: arredondar(fim.y - 7),
                'text-anchor': 'middle',
                'font-size': Math.round(limitar(g.raioExterior * 0.028, 12, 15)),
              },
              ['Maioria: ' + NLK.formatarInteiro(dados.maioria)]
            ),
          ])
        );
      }

      centro.style.bottom = MARGEM.base + 'px';
      centro.style.width = Math.round(g.raioInterior * 1.75) + 'px';
      tamanhos = {
        numero: limitar(g.raioInterior * 0.52, 30, 120),
        nome: limitar(g.raioInterior * 0.115, 12, 30),
        alturaMaxima: g.raioInterior * 0.84,
      };

      aplicarDestaque();
    }

    new ResizeObserver(() => {
      const largura = Math.floor(contentor.getBoundingClientRect().width);
      if (largura !== larguraDesenhada) desenhar();
    }).observe(contentor);

    return {
      svg,
      // Substitui os dados e redesenha. Esquece qualquer destaque anterior.
      definir(novosDados) {
        dados = novosDados;
        destaque = null;
        const descricao = dados.grupos.map((g) => g.rotulo + ' ' + g.lugares).join(', ');
        svg.setAttribute(
          'aria-label',
          'Hemiciclo com ' + NLK.formatarInteiro(dados.total) + ' deputados. ' + descricao + '.'
        );
        desenhar();
      },
      // Destaca um partido (pelo id) e mostra os seus dados ao centro. Sem id, mostra o total.
      destacar(id) {
        if (!dados) return;
        const novo = id && circulos[id] ? id : null;
        if (novo === destaque) return;
        destaque = novo;
        aplicarDestaque();
      },
    };
  };
})(window.NLK);
