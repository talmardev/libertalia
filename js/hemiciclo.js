'use strict';

window.NLK = window.NLK || {};

(function (NLK) {
  const PI = Math.PI;
  const PREENCHIMENTO = 0.43; // raio do lugar face ao espaço que lhe cabe
  const MARGEM = { topo: 40, lados: 6, base: 8 }; // em pixéis
  const EXTENSAO_LINHA = 12; // quanto a linha da maioria ultrapassa o último círculo
  // Fração de cada troço das linhas da maioria e do governo em que a linha fica reta junto a cada
  // fila, da curva mais suave (0) à mais seca. Usa-se a mais suave que não toca em nenhum lugar.
  const RETAS = [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.46];
  const AMOSTRAS_POR_TROCO = 24;
  // Alisamento das linhas: número de passos, força de cada passo e distância entre pontos (em
  // fração do passo entre lugares).
  const PASSOS_ALISAMENTO = 62;
  const FORCA_ALISAMENTO = 0.6;
  const DISTANCIA_PONTOS = 1 / 6;

  function limitar(valor, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, valor));
  }

  // Arranque e chegada suaves, de 0 a 1.
  function suavizar(t) {
    const x = limitar(t, 0, 1);
    return x * x * x * (x * (6 * x - 15) + 10);
  }

  function espessuraLinha(g) {
    return limitar(g.passo * 0.07, 1, 2);
  }

  function arredondar(n) {
    return Math.round(n * 100) / 100;
  }

  function pontosEmTexto(pontos) {
    return pontos.map((p) => arredondar(p.x) + ',' + arredondar(p.y)).join(' ');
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

  // Posições dos lugares, ordenadas da esquerda para a direita. "margemTopo" é o espaço por cima
  // dos lugares (onde cabe a legenda da maioria).
  function calcular(total, largura, margemTopo = MARGEM.topo) {
    const raioExterior = (largura - 2 * MARGEM.lados) / 2;
    const raioInterior = raioExterior * razaoInterior(largura);
    const cx = largura / 2;
    const cy = margemTopo + raioExterior;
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

  function pontoPolar(g, raio, angulo) {
    return { x: g.cx + raio * Math.cos(angulo), y: g.cy - raio * Math.sin(angulo) };
  }

  // Pontos de um arco de circunferência, sem os extremos (que já pertencem à linha).
  function arco(g, raio, de, ate) {
    const n = Math.max(1, Math.ceil((Math.abs(ate - de) * raio) / 3));
    const pontos = [];
    for (let k = 1; k < n; k += 1) pontos.push(pontoPolar(g, raio, de + ((ate - de) * k) / n));
    return pontos;
  }

  // Parte uma linha em troços de no máximo "maximo" pixéis, sem tirar os pontos que ela já tem.
  function subdividir(pontos, maximo, fechada) {
    const saida = [];
    const trocos = fechada ? pontos.length : pontos.length - 1;
    for (let i = 0; i < trocos; i += 1) {
      const a = pontos[i];
      const b = pontos[(i + 1) % pontos.length];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / maximo));
      for (let k = 0; k < n; k += 1) {
        saida.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
      }
    }
    if (!fechada) saida.push({ x: pontos[pontos.length - 1].x, y: pontos[pontos.length - 1].y });
    return saida;
  }

  // Alisa uma linha: a cada passo, cada ponto aproxima-se do meio dos vizinhos, o que arredonda
  // cantos e bicos, mas nunca entra na zona de um lugar (desliza junto a ele). Numa linha aberta,
  // os extremos ficam onde estão.
  function alisar(g, pontos, fechada) {
    if (g.lugares.length === 0 || pontos.length < 3) return pontos;
    const linha = subdividir(pontos, g.passo * DISTANCIA_PONTOS, fechada);
    const n = linha.length;
    const minimo = Math.min(g.raioLugar + espessuraLinha(g) / 2, g.passo * 0.49);

    // Lugares por células do tamanho do passo: perto de um ponto só interessam as 9 células à volta.
    const lado = g.passo;
    const grelha = new Map();
    const chave = (cx, cy) => (cx + 2) * 4096 + (cy + 2);
    g.lugares.forEach((lugar) => {
      const k = chave(Math.floor(lugar.x / lado), Math.floor(lugar.y / lado));
      if (!grelha.has(k)) grelha.set(k, []);
      grelha.get(k).push(lugar);
    });

    function afastar(ponto) {
      const cx = Math.floor(ponto.x / lado);
      const cy = Math.floor(ponto.y / lado);
      for (let volta = 0; volta < 2; volta += 1) {
        for (let i = cx - 1; i <= cx + 1; i += 1) {
          for (let j = cy - 1; j <= cy + 1; j += 1) {
            const vizinhos = grelha.get(chave(i, j));
            if (!vizinhos) continue;
            for (let v = 0; v < vizinhos.length; v += 1) {
              const dx = ponto.x - vizinhos[v].x;
              const dy = ponto.y - vizinhos[v].y;
              const d = Math.hypot(dx, dy);
              if (d < minimo && d > 0) {
                ponto.x = vizinhos[v].x + (dx / d) * minimo;
                ponto.y = vizinhos[v].y + (dy / d) * minimo;
              }
            }
          }
        }
      }
    }

    const de = fechada ? 0 : 1;
    const ate = fechada ? n : n - 1;
    for (let passo = 0; passo < PASSOS_ALISAMENTO; passo += 1) {
      for (let i = de; i < ate; i += 1) {
        const antes = linha[(i + n - 1) % n];
        const depois = linha[(i + 1) % n];
        const ponto = linha[i];
        ponto.x += FORCA_ALISAMENTO * ((antes.x + depois.x) / 2 - ponto.x);
        ponto.y += FORCA_ALISAMENTO * ((antes.y + depois.y) / 2 - ponto.y);
        afastar(ponto);
      }
    }
    return linha;
  }

  // Distância entre os lugares e o recinto do governo, nas pontas da assembleia (fora e base).
  function folgaRecinto(g) {
    return limitar(g.passo * 0.4, 3, 7);
  }

  // Linha que separa os primeiros "corte" lugares dos restantes, de dentro para fora, nas filas
  // "primeira" a "ultima". Passa pelo intervalo entre dois lugares de cada fila e curva suavemente
  // de uma fila para a seguinte, sem tocar em nenhum lugar. "folgas" diz quanto a linha ultrapassa
  // a fila de dentro e a de fora. Nas pontas da assembleia (corte 0 ou todos os lugares) é uma
  // reta junto à base.
  function calcularLado(g, corte, primeira, ultima, folgas) {
    const meio = g.passoRadial / 2;
    const folga = folgaRecinto(g);
    const raioInterior = g.raiosLinhas[primeira] - meio - folgas.interior;
    const raioExterior = g.raiosLinhas[ultima] + meio + folgas.exterior;

    if (corte <= 0 || corte >= g.lugares.length) {
      const lado = corte <= 0 ? 1 : -1;
      const angulo = (raio) => (corte <= 0 ? PI : 0) + lado * Math.asin(Math.min(1, folga / raio));
      return {
        pontos: [
          pontoPolar(g, raioInterior, angulo(raioInterior)),
          pontoPolar(g, raioExterior, angulo(raioExterior)),
        ],
        anguloInterior: angulo(raioInterior),
        anguloExterior: angulo(raioExterior),
        raioInterior,
        raioExterior,
      };
    }

    const angulos = g.raiosLinhas.map(() => []);
    const aEsquerda = g.raiosLinhas.map(() => 0);
    g.lugares.forEach((lugar, ordem) => {
      angulos[lugar.linha].push(lugar.angulo);
      if (ordem < corte) aEsquerda[lugar.linha] += 1;
    });

    // Em cada fila: ângulo do intervalo entre o último lugar da esquerda e o primeiro da direita.
    const cortes = angulos.map((lista, i) => {
      if (lista.length === 0) return PI / 2;
      const passoAngular = lista.length > 1 ? lista[0] - lista[1] : PI / 8;
      const n = aEsquerda[i];
      const antes = n > 0 ? lista[n - 1] : lista[0] + passoAngular;
      const depois = n < lista.length ? lista[n] : lista[lista.length - 1] - passoAngular;
      return (antes + depois) / 2;
    });

    // Pontos do troço entre as filas i e i+1: o ângulo passa de cortes[i] a cortes[i+1] ao subir.
    function amostrar(i, reta) {
      const pontos = [];
      for (let k = 1; k <= AMOSTRAS_POR_TROCO; k += 1) {
        const u = k / AMOSTRAS_POR_TROCO;
        const angulo = cortes[i] + (cortes[i + 1] - cortes[i]) * suavizar((u - reta) / (1 - 2 * reta));
        pontos.push(pontoPolar(g, g.raiosLinhas[i] + u * g.passoRadial, angulo));
      }
      return pontos;
    }

    // A curva mais suave do troço que deixa todos os lugares das duas filas de fora da linha.
    function troco(i) {
      const vizinhos = g.lugares.filter((lugar) => lugar.linha === i || lugar.linha === i + 1);
      const distanciaMinima = g.raioLugar + espessuraLinha(g) / 2;
      const livre = (pontos) =>
        pontos.every((p) => vizinhos.every((l) => Math.hypot(l.x - p.x, l.y - p.y) >= distanciaMinima));
      let pontos = [];
      for (let t = 0; t < RETAS.length; t += 1) {
        pontos = amostrar(i, RETAS[t]);
        if (livre(pontos)) break;
      }
      return pontos;
    }

    const pontos = [
      pontoPolar(g, raioInterior, cortes[primeira]),
      pontoPolar(g, g.raiosLinhas[primeira], cortes[primeira]),
    ];
    for (let i = primeira; i < ultima; i += 1) troco(i).forEach((p) => pontos.push(p));
    pontos.push(pontoPolar(g, raioExterior, cortes[ultima]));
    return {
      pontos,
      anguloInterior: cortes[primeira],
      anguloExterior: cortes[ultima],
      raioInterior,
      raioExterior,
    };
  }

  // Linha fechada à volta dos lugares de ordem "de" (inclusive) a "ate" (exclusive), da esquerda para
  // a direita. Só abrange as filas onde esses lugares existem.
  function calcularRecinto(g, de, ate) {
    if (g.raiosLinhas.length === 0 || de >= ate) return [];
    const filas = g.lugares.slice(de, ate).map((lugar) => lugar.linha);
    const primeira = Math.min.apply(null, filas);
    const ultima = Math.max.apply(null, filas);

    // Só as pontas da assembleia levam folga: entre filas a linha passa pelo corredor entre lugares.
    const folga = folgaRecinto(g);
    const folgas = {
      interior: primeira === 0 ? folga : 0,
      exterior: ultima === g.raiosLinhas.length - 1 ? folga : 0,
    };
    const esquerda = calcularLado(g, de, primeira, ultima, folgas);
    const direita = calcularLado(g, ate, primeira, ultima, folgas);

    const pontos = esquerda.pontos.slice();
    arco(g, esquerda.raioExterior, esquerda.anguloExterior, direita.anguloExterior).forEach((p) => pontos.push(p));
    direita.pontos.slice().reverse().forEach((p) => pontos.push(p));
    arco(g, esquerda.raioInterior, direita.anguloInterior, esquerda.anguloInterior).forEach((p) => pontos.push(p));
    return alisar(g, pontos, true);
  }

  // Linha da maioria: separa os primeiros "corte" lugares dos restantes e ultrapassa a fila de fora,
  // onde fica o rótulo.
  function calcularContorno(g, corte) {
    const ultima = g.raiosLinhas.length - 1;
    if (ultima < 0 || corte < 1 || corte >= g.lugares.length) return [];
    return alisar(g, calcularLado(g, corte, 0, ultima, { interior: 0, exterior: EXTENSAO_LINHA }).pontos, false);
  }

  NLK.calcularHemiciclo = calcular;
  NLK.calcularContornoHemiciclo = calcularContorno;
  NLK.calcularRecintoHemiciclo = calcularRecinto;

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
  // Opções: margemTopo, o espaço por cima dos lugares (por omissão o que dá para a legenda da maioria).
  NLK.criarHemiciclo = function (contentor, opcoes) {
    const margemTopo = opcoes && typeof opcoes.margemTopo === 'number' ? opcoes.margemTopo : MARGEM.topo;
    const svg = NLK.criarSvg('svg', { class: 'hemiciclo-svg', role: 'img' });
    const numero = NLK.criar('strong', { class: 'hemiciclo-numero' });
    const nome = NLK.criar('span', { class: 'hemiciclo-nome' });
    const centro = NLK.criar('div', { class: 'hemiciclo-centro', 'aria-live': 'polite' }, [numero, nome]);
    contentor.appendChild(svg);
    contentor.appendChild(centro);

    let dados = null; // { grupos: [{ id, cor, rotulo, lugares }], total, maioria, governo: [ids], rotuloTotal, semMaioria }
    let larguraDesenhada = 0;
    let destaque = []; // ids dos grupos destacados
    let rotuloDestaque = null; // nome do conjunto destacado (por exemplo, uma nação), se houver
    let circulos = {};
    let tamanhos = null; // tamanhos máximos do texto do centro, em pixéis

    function grupoPorId(id) {
      return dados.grupos.find((g) => g.id === id) || null;
    }

    // Partidos do governo seguidos no hemiciclo formam um bloco, com um recinto só. Cada bloco
    // vai da ordem "de" à ordem "ate" (exclusive) dos lugares.
    function blocosDoGoverno() {
      const blocos = [];
      let inicio = 0;
      let seguido = false;
      dados.grupos.forEach((grupo) => {
        const fim = inicio + grupo.lugares;
        const doGoverno = dados.governo.indexOf(grupo.id) >= 0;
        if (doGoverno && seguido) blocos[blocos.length - 1].ate = fim;
        else if (doGoverno) blocos.push({ de: inicio, ate: fim });
        seguido = doGoverno;
        inicio = fim;
      });
      return blocos;
    }

    // Uma linha fechada à volta de cada bloco do governo.
    function recintosDoGoverno(g) {
      return NLK.criarSvg(
        'g',
        { class: 'hemiciclo-governo' },
        blocosDoGoverno().map((bloco) =>
          NLK.criarSvg('polygon', {
            class: 'hemiciclo-governo-linha',
            points: pontosEmTexto(calcularRecinto(g, bloco.de, bloco.ate)),
            'stroke-width': arredondar(espessuraLinha(g)),
          })
        )
      );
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

    // Sem destaque, o centro mostra o total. Com destaque, a soma dos lugares dos grupos e o nome do
    // conjunto (ou, num grupo só, o nome dele). A cor do número só se usa num grupo sozinho.
    function atualizarCentro() {
      const grupos = destaque.map(grupoPorId);
      if (grupos.length === 0) {
        numero.textContent = NLK.formatarInteiro(dados.total);
        nome.textContent = dados.rotuloTotal;
        pintarNumero(null);
      } else {
        numero.textContent = NLK.formatarInteiro(grupos.reduce((soma, g) => soma + g.lugares, 0));
        nome.textContent = rotuloDestaque !== null ? rotuloDestaque : grupos.map((g) => g.rotulo).join(', ');
        pintarNumero(grupos.length === 1 && rotuloDestaque === null ? grupos[0].cor : null);
      }
      ajustarCentro();
    }

    function aplicarDestaque() {
      Object.keys(circulos).forEach((id) => {
        const destacado = destaque.indexOf(id) >= 0;
        circulos[id].forEach((c) => c.classList.toggle('destaque', destacado));
      });
      svg.classList.toggle('com-destaque', destaque.length > 0);
      atualizarCentro();
    }

    // Ids de grupos que existem, sem repetições. Aceita um id, uma lista ou um conjunto de ids.
    function idsValidos(ids) {
      const lista = typeof ids === 'string' ? [ids] : ids ? Array.from(ids) : [];
      return lista.filter((id, i) => lista.indexOf(id) === i && grupoPorId(id) !== null);
    }

    function desenhar() {
      const largura = Math.floor(contentor.getBoundingClientRect().width);
      if (!dados) return;
      // Contentor escondido: fica por desenhar e desenha-se quando voltar a ter largura.
      if (largura < 40) {
        larguraDesenhada = 0;
        return;
      }
      larguraDesenhada = largura;

      const g = calcular(dados.total, largura, margemTopo);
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

      // Governo: uma linha fechada à volta dos lugares dos seus partidos.
      if (dados.governo.length > 0) svg.appendChild(recintosDoGoverno(g));

      // Sem governo definido: linha da maioria, que separa a metade esquerda da direita. Quem pede
      // "semMaioria" (por exemplo numa votação, onde a linha não quer dizer nada) fica sem ela.
      const semLinha = dados.governo.length > 0 || dados.semMaioria;
      const contorno = semLinha ? [] : calcularContorno(g, Math.floor(dados.total / 2));
      if (contorno.length > 0) {
        const fim = contorno[contorno.length - 1];
        svg.appendChild(
          NLK.criarSvg('g', { class: 'hemiciclo-maioria' }, [
            NLK.criarSvg('polyline', {
              class: 'hemiciclo-maioria-linha',
              points: pontosEmTexto(contorno),
              'stroke-width': arredondar(espessuraLinha(g)),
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
        dados = Object.assign({ governo: [] }, novosDados);
        destaque = [];
        rotuloDestaque = null;
        const descricao = dados.grupos.map((g) => g.rotulo + ' ' + g.lugares).join(', ');
        svg.setAttribute(
          'aria-label',
          'Hemiciclo com ' + NLK.formatarInteiro(dados.total) + ' deputados. ' + descricao + '.'
        );
        desenhar();
      },
      // Destaca um ou mais partidos e mostra ao centro a soma dos seus lugares. "ids" é o id de um
      // partido, uma lista ou um conjunto de ids; sem ids, mostra o total. "rotulo" é o nome do
      // conjunto (por exemplo, uma nação) e, sem ele, o centro mostra o nome do partido.
      destacar(ids, rotulo) {
        if (!dados) return;
        const novos = idsValidos(ids);
        const novoRotulo = novos.length > 0 && rotulo ? String(rotulo) : null;
        const igual = novos.length === destaque.length && novos.every((id, i) => id === destaque[i]);
        if (igual && novoRotulo === rotuloDestaque) return;
        destaque = novos;
        rotuloDestaque = novoRotulo;
        aplicarDestaque();
      },
    };
  };
})(window.NLK);
