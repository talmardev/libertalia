'use strict';

(function (NLK) {
  const principal = document.getElementById('conteudo');
  const carregamento = NLK.iniciarCarregamento(principal);

  NLK.carregarAssembleia()
    .then((modelo) => {
      NLK.concluirCarregamento(principal, carregamento, modelo.avisos, modelo.notas);
      iniciar(modelo);
    })
    .catch((erro) => NLK.mostrarFalha(principal, carregamento, erro));

  function iniciar(modelo) {
    const ultimo = modelo.legislaturas.length - 1;

    const seletor = document.getElementById('seletor');
    const titulo = document.getElementById('titulo-legislatura');
    const legenda = document.getElementById('legenda-variacao');
    const tabela = document.getElementById('tabela-partidos');
    const corpo = document.getElementById('corpo-tabela');
    const semRepresentacao = document.getElementById('sem-representacao');
    const legendaGoverno = document.getElementById('legenda-governo');
    const hemiciclo = NLK.criarHemiciclo(document.getElementById('hemiciclo'));

    // legislatura à vista (a que se descarrega)
    let resumoAtual = null;
    NLK.criarBotaoDescarregar(
      document.getElementById('hemiciclo').closest('.cartao'),
      'Descarregar a legislatura em PNG',
      () => NLK.descarregarHemiciclo(resumoAtual)
    );

    // hover (rato) e fixado (toque)
    const estado = { indice: -1, hover: null, fixado: null };
    const entradas = [];
    let linhas = {};
    let ultimoPonteiro = 'mouse';

    // Formatação

    // espaço fixo antes do %, sem quebrar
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

    // mantém a escolha visível no seletor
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

    // acrescenta "A, B e C" com bolinhas
    function acrescentarPartidos(elemento, partidos) {
      partidos.forEach((partido, i) => {
        const separador = i === 0 ? ' ' : i === partidos.length - 1 ? ' e ' : ', ';
        elemento.appendChild(document.createTextNode(separador));
        elemento.appendChild(
          NLK.criar('span', { class: 'item-partido' }, [bolinha(partido.cor), partido.rotulo])
        );
      });
    }

    // lista corrida de partidos sem lugares
    function construirSemRepresentacao(partidos) {
      semRepresentacao.textContent = '';
      semRepresentacao.hidden = partidos.length === 0;
      if (partidos.length === 0) return;
      semRepresentacao.appendChild(NLK.criar('strong', {}, ['Sem representação parlamentar:']));
      acrescentarPartidos(semRepresentacao, partidos);
      semRepresentacao.appendChild(document.createTextNode('.'));
    }

    // legenda do governo (escondida sem governo)
    function construirGoverno(governo) {
      legendaGoverno.textContent = '';
      legendaGoverno.hidden = governo === null;
      if (governo === null) return;
      legendaGoverno.appendChild(NLK.criar('span', { class: 'governo-amostra', 'aria-hidden': 'true' }));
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
      resumoAtual = resumo;

      entradas[indice].checked = true;
      centrarChip(entradas[indice]);
      titulo.textContent = resumo.legislatura.titulo;

      hemiciclo.definir(NLK.dadosDoHemiciclo(resumo));
      construirGoverno(resumo.governo);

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
        // file:// pode não deixar mudar o endereço
      }
    }

    window.addEventListener('hashchange', () => {
      const indice = indiceDoHash();
      if (indice >= 0 && indice !== estado.indice) selecionar(indice);
    });

    const inicial = indiceDoHash();
    selecionar(inicial >= 0 ? inicial : ultimo);
  }
})(window.NLK);
