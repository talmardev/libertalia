'use strict';

// Bandeiras animadas: três na entrada, uma nos feriados
(function (NLK) {
  const semMovimento = NLK.semMovimento();

  // Vento de cada bandeira (uma entrada por bandeira)
  const VENTO = [
    { ritmo: 0.6, fase: 0.0 },
    { ritmo: 0.7, fase: 1.9 },
    { ritmo: 0.65, fase: 3.4 },
  ];

  // tempos da entrada, em segundos
  const INICIO = 0.3; // até a 1.ª arrancar
  const INTERVALO = 1.5; // entre arranques
  const DURACAO_SUBIDA = 2.6; // de cada mastro

  // cada bandeira de trás desloca-se (fração do tamanho)
  const DESLOCAMENTO_X = 0.11;
  const DESLOCAMENTO_Y = 0.1;
  // Sentido: 1 direita, -1 esquerda
  const SENTIDO = 1;

  const LARGURA_FATIA = 3; // pixéis
  const MAXIMO_FATIAS = 150;
  const ONDAS = 1.7; // cristas de onda ao longo da bandeira
  const INTERVALO_REPOUSO = 33; // milissegundos entre quadros, depois da entrada

  const { limitar } = NLK;

  // Arranque e chegada suaves.
  function suavizar(p) {
    return (1 - Math.cos(Math.PI * p)) / 2;
  }

  // inverso de suavizar (fração g dos 90 graus)
  function progressoDoGiro(g) {
    return Math.acos(1 - 2 * limitar(g, 0, 1)) / Math.PI;
  }

  // altura do grupo, da bola ao fundo
  function alturaDoGrupo(m, quantas, deslocamentoY) {
    return m.raioPonta + m.folgaTopo + m.altura * (1 + (quantas - 1) * deslocamentoY);
  }

  // deslocamento vertical do tecido (zero no mastro)
  function onda(u, t, item, vento) {
    const fase = 2 * Math.PI * (u * ONDAS - t * item.ritmo) + item.fase;
    const amplitude = item.alturaBandeira * 0.085 * Math.pow(u, 1.2) * vento;
    return amplitude * (Math.sin(fase) + 0.35 * Math.sin(2.3 * fase + 1.3));
  }

  // Uma instância desenha as bandeiras de uma tela
  function criarBandeiras(tela, palco, quantas, opcoes) {
    if (!tela || !palco || !tela.getContext) return null;
    // imagens: ficheiros; ordem: imagem de cada bandeira
    const { imagens = null, ordem = null } = opcoes || {};

    const ctx = tela.getContext('2d');
    const ventos = VENTO.slice(0, quantas);
    const FIM_ENTRADA = INICIO + ((ordem ? ordem.length : ventos.length) - 1) * INTERVALO + DURACAO_SUBIDA;

    const lista = (imagens || ['media/bandeira.png']).map(() => new Image());
    const imagem = lista[0];
    let ouvintes = {};
    let pedido = false;
    let itens = [];
    let larguraTela = 0;
    let alturaTela = 0;
    let escalaPixeis = 1;
    let origem = null;
    let adiantamento = 0; // milissegundos de entrada já passados
    let ultimoQuadro = 0;
    let emAnimacao = false;
    let visivel = true;
    let terminou = false;
    let anunciadas = [];
    let iniciado = false;
    let parado = false;

    // Medidas a partir da largura da bandeira
    function medidas(largura, base = imagem) {
      const altura = Math.round(largura * (base.naturalHeight / base.naturalWidth));
      const espessura = Math.max(3, largura * 0.016);
      const raioPonta = espessura * 1.05;
      const folgaTopo = raioPonta + espessura * 0.9; // da ponta do mastro ao topo da bandeira
      return { largura, altura, espessura, raioPonta, folgaTopo };
    }

    // Altura do grupo por pixel de largura
    function alturaPorPixel(n, deslocamentoY) {
      return alturaDoGrupo(medidas(1000), n, deslocamentoY) / 1000;
    }

    // imagem no tamanho final (fatias nítidas e baratas)
    function prepararImagem(largura, altura, base = imagem) {
      const copia = document.createElement('canvas');
      copia.width = Math.round(largura * escalaPixeis);
      copia.height = Math.round(altura * escalaPixeis);
      const contexto = copia.getContext('2d');
      contexto.imageSmoothingQuality = 'high';
      contexto.drawImage(base, 0, 0, copia.width, copia.height);
      return copia;
    }

    function prontas() {
      return lista.every((img) => img.naturalWidth > 0);
    }

    // bandeiras iguais, lado a lado, de pé
    function planearFila(area) {
      const n = ordem.length;
      const intervalo = 0.4; // entre bandeiras, fração da largura
      const total = n + (n - 1) * intervalo;
      const razao = Math.max.apply(null, lista.map((img) => img.naturalHeight / img.naturalWidth));
      const folga = Math.max(16, area.largura * 0.03);
      const porLargura = (area.largura - 2 * folga) / total;
      const porAltura = (area.altura * 0.6) / razao;
      const m = medidas(Math.round(limitar(Math.min(porLargura, porAltura), 60, 420)));
      const inicio = area.x + (area.largura - m.largura * total) / 2;
      const mastros = [];
      for (let i = 0; i < n; i += 1) {
        mastros.push({
          x: inicio + m.largura * i * (1 + intervalo),
          topo: area.y + m.raioPonta + area.altura * 0.05,
        });
      }
      return { m, mastros };
    }

    // Maior grupo que cabe no palco, centrado
    function planear(area) {
      const n = ventos.length;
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
      if (!prontas()) return;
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
      const plano = ordem ? planearFila(area) : planear(area);
      const m = plano.m;

      const fatias = limitar(Math.round(m.largura / LARGURA_FATIA), 24, MAXIMO_FATIAS);
      const alturas = lista.map((img) => medidas(m.largura, img).altura);
      const copias = lista.map((img, k) => prepararImagem(m.largura, alturas[k], img));

      const gradiente = ctx.createLinearGradient(-m.espessura / 2, 0, m.espessura / 2, 0);
      gradiente.addColorStop(0, '#6f7fb8');
      gradiente.addColorStop(0.5, '#00228e');
      gradiente.addColorStop(1, '#001566');

      itens = plano.mastros.map((mastro, i) =>
        Object.assign({}, ventos[i % ventos.length], {
          inicio: INICIO + i * INTERVALO,
          larguraBandeira: m.largura,
          alturaBandeira: alturas[ordem ? ordem[i] : 0],
          espessura: m.espessura,
          raioPonta: m.raioPonta,
          folgaTopo: m.folgaTopo,
          fatias,
          gradiente,
          imagem: copias[ordem ? ordem[i] : 0],
          mastroX: mastro.x,
          // mastros vão até ao fundo da secção
          comprimento: alturaTela - mastro.topo,
          // Buffers reutilizados a cada quadro
          dy: new Array(fatias + 1).fill(0),
          xs: new Array(fatias + 1).fill(0),
          larguras: new Array(fatias).fill(0),
        })
      );
    }

    // Coordenadas locais: origem na base do mastro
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

      // o tecido não estica: fatia inclinada ocupa menos
      xs[0] = item.espessura / 2;
      for (let i = 0; i < n; i += 1) {
        const subida = dy[i + 1] - dy[i];
        larguras[i] = Math.sqrt(Math.max(passo * passo - subida * subida, passo * passo * 0.25));
        xs[i + 1] = xs[i] + larguras[i];
      }

      // Sombra suave para ler o contorno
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

      // cada fatia é um paralelogramo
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
        // Luz da esquerda: clareia ou escurece a fatia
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
      // de 90 graus (deitado) a 0 (de pé)
      const angulo = SENTIDO * (Math.PI / 2) * (1 - suavizar(progresso));
      // Vento em rajadas, enche à medida que sobe
      const vento = (0.8 + 0.2 * Math.sin(0.45 * t + item.fase)) * (0.55 + 0.45 * progresso);

      ctx.setTransform(escalaPixeis, 0, 0, escalaPixeis, 0, 0);
      ctx.translate(item.mastroX, alturaTela);
      ctx.rotate(angulo);
      ctx.globalAlpha = Math.min(1, progresso * 6);
      desenharMastro(item);
      desenharBandeira(item, t, vento);
      ctx.globalAlpha = 1;
    }

    function desenhar(t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, tela.width, tela.height);
      // desenha de trás para a frente
      for (let i = itens.length - 1; i >= 0; i -= 1) desenharItem(itens[i], t);
    }

    // Avisa o controlador de cada marco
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
      if (parado || !visivel) {
        emAnimacao = false;
        return;
      }
      if (origem === null) origem = agora - adiantamento;
      const t = (agora - origem) / 1000;
      seguirEntrada(t);
      if (t < FIM_ENTRADA || agora - ultimoQuadro >= INTERVALO_REPOUSO) {
        ultimoQuadro = agora;
        desenhar(t);
      }
      requestAnimationFrame(quadro);
    }

    function retomar() {
      if (semMovimento || parado || emAnimacao || !itens.length) return;
      emAnimacao = true;
      requestAnimationFrame(quadro);
    }

    // Começa a entrada do princípio.
    function arrancar() {
      if (!pedido || parado || !prontas()) return;
      iniciado = true;
      organizar();
      origem = null;
      terminou = false;
      anunciadas = [];
      if (semMovimento) {
        // sem movimento: bandeiras içadas e paradas
        desenhar(2);
        seguirEntrada(FIM_ENTRADA);
      } else {
        retomar();
      }
    }

    // recalcula se a secção ou o palco mudar
    const secao = tela.parentElement;
    const medidor = new ResizeObserver(() => {
      if (!prontas()) return;
      organizar();
      if (!pedido) return;
      if (semMovimento) desenhar(2);
      else retomar();
    });
    medidor.observe(secao);
    medidor.observe(palco);

    // Fora do ecrã não vale a pena desenhar.
    const vigia = new IntersectionObserver((entradas) => {
      visivel = entradas[entradas.length - 1].isIntersecting;
      if (visivel) retomar();
    });
    vigia.observe(secao);

    // imagem em cache: pode já ter arrancado
    lista.forEach((img, i) => {
      img.addEventListener('load', () => {
        if (!iniciado && prontas()) arrancar();
      });
      img.addEventListener('error', () => avisar('aoFalhar'));
      img.src = imagens ? imagens[i] : 'media/bandeira.png';
    });

    return {
      // Eventos: aoSubir(indice), aoTerminar e aoFalhar
      iniciar(eventos, opcoes) {
        const { semEntrada = false } = opcoes || {};
        ouvintes = eventos || {};
        // semEntrada: já içadas, só ondulam
        adiantamento = semEntrada ? FIM_ENTRADA * 1000 : 0;
        pedido = true;
        arrancar();
      },
      // Milissegundos até o mastro girar a fração dada
      faltaParaGirar(indice, giro) {
        // devolve 0 sem movimento ou antes de arrancar
        if (semMovimento || origem === null || indice < 0 || indice >= ventos.length) return 0;
        const segundos = INICIO + indice * INTERVALO + progressoDoGiro(giro) * DURACAO_SUBIDA;
        return Math.max(0, origem + segundos * 1000 - performance.now());
      },
      // pára de vez e liberta os observadores
      parar() {
        parado = true;
        medidor.disconnect();
        vigia.disconnect();
      },
    };
  }

  NLK.criarBandeiras = criarBandeiras;

  // a página inicial traz as suas três
  const telaInicio = document.getElementById('bandeiras');
  if (telaInicio) NLK.bandeiras = criarBandeiras(telaInicio, document.getElementById('palco'), VENTO.length);
})(window.NLK);
