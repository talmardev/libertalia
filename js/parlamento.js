'use strict';

// Controlador da página de uma câmara do parlamento
(function (NLK) {
  const principal = document.getElementById('conteudo');
  const carregamento = NLK.iniciarCarregamento(principal);
  const nacao = NLK.configuracao.embaixadas.find((n) => n.id === document.body.getAttribute('data-nacao'));
  const camara = nacao && nacao.parlamento.camaras.find((c) => c.id === document.body.getAttribute('data-camara'));
  let ultimoPonteiro = 'mouse';

  if (!camara) {
    NLK.mostrarFalha(principal, carregamento, NLK.csv.erroDeDados('Esta câmara não está em js/configuracao.js.'));
    return;
  }

  NLK.carregarCamara(nacao, camara)
    .then((dados) => {
      NLK.concluirCarregamento(principal, carregamento, dados.avisos, dados.notas);
      iniciar(dados.modelo);
    })
    .catch((erro) => NLK.mostrarFalha(principal, carregamento, erro));

  // título, apoio e nome da imagem descarregada
  function opcoesDaImagem(resumo) {
    const { parlamento } = nacao;
    const legislatura = resumo.legislatura;
    const apoio = [nacao.nome, camara.nome ? parlamento.nome : null, 'Legislatura ' + legislatura.rotulo];
    const ficheiro = [nacao.id, camara.nome ? camara.id : null, legislatura.id];
    return {
      titulo: camara.nome || parlamento.nome,
      apoio: apoio.filter((parte) => parte !== null).join(' · '),
      nome: ficheiro.filter((parte) => parte !== null).join('-').replace(/[^a-z0-9]+/g, '-') + '.png',
      ajustes: NLK.ajustesDoParlamento(resumo),
    };
  }

  function textoDaVariacao(linha) {
    if (linha.novo) return NLK.criar('span', { class: 'novo' }, ['Novo']);
    const n = linha.variacao;
    const sinal = n > 0 ? '+' : n < 0 ? '-' : '';
    const direcao = n > 0 ? 'sobe' : n < 0 ? 'desce' : 'igual';
    return NLK.criar('span', { class: 'var var-' + direcao }, [sinal + NLK.formatarInteiro(Math.abs(n))]);
  }

  function iniciar(modelo) {
    const raiz = document.getElementById('camara');
    const legislaturas = modelo.legislaturas;
    const ultimo = legislaturas.length - 1;
    const estado = { indice: -1, hover: null, fixado: null };
    let linhas = {};

    const seletor = NLK.criar('div', { class: 'seletor-lista' });
    const titulo = NLK.criar('h2', { class: 'cartao-titulo', id: 'titulo-legislatura' });
    const legenda = NLK.criar('p', { class: 'cartao-meta' });
    const contentorHemiciclo = NLK.criar('div', { class: 'hemiciclo' });
    const corpo = NLK.criar('tbody', { role: 'rowgroup' });
    const tabela = NLK.criar('table', { class: 'tabela-partidos', role: 'table' }, [
      NLK.criar('thead', {}, [
        NLK.criar('tr', { role: 'row' }, [
          NLK.criar('th', { scope: 'col', role: 'columnheader', class: 'col-partido' }, ['Partido']),
          NLK.criar('th', { scope: 'col', role: 'columnheader', class: 'col-lugares' }, ['Lugares']),
          NLK.criar('th', { scope: 'col', role: 'columnheader', class: 'col-var' }, ['Variação']),
        ]),
      ]),
      corpo,
    ]);
    const semRepresentacao = NLK.criar('p', { class: 'sem-representacao', hidden: '' });

    const caixaDoSeletor =
      legislaturas.length > 1
        ? NLK.criar('fieldset', { class: 'seletor' }, [
            NLK.criar('legend', { class: 'seletor-titulo' }, ['Legislatura']),
            seletor,
          ])
        : null;
    const cartao = NLK.criar('section', { class: 'cartao', 'aria-labelledby': 'titulo-legislatura' }, [
      NLK.criar('div', { class: 'cartao-cabecalho' }, [titulo, legenda]),
      contentorHemiciclo,
      tabela,
      semRepresentacao,
    ]);
    raiz.appendChild(NLK.criar('div', { class: 'camara' }, [caixaDoSeletor, cartao]));
    const hemiciclo = NLK.criarHemiciclo(contentorHemiciclo);

    // legislatura à vista (a que se descarrega)
    let resumoAtual = null;
    NLK.criarBotaoDescarregar(cartao, 'Descarregar em PNG: ' + (camara.nome || nacao.parlamento.nome), () =>
      NLK.descarregarHemiciclo(resumoAtual, opcoesDaImagem(resumoAtual))
    );

    const entradas = NLK.criarChips(
      seletor,
      'legislatura',
      legislaturas.map((legislatura) => ({ id: legislatura.id, texto: legislatura.rotulo })),
      (item, indice) => {
        selecionar(indice);
        guardarEndereco();
      }
    );

    // Tabela

    function criarLinha(linha) {
      const partido = linha.partido;
      return NLK.criar('tr', { role: 'row', tabindex: '0', 'data-partido': partido.id }, [
        NLK.criar('td', { role: 'cell', class: 'col-partido' }, [
          NLK.criar('div', { class: 'partido-celula' }, [
            NLK.criarBolinha(partido.cor),
            NLK.criar('span', { class: 'partido-nome' }, [partido.nome]),
            partido.sigla ? NLK.criar('span', { class: 'sigla' }, [partido.sigla]) : null,
          ]),
        ]),
        NLK.criar('td', { role: 'cell', class: 'col-lugares' }, [
          NLK.formatarInteiro(linha.lugares),
          NLK.criar('span', { class: 'unidade' }, [' ' + (linha.lugares === 1 ? 'lugar' : 'lugares')]),
        ]),
        NLK.criar('td', { role: 'cell', class: 'col-var' }, [linha.variacao === null ? null : textoDaVariacao(linha)]),
      ]);
    }

    function construirTabela(linhasResumo) {
      corpo.textContent = '';
      linhas = {};
      linhasResumo.forEach((linha) => {
        linhas[linha.partido.id] = criarLinha(linha);
        corpo.appendChild(linhas[linha.partido.id]);
      });
    }

    // lista corrida dos partidos sem lugares
    function mostrarSemLugares(partidos) {
      semRepresentacao.textContent = '';
      semRepresentacao.hidden = partidos.length === 0;
      if (partidos.length === 0) return;
      semRepresentacao.appendChild(NLK.criar('strong', {}, ['Sem representação parlamentar:']));
      partidos.forEach((partido, i) => {
        const separador = i === 0 ? ' ' : i === partidos.length - 1 ? ' e ' : ', ';
        semRepresentacao.appendChild(document.createTextNode(separador));
        semRepresentacao.appendChild(
          NLK.criar('span', { class: 'item-partido' }, [NLK.criarBolinha(partido.cor), partido.rotulo])
        );
      });
      semRepresentacao.appendChild(document.createTextNode('.'));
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

    // rato destaca ao passar, toque fixa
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
      if (estado.fixado === null) return;
      if (contentorHemiciclo.contains(e.target) || tabela.contains(e.target)) return;
      estado.fixado = null;
      aplicar();
    });

    ligarPonteiro(hemiciclo.svg, (alvo) => alvo.getAttribute('data-partido'));
    ligarPonteiro(corpo, idDaLinha);

    // teclado: focar uma linha destaca o partido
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
      resumoAtual = resumo;

      entradas[indice].checked = true;
      NLK.centrarChip(seletor, entradas[indice]);
      titulo.textContent = 'Legislatura ' + resumo.legislatura.rotulo;
      legenda.hidden = resumo.anterior === null;
      legenda.textContent = resumo.anterior ? 'Variação face a ' + resumo.anterior.rotulo + '.' : '';

      hemiciclo.definir(Object.assign(NLK.dadosDoHemiciclo(resumo), NLK.ajustesDoParlamento(resumo)));
      tabela.classList.toggle('sem-variacao', resumo.anterior === null);
      construirTabela(resumo.hemiciclo);
      mostrarSemLugares(resumo.semLugares);
      aplicar();
    }

    // Endereço partilhável: a mais recente fica sem #

    function indiceDoEndereco() {
      const encontrada = legislaturas.findIndex((legislatura) => legislatura.id === NLK.lerEndereco());
      return encontrada >= 0 ? encontrada : ultimo;
    }

    function guardarEndereco() {
      NLK.guardarEndereco(estado.indice === ultimo ? '' : legislaturas[estado.indice].id);
    }

    selecionar(indiceDoEndereco());
    guardarEndereco();

    window.addEventListener('hashchange', () => {
      const indice = indiceDoEndereco();
      if (indice !== estado.indice) selecionar(indice);
    });
  }
})(window.NLK);
