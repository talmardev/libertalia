'use strict';

// Bandeiras da página inicial: três mastros com a bandeira de Libertalia, em cascata, que sobem um a um.
// Cada mastro começa deitado e roda 90 graus em torno da base (no fundo da secção) até ficar
// de pé, e depois ondula ao vento. A 1.ª fica à frente e mais acima, a 2.ª atrás dela e mais
// abaixo, e a 3.ª atrás da 2.ª e ainda mais abaixo. O grupo ocupa o "palco", um elemento vazio
// que o CSS põe no sítio certo (à esquerda em ecrãs largos, por baixo do lema nos outros).
// O controlador da página (inicio.js) reage aos acontecimentos da entrada.
(function (NLK) {
  const tela = document.getElementById('bandeiras');
  const palco = document.getElementById('palco');
  if (!tela || !palco || !tela.getContext) return;

  const ctx = tela.getContext('2d');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ritmo (ondas por segundo) e desfasamento do vento de cada bandeira, pela ordem em que sobem.
  // O número de entradas é o número de bandeiras.
  const VENTO = [
    { ritmo: 0.6, fase: 0.0 },
    { ritmo: 0.7, fase: 1.9 },
    { ritmo: 0.65, fase: 3.4 },
  ];

  // Tempos da entrada, em segundos: até a 1.ª começar a rodar, entre o arranque de duas
  // bandeiras seguidas, e o que cada mastro demora a levantar-se.
  const INICIO = 0.3;
  const INTERVALO = 1.5;
  const DURACAO_SUBIDA = 2.6;
  const FIM_ENTRADA = INICIO + (VENTO.length - 1) * INTERVALO + DURACAO_SUBIDA;

  // Cada bandeira de trás fica mais à direita e mais abaixo (fração da largura e da altura da bandeira).
  const DESLOCAMENTO_X = 0.11;
  const DESLOCAMENTO_Y = 0.1;
  // 1: o mastro começa deitado para a direita da base. -1: deitado para a esquerda.
  const SENTIDO = 1;

  const LARGURA_FATIA = 3; // pixéis
  const MAXIMO_FATIAS = 150;
  const ONDAS = 1.7; // cristas de onda ao longo da bandeira
  const INTERVALO_REPOUSO = 33; // milissegundos entre quadros, depois da entrada

  const imagem = new Image();
  let ouvintes = {};
  let pedido = false;
  let itens = [];
  let larguraTela = 0;
  let alturaTela = 0;
  let escalaPixeis = 1;
  let origem = null;
  let ultimoQuadro = 0;
  let emAnimacao = false;
  let visivel = true;
  let terminou = false;
  let anunciadas = [];
  let iniciado = false;

  function limitar(valor, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, valor));
  }

  // Arranque e chegada suaves.
  function suavizar(p) {
    return (1 - Math.cos(Math.PI * p)) / 2;
  }

  // O inverso de suavizar: em que fração da subida o mastro já girou a fração g dos seus 90 graus.
  function progressoDoGiro(g) {
    return Math.acos(1 - 2 * limitar(g, 0, 1)) / Math.PI;
  }

  // Medidas que dependem da largura da bandeira (a proporção vem da imagem).
  function medidas(largura) {
    const altura = Math.round(largura * (imagem.naturalHeight / imagem.naturalWidth));
    const espessura = Math.max(3, largura * 0.016);
    const raioPonta = espessura * 1.05;
    const folgaTopo = raioPonta + espessura * 0.9; // da ponta do mastro ao topo da bandeira
    return { largura, altura, espessura, raioPonta, folgaTopo };
  }

  // Altura que um grupo de bandeiras ocupa, da bola do mastro ao fundo da bandeira mais baixa.
  function alturaDoGrupo(m, quantas, deslocamentoY) {
    return m.raioPonta + m.folgaTopo + m.altura * (1 + (quantas - 1) * deslocamentoY);
  }

  // Altura do grupo por cada pixel de largura da bandeira (para saber o que cabe na altura do palco).
  function alturaPorPixel(quantas, deslocamentoY) {
    return alturaDoGrupo(medidas(1000), quantas, deslocamentoY) / 1000;
  }

  // Bandeira já redimensionada para o tamanho final, para as fatias saírem nítidas e baratas.
  function prepararImagem(largura, altura) {
    const copia = document.createElement('canvas');
    copia.width = Math.round(largura * escalaPixeis);
    copia.height = Math.round(altura * escalaPixeis);
    const contexto = copia.getContext('2d');
    contexto.imageSmoothingQuality = 'high';
    contexto.drawImage(imagem, 0, 0, copia.width, copia.height);
    return copia;
  }

  // O grupo em cascata, o maior que couber no palco e centrado nele.
  function planear(area) {
    const n = VENTO.length;
    const margem = Math.max(12, area.largura * 0.03);
    const porLargura = (area.largura - 2 * margem) / (1 + (n - 1) * DESLOCAMENTO_X);
    const porAltura = (area.altura * 0.9) / alturaPorPixel(n, DESLOCAMENTO_Y);
    const m = medidas(Math.round(limitar(Math.min(porLargura, porAltura), 150, 720)));

    const larguraGrupo = m.largura * (1 + (n - 1) * DESLOCAMENTO_X);
    const esquerda = area.x + (area.largura - larguraGrupo) / 2;
    const topo = area.y + (area.altura - alturaDoGrupo(m, n, DESLOCAMENTO_Y)) / 2 + m.raioPonta;
    const mastros = [];
    for (let i = 0; i < n; i += 1) {
      mastros.push({
        x: esquerda + i * m.largura * DESLOCAMENTO_X,
        topo: topo + i * m.altura * DESLOCAMENTO_Y,
      });
    }
    return { m, mastros };
  }

  function organizar() {
    if (!imagem.naturalWidth) return;
    const caixa = tela.getBoundingClientRect();
    larguraTela = Math.floor(caixa.width);
    alturaTela = Math.floor(caixa.height);
    if (larguraTela < 50 || alturaTela < 50) return;

    escalaPixeis = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(larguraTela * escalaPixeis);
    tela.height = Math.round(alturaTela * escalaPixeis);

    const lugar = palco.getBoundingClientRect();
    const area = {
      x: lugar.left - caixa.left,
      y: lugar.top - caixa.top,
      largura: lugar.width,
      altura: lugar.height,
    };
    const plano = planear(area);
    const m = plano.m;

    const fatias = limitar(Math.round(m.largura / LARGURA_FATIA), 24, MAXIMO_FATIAS);
    const copia = prepararImagem(m.largura, m.altura);

    const gradiente = ctx.createLinearGradient(-m.espessura / 2, 0, m.espessura / 2, 0);
    gradiente.addColorStop(0, '#6f7fb8');
    gradiente.addColorStop(0.5, '#00228e');
    gradiente.addColorStop(1, '#001566');

    itens = plano.mastros.map((mastro, i) =>
      Object.assign({}, VENTO[i % VENTO.length], {
        inicio: INICIO + i * INTERVALO,
        larguraBandeira: m.largura,
        alturaBandeira: m.altura,
        espessura: m.espessura,
        raioPonta: m.raioPonta,
        folgaTopo: m.folgaTopo,
        fatias,
        gradiente,
        imagem: copia,
        mastroX: mastro.x,
        // Os mastros vão até ao fundo da secção, onde ficam as bases.
        comprimento: alturaTela - mastro.topo,
        // Buffers reutilizados em cada quadro: deslocamento vertical, posição x e largura de cada fatia.
        dy: new Array(fatias + 1).fill(0),
        xs: new Array(fatias + 1).fill(0),
        larguras: new Array(fatias).fill(0),
      })
    );
  }

  // Deslocamento vertical do tecido a uma fração u do comprimento (zero junto ao mastro).
  function onda(u, t, item, vento) {
    const fase = 2 * Math.PI * (u * ONDAS - t * item.ritmo) + item.fase;
    const amplitude = item.alturaBandeira * 0.085 * Math.pow(u, 1.2) * vento;
    return amplitude * (Math.sin(fase) + 0.35 * Math.sin(2.3 * fase + 1.3));
  }

  // Desenha em coordenadas locais: origem na base do mastro, y para cima é negativo.
  function desenharMastro(item) {
    const opacidade = ctx.globalAlpha;
    ctx.globalAlpha = opacidade * 0.75;
    ctx.fillStyle = item.gradiente;
    ctx.fillRect(-item.espessura / 2, -item.comprimento, item.espessura, item.comprimento + 24);
    ctx.globalAlpha = opacidade;

    const raio = item.raioPonta;
    const brilho = ctx.createRadialGradient(
      -raio * 0.35,
      -item.comprimento - raio * 0.35,
      raio * 0.1,
      0,
      -item.comprimento,
      raio
    );
    brilho.addColorStop(0, '#fff3b0');
    brilho.addColorStop(0.55, '#e8be1a');
    brilho.addColorStop(1, '#a8860f');
    ctx.fillStyle = brilho;
    ctx.beginPath();
    ctx.arc(0, -item.comprimento, raio, 0, 2 * Math.PI);
    ctx.fill();
  }

  function desenharBandeira(item, t, vento) {
    const n = item.fatias;
    const passo = item.larguraBandeira / n;
    const topoY = -item.comprimento + item.folgaTopo;
    const { dy, xs, larguras } = item;

    for (let j = 0; j <= n; j += 1) dy[j] = onda(j / n, t, item, vento);

    // O tecido não estica: quanto mais inclinada a fatia, menos largura ocupa no ecrã.
    xs[0] = item.espessura / 2;
    for (let i = 0; i < n; i += 1) {
      const subida = dy[i + 1] - dy[i];
      larguras[i] = Math.sqrt(Math.max(passo * passo - subida * subida, passo * passo * 0.25));
      xs[i + 1] = xs[i] + larguras[i];
    }

    // Sombra suave, para o contorno se ler mesmo sobre o fundo claro.
    ctx.beginPath();
    ctx.moveTo(xs[0], topoY + dy[0]);
    for (let j = 1; j <= n; j += 1) ctx.lineTo(xs[j], topoY + dy[j]);
    for (let j = n; j >= 0; j -= 1) ctx.lineTo(xs[j], topoY + dy[j] + item.alturaBandeira);
    ctx.closePath();
    ctx.shadowColor = 'rgba(16, 27, 61, 0.45)';
    ctx.shadowBlur = 10 * escalaPixeis;
    ctx.shadowOffsetX = 3 * escalaPixeis;
    ctx.shadowOffsetY = 5 * escalaPixeis;
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Cada fatia é um paralelogramo: a inclinação vem do deslocamento das fronteiras.
    const larguraOrigem = item.imagem.width / n;
    for (let i = 0; i < n; i += 1) {
      const inclinacao = (dy[i + 1] - dy[i]) / larguras[i];
      const sobreposicao = i < n - 1 ? 1 : 0;
      ctx.save();
      ctx.translate(xs[i], topoY + dy[i]);
      ctx.transform(1, inclinacao, 0, 1, 0, 0);
      ctx.drawImage(
        item.imagem,
        i * larguraOrigem,
        0,
        larguraOrigem + sobreposicao,
        item.imagem.height,
        0,
        0,
        larguras[i] + (sobreposicao ? 0.7 : 0),
        item.alturaBandeira
      );
      // Luz vinda da esquerda: as fatias viradas para ela clareiam e as outras escurecem.
      const luz = -inclinacao;
      if (Math.abs(luz) > 0.05) {
        ctx.fillStyle =
          luz > 0
            ? 'rgba(255, 255, 255, ' + Math.min(0.24, luz * 0.45).toFixed(3) + ')'
            : 'rgba(10, 20, 60, ' + Math.min(0.26, -luz * 0.5).toFixed(3) + ')';
        ctx.fillRect(0, 0, larguras[i] + 0.7, item.alturaBandeira);
      }
      ctx.restore();
    }
  }

  function desenharItem(item, t) {
    const progresso = semMovimento ? 1 : limitar((t - item.inicio) / DURACAO_SUBIDA, 0, 1);
    if (progresso === 0) return;
    // De 90 graus (mastro deitado) a 0 (de pé), em torno da base, que fica no fundo da secção.
    const angulo = SENTIDO * (Math.PI / 2) * (1 - suavizar(progresso));
    // O vento sopra por rajadas e a bandeira enche à medida que sobe.
    const vento = (0.8 + 0.2 * Math.sin(0.45 * t + item.fase)) * (0.55 + 0.45 * progresso);

    ctx.setTransform(escalaPixeis, 0, 0, escalaPixeis, 0, 0);
    ctx.translate(item.mastroX, alturaTela);
    ctx.rotate(angulo);
    ctx.globalAlpha = Math.min(1, progresso * 6);
    desenharMastro(item);
    desenharBandeira(item, t, vento);
    ctx.globalAlpha = 1;
    ctx.setTransform(escalaPixeis, 0, 0, escalaPixeis, 0, 0);
  }

  function desenhar(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tela.width, tela.height);
    // De trás para a frente: a última bandeira primeiro, a 1.ª por cima de todas.
    for (let i = itens.length - 1; i >= 0; i -= 1) desenharItem(itens[i], t);
  }

  // Avisa o controlador de cada marco da entrada (uma só vez por arranque).
  function avisar(nome, indice) {
    if (typeof ouvintes[nome] === 'function') ouvintes[nome](indice);
  }

  function seguirEntrada(t) {
    itens.forEach((item, i) => {
      if (!anunciadas[i] && t >= item.inicio) {
        anunciadas[i] = true;
        avisar('aoSubir', i);
      }
    });
    if (!terminou && t >= FIM_ENTRADA) {
      terminou = true;
      avisar('aoTerminar');
    }
  }

  function quadro(agora) {
    if (!visivel) {
      emAnimacao = false;
      return;
    }
    if (origem === null) origem = agora;
    const t = (agora - origem) / 1000;
    seguirEntrada(t);
    if (t < FIM_ENTRADA || agora - ultimoQuadro >= INTERVALO_REPOUSO) {
      ultimoQuadro = agora;
      desenhar(t);
    }
    requestAnimationFrame(quadro);
  }

  function retomar() {
    if (semMovimento || emAnimacao || !itens.length) return;
    emAnimacao = true;
    requestAnimationFrame(quadro);
  }

  // Começa a entrada do princípio.
  function arrancar() {
    if (!pedido || !imagem.naturalWidth) return;
    iniciado = true;
    organizar();
    origem = null;
    terminou = false;
    anunciadas = [];
    if (semMovimento) {
      // Sem movimento: bandeiras já içadas e paradas, e tudo o resto já à vista.
      desenhar(2);
      seguirEntrada(FIM_ENTRADA);
    } else {
      retomar();
    }
  }

  NLK.bandeiras = {
    // eventos: aoSubir(indice), quando a bandeira indice começa a subir, e aoTerminar().
    iniciar(eventos) {
      ouvintes = eventos || {};
      pedido = true;
      arrancar();
    },
    // Milissegundos que faltam para o mastro da bandeira indice (0 é a 1.ª) completar a fração giro
    // (0 a 1) dos seus 90 graus. Conta pelo relógio, mesmo com a secção fora do ecrã. Dá 0 se já
    // completou, se não há movimento ou se a entrada ainda não arrancou.
    faltaParaGirar(indice, giro) {
      if (semMovimento || origem === null || indice < 0 || indice >= VENTO.length) return 0;
      const segundos = INICIO + indice * INTERVALO + progressoDoGiro(giro) * DURACAO_SUBIDA;
      return Math.max(0, origem + segundos * 1000 - performance.now());
    },
  };

  // Ao mudar o tamanho da secção ou do palco, as bandeiras são calculadas de novo.
  const secao = tela.parentElement;
  const medidor = new ResizeObserver(() => {
    if (!imagem.naturalWidth) return;
    organizar();
    if (!pedido) return;
    if (semMovimento) desenhar(2);
    else retomar();
  });
  medidor.observe(secao);
  medidor.observe(palco);

  // Fora do ecrã não vale a pena desenhar.
  new IntersectionObserver((entradas) => {
    visivel = entradas[entradas.length - 1].isIntersecting;
    if (visivel) retomar();
  }).observe(secao);

  // Com a imagem já em cache, o arranque pode ter começado antes deste aviso.
  imagem.addEventListener('load', () => {
    if (!iniciado) arrancar();
  });
  imagem.src = 'media/bandeira.png';
})(window.NLK);
