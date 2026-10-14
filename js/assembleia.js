'use strict';

(function (NLK) {
  const modelo = NLK.carregarAssembleia(NLK.csvAssembleia, NLK.coresPartidos, NLK.governosAssembleia);
  const ultimo = modelo.legislaturas.length - 1;

  const seletor = document.getElementById('seletor');
  const titulo = document.getElementById('titulo-legislatura');
  const legenda = document.getElementById('legenda-variacao');
  const tabela = document.getElementById('tabela-partidos');
  const corpo = document.getElementById('corpo-tabela');
  const semRepresentacao = document.getElementById('sem-representacao');
  const legendaGoverno = document.getElementById('legenda-governo');
  const hemiciclo = NLK.criarHemiciclo(document.getElementById('hemiciclo'));

  // hover: rato por cima. fixado: partido escolhido com um toque (ecrãs de toque).
  const estado = { indice: -1, hover: null, fixado: null };
  const entradas = [];
  let linhas = {};
  let ultimoPonteiro = 'mouse';

  // Formatação

  // Espaço fixo entre o número e o símbolo %, para não quebrar a linha.
  const ESPACO_FIXO = String.fromCharCode(160);

  function sinal(n) {
    return n > 0 ? '+' : n < 0 ? '-' : '';
  }

  function textoVariacao(n) {
    return sinal(n) + NLK.formatarInteiro(Math.abs(n));
  }

  function textoPercentagem(fracao) {
    const valor = Math.round(Math.abs(fracao) * 1000) / 10;
    return (valor === 0 ? '' : sinal(fracao)) + NLK.formatarDecimal(valor) + ESPACO_FIXO + '%';
  }

  function direcao(n) {
    return n > 0 ? 'sobe' : n < 0 ? 'desce' : 'igual';
  }

  function bolinha(cor) {
    return NLK.criar('span', { class: 'bolinha', estilo: { backgroundColor: cor } });
  }

  // Seletor de legislatura

  modelo.legislaturas.forEach((legislatura, indice) => {
    const entrada = NLK.criar('input', { type: 'radio', name: 'legislatura', value: legislatura.id });
    entrada.addEventListener('change', () => selecionar(indice));
    entradas.push(entrada);
    seletor.appendChild(
      NLK.criar('label', { class: 'chip' }, [entrada, NLK.criar('span', {}, [legislatura.rotulo])])
    );
  });

  // Em ecrãs estreitos o seletor tem scroll horizontal: mantém a escolha visível.
  function centrarChip(entrada) {
    if (seletor.scrollWidth <= seletor.clientWidth) return;
    const chip = entrada.parentElement;
    seletor.scrollLeft = chip.offsetLeft - (seletor.clientWidth - chip.offsetWidth) / 2;
  }

  // Tabela e lista

  function criarLinha(linha) {
    const partido = linha.partido;
    const dir = direcao(linha.variacao);
    let celulaVariacao = null;
    let celulaPercentagem = null;
    if (linha.variacao !== null) {
      celulaVariacao = NLK.criar('span', { class: 'var var-' + dir }, [textoVariacao(linha.variacao)]);
      if (linha.novo) {
        celulaPercentagem = NLK.criar('span', { class: 'novo' }, ['Novo']);
      } else if (linha.percentagem === null) {
        celulaPercentagem = NLK.criar('span', { class: 'var-nenhuma' }, [
          NLK.criar('span', { class: 'so-leitor' }, ['sem comparação']),
          NLK.criar('span', { 'aria-hidden': 'true' }, ['-']),
        ]);
      } else {
        celulaPercentagem = NLK.criar('span', { class: 'var var-' + dir }, [
          textoPercentagem(linha.percentagem),
        ]);
      }
    }
    return NLK.criar('tr', { role: 'row', tabindex: '0', 'data-partido': partido.id }, [
      NLK.criar('td', { role: 'cell', class: 'col-partido' }, [
        NLK.criar('div', { class: 'partido-celula' }, [
          bolinha(partido.cor),
          NLK.criar('span', { class: 'partido-nome' }, [partido.nome]),
          partido.sigla ? NLK.criar('span', { class: 'sigla' }, [partido.sigla]) : null,
        ]),
      ]),
      NLK.criar('td', { role: 'cell', class: 'col-lugares' }, [
        NLK.formatarInteiro(linha.lugares),
        NLK.criar('span', { class: 'unidade' }, [' ' + (linha.lugares === 1 ? 'deputado' : 'deputados')]),
      ]),
      NLK.criar('td', { role: 'cell', class: 'col-var' }, [celulaVariacao]),
      NLK.criar('td', { role: 'cell', class: 'col-pct' }, [celulaPercentagem]),
    ]);
  }

  function construirTabela(linhasResumo) {
    corpo.textContent = '';
    linhas = {};
    linhasResumo.forEach((linha) => {
      const tr = criarLinha(linha);
      linhas[linha.partido.id] = tr;
      corpo.appendChild(tr);
    });
  }

  // Acrescenta " A, B e C" ao elemento, com a bolinha da cor de cada partido.
  function acrescentarPartidos(elemento, partidos) {
    partidos.forEach((partido, i) => {
      const separador = i === 0 ? ' ' : i === partidos.length - 1 ? ' e ' : ', ';
      elemento.appendChild(document.createTextNode(separador));
      elemento.appendChild(
        NLK.criar('span', { class: 'item-partido' }, [bolinha(partido.cor), partido.rotulo])
      );
    });
  }

  // Lista corrida: "Sem representação parlamentar: A, B e C."
  function construirSemRepresentacao(partidos) {
    semRepresentacao.textContent = '';
    semRepresentacao.hidden = partidos.length === 0;
    if (partidos.length === 0) return;
    semRepresentacao.appendChild(NLK.criar('strong', {}, ['Sem representação parlamentar:']));
    acrescentarPartidos(semRepresentacao, partidos);
    semRepresentacao.appendChild(document.createTextNode('.'));
  }

  // Legenda do governo: "Governo: A e B, com N deputados." Escondida sem governo definido. Leva uma
  // amostra da marca usada no hemiciclo: contorno escuro (linha) ou sombreado cinzento (destaque).
  function construirGoverno(governo, modo) {
    legendaGoverno.textContent = '';
    legendaGoverno.hidden = governo === null;
    if (governo === null) return;
    legendaGoverno.appendChild(
      NLK.criar('span', {
        class: modo === 'destaque' ? 'governo-amostra governo-amostra-cinza' : 'governo-amostra',
        'aria-hidden': 'true',
      })
    );
    legendaGoverno.appendChild(NLK.criar('strong', {}, ['Governo:']));
    acrescentarPartidos(legendaGoverno, governo.partidos);
    legendaGoverno.appendChild(document.createTextNode(', com '));
    legendaGoverno.appendChild(
      NLK.criar('strong', {}, [
        NLK.formatarInteiro(governo.lugares) + ESPACO_FIXO + (governo.lugares === 1 ? 'deputado' : 'deputados'),
      ])
    );
    legendaGoverno.appendChild(document.createTextNode('.'));
  }

  // Destaque partilhado entre hemiciclo e tabela

  function aplicar() {
    const id = estado.hover !== null ? estado.hover : estado.fixado;
    hemiciclo.destacar(id);
    Object.keys(linhas).forEach((chave) => linhas[chave].classList.toggle('destaque', chave === id));
  }

  function apontar(id) {
    if (id === estado.hover) return;
    estado.hover = id;
    aplicar();
  }

  function alternarFixado(id) {
    estado.fixado = id === null || id === estado.fixado ? null : id;
    aplicar();
  }

  function idDaLinha(alvo) {
    const linha = alvo.closest('tr[data-partido]');
    return linha ? linha.getAttribute('data-partido') : null;
  }

  // Rato: destaque ao passar por cima. Toque: fixa ou liberta o partido.
  function ligarPonteiro(elemento, obterId) {
    elemento.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse') apontar(obterId(e.target));
    });
    elemento.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') apontar(null);
    });
    elemento.addEventListener('click', (e) => {
      if (ultimoPonteiro !== 'mouse') alternarFixado(obterId(e.target));
    });
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      ultimoPonteiro = e.pointerType;
    },
    true
  );

  document.addEventListener('click', (e) => {
    if (estado.fixado !== null && !e.target.closest('.hemiciclo, .tabela-partidos')) {
      estado.fixado = null;
      aplicar();
    }
  });

  ligarPonteiro(hemiciclo.svg, (alvo) => alvo.getAttribute('data-partido'));
  ligarPonteiro(corpo, idDaLinha);

  // Teclado: focar uma linha destaca o partido.
  corpo.addEventListener('focusin', (e) => {
    if (e.target.matches(':focus-visible')) apontar(idDaLinha(e.target));
  });
  corpo.addEventListener('focusout', () => apontar(null));

  // Legislatura escolhida

  function selecionar(indice) {
    estado.indice = indice;
    estado.hover = null;
    estado.fixado = null;
    const resumo = NLK.resumirLegislatura(modelo, indice);
    const palavra = resumo.total === 1 ? 'deputado' : 'deputados';
    const modoGoverno = (NLK.modosGovernoAssembleia || {})[resumo.legislatura.rotulo] || 'linha';

    entradas[indice].checked = true;
    centrarChip(entradas[indice]);
    titulo.textContent = resumo.legislatura.titulo;

    hemiciclo.definir({
      grupos: resumo.hemiciclo.map((l) => ({
        id: l.partido.id,
        cor: l.partido.cor,
        rotulo: l.partido.rotulo,
        lugares: l.lugares,
      })),
      total: resumo.total,
      maioria: resumo.maioria,
      governo: resumo.governo ? resumo.governo.partidos.map((partido) => partido.id) : [],
      modoGoverno,
      rotuloTotal: palavra,
    });
    construirGoverno(resumo.governo, modoGoverno);

    legenda.textContent = resumo.anterior
      ? 'Variação face à ' + resumo.anterior.titulo + '.'
      : 'Primeira legislatura, sem termo de comparação.';
    tabela.classList.toggle('sem-variacao', resumo.anterior === null);
    construirTabela(resumo.tabela);
    construirSemRepresentacao(resumo.semLugares);
    aplicar();
    guardarHash(resumo.legislatura.id);
  }

  // Endereço partilhável: assembleia.html#2020

  function indiceDoHash() {
    let id = location.hash.replace(/^#/, '');
    try {
      id = decodeURIComponent(id);
    } catch (erro) {
      return -1;
    }
    return modelo.legislaturas.findIndex((l) => l.id === id.toLowerCase());
  }

  function guardarHash(id) {
    try {
      history.replaceState(null, '', '#' + id);
    } catch (erro) {
      // Alguns browsers não deixam alterar o endereço em file://. A escolha continua a funcionar.
    }
  }

  window.addEventListener('hashchange', () => {
    const indice = indiceDoHash();
    if (indice >= 0 && indice !== estado.indice) selecionar(indice);
  });

  const inicial = indiceDoHash();
  selecionar(inicial >= 0 ? inicial : ultimo);
})(window.NLK);
