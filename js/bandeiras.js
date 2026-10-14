'use strict';

// Fundo da página inicial: três mastros com a bandeira de Libertalia, sobrepostos e encostados à esquerda.
// Cada mastro começa deitado e roda 90 graus em torno da base até ficar de pé, e depois
// fica a ondular ao vento por baixo do texto. A 1.ª fica à frente e mais acima, a 2.ª atrás dela
// e mais abaixo, e a 3.ª atrás da 2.ª e ainda mais abaixo.
(function () {
  const tela = document.getElementById('bandeiras');
  if (!tela || !tela.getContext) return;

  const ctx = tela.getContext('2d');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pela ordem em que sobem (a 1.ª é a da frente).
  // inicio: segundos até começar a rodar. ritmo: ondas por segundo. fase: desfasamento do vento.
  const BANDEIRAS = [
    { inicio: 0.3, ritmo: 0.6, fase: 0.0 },
    { inicio: 1.8, ritmo: 0.7, fase: 1.9 },
    { inicio: 3.3, ritmo: 0.65, fase: 3.4 },
  ];
  // Cada bandeira de trás fica mais abaixo e mais à direita (fração do tamanho da bandeira).
  const DESLOCAMENTO_X = 0.11;
  const DESLOCAMENTO_Y = 0.1;
  // Distância do grupo ao bordo esquerdo (fração da largura do fundo, com mínimo de 12 pixéis).
  const MARGEM_ESQUERDA = 0.03;
  // 1: o mastro começa deitado para a direita da base. -1: deitado para a esquerda.
  const SENTIDO = 1;

  const DURACAO_SUBIDA = 2.6; // segundos
  const LARGURA_FATIA = 3; // pixéis
  const ONDAS = 1.7; // cristas de onda ao longo da bandeira
  const FIM_ENTRADA = BANDEIRAS[BANDEIRAS.length - 1].inicio + DURACAO_SUBIDA;
  const INTERVALO_REPOUSO = 33; // milissegundos entre quadros, depois da entrada

  const imagem = new Image();
  let itens = [];
  let larguraTela = 0;
  let alturaTela = 0;
  let escalaPixeis = 1;
  let origem = null;
  let ultimoQuadro = 0;
  let emAnimacao = false;

  function limitar(valor, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, valor));
  }

  // Arranque e chegada suaves.
  function suavizar(p) {
    return (1 - Math.cos(Math.PI * p)) / 2;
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

  function organizar() {
    if (!imagem.naturalWidth) return;
    const caixa = tela.getBoundingClientRect();
    larguraTela = Math.floor(caixa.width);
    alturaTela = Math.floor(caixa.height);
    if (larguraTela < 50 || alturaTela < 50) return;

    escalaPixeis = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(larguraTela * escalaPixeis);
    tela.height = Math.round(alturaTela * escalaPixeis);

    // Em ecrãs estreitos a bandeira ocupa uma fração maior da largura.
    const fracao = 0.31 + Math.max(0, 700 - larguraTela) * 0.0008;
    const larguraBandeira = Math.round(limitar(larguraTela * fracao, 170, 440));
    const alturaBandeira = Math.round(larguraBandeira * (imagem.naturalHeight / imagem.naturalWidth));
    const espessura = Math.max(3, larguraBandeira * 0.016);
    const raioPonta = espessura * 1.05;
    const folgaTopo = raioPonta + espessura * 0.9; // da ponta do mastro ao topo da bandeira
    const fatias = Math.max(24, Math.round(larguraBandeira / LARGURA_FATIA));
    const copia = prepararImagem(larguraBandeira, alturaBandeira);

    const gradiente = ctx.createLinearGradient(-espessura / 2, 0, espessura / 2, 0);
    gradiente.addColorStop(0, '#6f7fb8');
    gradiente.addColorStop(0.5, '#00228e');
    gradiente.addColorStop(1, '#001566');

    // O grupo inteiro (todas as bandeiras sobrepostas) fica encostado à esquerda e centrado na vertical.
    const n = BANDEIRAS.length;
    const deslocX = larguraBandeira * DESLOCAMENTO_X;
    const deslocY = alturaBandeira * DESLOCAMENTO_Y;
    const esquerda = Math.max(12, larguraTela * MARGEM_ESQUERDA);
    const topo = (alturaTela - (alturaBandeira + folgaTopo + (n - 1) * deslocY)) / 2;

    itens = BANDEIRAS.map((b, i) => {
      const topoY = topo + i * deslocY;
      return Object.assign({}, b, {
        larguraBandeira,
        alturaBandeira,
        espessura,
        raioPonta,
        folgaTopo,
        fatias,
        gradiente,
        imagem: copia,
        mastroX: esquerda + i * deslocX,
        comprimento: alturaTela - topoY,
        // Buffers reutilizados em cada quadro: deslocamento vertical, posição x e largura de cada fatia.
        dy: new Array(fatias + 1).fill(0),
        xs: new Array(fatias + 1).fill(0),
        larguras: new Array(fatias).fill(0),
      });
    });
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
    // De 90 graus (mastro deitado) a 0 (de pé), em torno da base, que fica no fundo do ecrã.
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

  function quadro(agora) {
    if (origem === null) origem = agora;
    const t = (agora - origem) / 1000;
    if (t < FIM_ENTRADA || agora - ultimoQuadro >= INTERVALO_REPOUSO) {
      ultimoQuadro = agora;
      desenhar(t);
    }
    requestAnimationFrame(quadro);
  }

  function iniciar() {
    organizar();
    if (semMovimento) {
      // Sem movimento: bandeiras já içadas e paradas.
      desenhar(2);
    } else if (!emAnimacao) {
      emAnimacao = true;
      requestAnimationFrame(quadro);
    }
  }

  new ResizeObserver(() => {
    if (!imagem.complete || !imagem.naturalWidth) return;
    organizar();
    if (semMovimento) desenhar(2);
  }).observe(tela.parentElement);

  imagem.addEventListener('load', iniciar);
  imagem.src = 'media/bandeira.png';
})();
