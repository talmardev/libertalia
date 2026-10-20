'use strict';

// Controlador da ASAF: separadores, seletores e tabelas
(function (NLK) {
  const principal = document.getElementById('conteudo');
  const carregamento = NLK.iniciarCarregamento(principal);

  NLK.carregarAsaf()
    .then((modelo) => {
      NLK.concluirCarregamento(principal, carregamento, modelo.avisos, modelo.notas);
      iniciar(modelo);
    })
    .catch((erro) => NLK.mostrarFalha(principal, carregamento, erro));

  // Dados de terceiros: sempre texto, nunca HTML
  function iniciar(modelo) {
    const MARGEM_TOPO = 12; // sem maioria, pouco espaço por cima

    const porId = (id) => document.getElementById(id);
    const hemicicloVotos = NLK.criarHemiciclo(porId('hemiciclo-votos'), { margemTopo: MARGEM_TOPO });
    const hemicicloDeputados = NLK.criarHemiciclo(porId('hemiciclo-deputados'), { margemTopo: MARGEM_TOPO });

    // Formatação

    function bolinha(cor) {
      return NLK.criar('span', { class: 'bolinha', estilo: { backgroundColor: cor } });
    }

    // Célula numérica: o zero fica esmaecido.
    function numero(n) {
      return NLK.criar('td', { class: n === 0 ? 'zero' : null }, [NLK.formatarInteiro(n)]);
    }

    // voto do partido: bolinha e nome
    function celulaVotoDoPartido(voto) {
      return NLK.criar('td', { class: 'col-voto' }, [
        NLK.criar('span', { class: 'voto-par' }, [bolinha(voto.cor), NLK.criar('span', {}, [voto.nome])]),
      ]);
    }

    // Bolinha e número (nome só em ecrã estreito)
    function parDeVoto(cor, nome, n) {
      return NLK.criar('span', { class: n === 0 ? 'voto-par zero' : 'voto-par', title: nome }, [
        bolinha(cor),
        NLK.criar('span', { class: 'voto-n' }, [NLK.formatarInteiro(n)]),
        NLK.criar('span', { class: 'voto-nome' }, [nome]),
      ]);
    }

    // Votos da nação ou do total
    function celulaVotosDaNacao(contagens, comFalta) {
      const pares = NLK.votosAsaf.map((v) => parDeVoto(v.cor, v.nome, contagens[v.codigo]));
      if (comFalta) pares.push(parDeVoto(NLK.corFaltaAsaf, 'Em falta', contagens.faltam));
      return NLK.criar('td', { class: 'col-voto' }, pares);
    }

    // destaque partilhado entre hemiciclo, tabela e legenda

    const dica = NLK.criarDicaFixar();

    // Seleção: partidos a destacar e nome do centro
    function selecaoDoPartido(id) {
      return { chave: 'p:' + id, ids: [id], rotulo: null };
    }

    function selecaoDaNacao(nacao) {
      return { chave: 'n:' + nacao.nacao, ids: nacao.ids, rotulo: nacao.nacao };
    }

    function selecaoDaAlianca(alianca) {
      return { chave: 'a:' + alianca.sigla, ids: alianca.ids, rotulo: 'Aliança ' + alianca.sigla };
    }

    // listas: corpo da tabela e legenda
    function criarDestaque(hemiciclo, listas) {
      // porFoco: veio do teclado, sai com o foco
      const estado = { hover: null, fixado: null, porFoco: false };
      const registo = new Map(); // chave -> seleção
      const doLugar = new Map(); // id do partido -> seleção do seu lugar

      const chaveDe = (selecao) => (selecao ? selecao.chave : null);

      function aplicar() {
        // Fixado manda sobre o rato; teclado sobre tudo
        const fixadoManda = estado.fixado !== null && !(estado.porFoco && estado.hover !== null);
        const selecao = fixadoManda ? estado.fixado : estado.hover;
        const chave = chaveDe(selecao);
        hemiciclo.destacar(selecao ? selecao.ids : null, selecao ? selecao.rotulo : null);
        listas.forEach((lista) => {
          lista.querySelectorAll('[data-destaque]').forEach((item) => {
            item.classList.toggle('destaque', item.getAttribute('data-destaque') === chave);
          });
        });
      }

      function apontar(selecao, porFoco) {
        estado.porFoco = porFoco === true;
        if (chaveDe(selecao) === chaveDe(estado.hover)) return;
        estado.hover = selecao;
        aplicar();
      }

      function alternarFixado(selecao) {
        estado.fixado = selecao === null || chaveDe(selecao) === chaveDe(estado.fixado) ? null : selecao;
        aplicar();
      }

      function selecaoDoItem(alvo) {
        const item = alvo.closest('[data-destaque]');
        return (item && registo.get(item.getAttribute('data-destaque'))) || null;
      }

      // lugar destaca a seleção do seu partido
      function selecaoDoLugar(alvo) {
        const id = alvo.getAttribute('data-partido');
        return id ? doLugar.get(id) || selecaoDoPartido(id) : null;
      }

      // comDica: as listas ensinam que o clique fixa
      function ligarPonteiro(elemento, obterSelecao, comDica) {
        elemento.addEventListener('pointerover', (e) => {
          if (e.pointerType !== 'mouse') return;
          const selecao = obterSelecao(e.target);
          apontar(selecao);
          if (comDica) dica.apontar(selecao ? e.target.closest('[data-destaque]') : null, selecao && selecao.chave);
        });
        elemento.addEventListener('pointerleave', (e) => {
          if (e.pointerType !== 'mouse') return;
          apontar(null);
          if (comDica) dica.sair();
        });
        // Só cliques a sério (detail 0 é teclado)
        elemento.addEventListener('click', (e) => {
          if (e.detail <= 0) return;
          const selecao = obterSelecao(e.target);
          if (selecao) dica.aprender(selecao.chave);
          alternarFixado(selecao);
        });
      }

      ligarPonteiro(hemiciclo.svg, selecaoDoLugar, false);
      listas.forEach((lista) => {
        ligarPonteiro(lista, selecaoDoItem, true);
        // teclado: focar um item destaca-o
        lista.addEventListener('focusin', (e) => {
          if (e.target.matches(':focus-visible')) apontar(selecaoDoItem(e.target), true);
        });
        lista.addEventListener('focusout', () => {
          if (estado.porFoco) apontar(null);
        });
      });

      document.addEventListener('click', (e) => {
        if (estado.fixado !== null && !e.target.closest('.hemiciclo, .tabela-asaf, .legenda-aliancas')) {
          estado.fixado = null;
          aplicar();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && estado.fixado !== null) {
          estado.fixado = null;
          aplicar();
        }
      });

      return {
        // Regista a seleção e devolve a chave
        registar(selecao) {
          registo.set(selecao.chave, selecao);
          return selecao.chave;
        },
        // lugares destacam a aliança (Deputados) ou o partido
        definirLugares(selecoes) {
          doLugar.clear();
          selecoes.forEach((selecao) => {
            registo.set(selecao.chave, selecao);
            selecao.ids.forEach((id) => doLugar.set(id, selecao));
          });
        },
        limpar() {
          dica.esconder();
          estado.hover = null;
          estado.fixado = null;
          estado.porFoco = false;
          aplicar();
        },
      };
    }

    const destaqueVotos = criarDestaque(hemicicloVotos, [porId('corpo-votos')]);
    const destaqueDeputados = criarDestaque(hemicicloDeputados, [porId('corpo-deputados'), porId('legenda-aliancas')]);

    // Seletores (botões redondos de escolha única)

    function criarChips(contentor, nome, itens, aoMudar) {
      contentor.textContent = '';
      return itens.map((item) => {
        const entrada = NLK.criar('input', { type: 'radio', name: nome, value: item.id });
        entrada.addEventListener('change', () => aoMudar(item));
        contentor.appendChild(NLK.criar('label', { class: 'chip' }, [entrada, NLK.criar('span', {}, [item.texto])]));
        return entrada;
      });
    }

    // Seletor com scroll: mantém a escolha visível
    function centrarChip(contentor, entrada) {
      if (contentor.scrollWidth <= contentor.clientWidth) return;
      const chip = entrada.parentElement;
      contentor.scrollLeft = chip.offsetLeft - (contentor.clientWidth - chip.offsetWidth) / 2;
    }

    // tabelas: nação que abre nos partidos

    function alternarNacao(botao, filhas, abrir) {
      botao.setAttribute('aria-expanded', String(abrir));
      filhas.forEach((tr) => {
        tr.hidden = !abrir;
      });
    }

    // Chave: seleção que a linha destaca
    function linhaDaNacao(nome, chave, celulas, filhas) {
      const botao = NLK.criar('button', { type: 'button', class: 'nacao-botao', 'aria-expanded': 'false' }, [nome]);
      botao.addEventListener('click', () => alternarNacao(botao, filhas, botao.getAttribute('aria-expanded') !== 'true'));
      return NLK.criar(
        'tr',
        { class: 'linha-nacao', 'data-destaque': chave },
        [NLK.criar('td', { class: 'col-nome' }, [botao])].concat(celulas)
      );
    }

    // voto: texto visível só em ecrãs estreitos
    function linhaDoPartido(chave, partido, cor, celulas, voto) {
      return NLK.criar(
        'tr',
        { class: 'linha-partido', tabindex: '0', hidden: '', 'data-destaque': chave },
        [
          NLK.criar('td', { class: 'col-nome' }, [
            NLK.criar('span', { class: 'partido-nome' }, [
              bolinha(cor),
              partido.sigla,
              NLK.criar('span', { class: 'sigla' }, [partido.alianca]),
              voto ? NLK.criar('span', { class: 'partido-voto' }, [voto]) : null,
            ]),
          ]),
        ].concat(celulas)
      );
    }

    function preencherCorpo(corpo, nacoes, criarNacao) {
      corpo.textContent = '';
      nacoes.forEach((nacao) => {
        const { nacaoTr, partidosTr } = criarNacao(nacao);
        corpo.appendChild(nacaoTr);
        partidosTr.forEach((tr) => corpo.appendChild(tr));
      });
    }

    // Votações

    const grupos = [];
    modelo.votacoes.forEach((v) => {
      const id = v.legislatura + '.' + v.votacao;
      let grupo = grupos.find((g) => g.id === id);
      if (!grupo) {
        grupo = { id, legislatura: v.legislatura, numero: v.votacao, propostas: [] };
        grupos.push(grupo);
      }
      grupo.propostas.push(v);
    });
    const variasLegislaturas = modelo.legislaturas.length > 1;
    grupos.forEach((g) => {
      g.texto = (variasLegislaturas ? g.legislatura + ' · ' : '') + 'Quinzena ' + g.numero;
    });

    const seletorVotacao = porId('seletor-votacao');
    const seletorProposta = porId('seletor-proposta');
    const entradasGrupo = criarChips(
      seletorVotacao,
      'votacao',
      grupos.map((g) => ({ id: g.id, texto: g.texto, grupo: g })),
      (item) => mostrarProposta(item.grupo.propostas[0])
    );
    let grupoAtual = null;
    let entradasProposta = [];
    let votacaoAtual = null;

    // Botão descarrega a votação à vista
    NLK.criarBotaoDescarregar(porId('titulo-proposta').closest('.cartao'), 'Descarregar a votação em PNG', () =>
      NLK.descarregarVotacaoAsaf(NLK.resumirVotacaoAsaf(modelo, votacaoAtual))
    );

    function construirEstado(resumo) {
      const caixa = porId('estado-votacao');
      const estado = NLK.descreverEstadoAsaf(resumo);
      caixa.textContent = '';
      caixa.appendChild(NLK.criar('span', { class: 'selo selo-' + resumo.estado }, [estado.rotulo]));
      caixa.appendChild(NLK.criar('span', {}, [estado.texto]));
    }

    function itemLegenda(cor, nome, n, atributos) {
      return NLK.criar('li', atributos, [bolinha(cor), NLK.criar('span', {}, [nome]), NLK.criar('strong', {}, [NLK.formatarInteiro(n)])]);
    }

    function construirLegendaVotos(resumo) {
      const lista = porId('legenda-votos');
      lista.textContent = '';
      NLK.legendaDosVotosAsaf(resumo).forEach((item) => lista.appendChild(itemLegenda(item.cor, item.nome, item.lugares)));
    }

    function construirTexto(votacao) {
      const caixa = porId('texto-proposta');
      const detalhes = porId('proposta');
      const paragrafos = votacao.descricao.split(/\n{2,}/).map((p) => p.trim()).filter((p) => p !== '');
      caixa.textContent = '';
      paragrafos.forEach((p) => caixa.appendChild(NLK.criar('p', {}, [p])));
      detalhes.hidden = paragrafos.length === 0;
      detalhes.open = false;
    }

    // barra com a proporção dos votos
    function celulaBarra(nacao) {
      const segmentos = NLK.votosAsaf
        .map((v) => ({ cor: v.cor, n: nacao[v.codigo] }))
        .concat([{ cor: NLK.corFaltaAsaf, n: nacao.faltam }])
        .filter((s) => s.n > 0);
      return NLK.criar('td', { class: 'col-barra', 'aria-hidden': 'true' }, [
        NLK.criar(
          'div',
          { class: 'barra-votos' },
          segmentos.map((s) => NLK.criar('span', { estilo: { width: (s.n / nacao.lugares) * 100 + '%', backgroundColor: s.cor } }))
        ),
      ]);
    }

    function construirTabelaVotos(resumo) {
      const t = resumo.totais;
      const comFalta = t.faltam > 0;

      preencherCorpo(porId('corpo-votos'), resumo.porNacao, (nacao) => {
        const partidosTr = nacao.partidos.map((l) =>
          linhaDoPartido(destaqueVotos.registar(selecaoDoPartido(l.partido.id)), l.partido, l.voto.cor, [
            numero(l.lugares),
            celulaVotoDoPartido(l.voto),
            NLK.criar('td', { class: 'col-barra' }),
          ], l.voto.nome)
        );
        const nacaoTr = linhaDaNacao(
          nacao.nacao,
          destaqueVotos.registar(selecaoDaNacao(nacao)),
          [numero(nacao.lugares), celulaVotosDaNacao(nacao, comFalta), celulaBarra(nacao)],
          partidosTr
        );
        return { nacaoTr, partidosTr };
      });

      const rodape = porId('rodape-votos');
      rodape.textContent = '';
      rodape.appendChild(
        NLK.criar('tr', {}, [
          NLK.criar('td', { class: 'col-nome' }, ['Total']),
          numero(t.total),
          celulaVotosDaNacao(t, comFalta),
          NLK.criar('td', { class: 'col-barra' }),
        ])
      );
    }

    function mostrarProposta(votacao) {
      const grupo = grupos.find((g) => g.propostas.indexOf(votacao) >= 0);
      if (grupo !== grupoAtual) {
        grupoAtual = grupo;
        entradasProposta = criarChips(
          seletorProposta,
          'proposta',
          grupo.propostas.map((p) => ({ id: p.id, texto: p.id, votacao: p })),
          (item) => mostrarProposta(item.votacao)
        );
      }
      porId('caixa-votacao').hidden = grupos.length < 2;
      porId('caixa-proposta').hidden = grupo.propostas.length < 2;
      const entradaGrupo = entradasGrupo[grupos.indexOf(grupo)];
      const entradaProposta = entradasProposta[grupo.propostas.indexOf(votacao)];
      entradaGrupo.checked = true;
      entradaProposta.checked = true;
      centrarChip(seletorVotacao, entradaGrupo);
      centrarChip(seletorProposta, entradaProposta);

      votacaoAtual = votacao;
      const resumo = NLK.resumirVotacaoAsaf(modelo, votacao);
      porId('titulo-proposta').textContent = votacao.titulo;
      porId('meta-proposta').textContent = NLK.descreverVotacaoAsaf(votacao);
      construirEstado(resumo);
      hemicicloVotos.definir(NLK.dadosDaVotacaoAsaf(resumo));
      destaqueVotos.limpar();
      construirLegendaVotos(resumo);
      construirTexto(votacao);
      construirTabelaVotos(resumo);
      guardarHash(votacao.id.toLowerCase());
    }

    // Deputados

    const seletorLegislatura = porId('seletor-legislatura');
    const entradasLegislatura = criarChips(
      seletorLegislatura,
      'legislatura',
      modelo.legislaturas.map((l) => ({ id: l.id, texto: l.titulo })),
      (item) => mostrarDeputados(item.id)
    );
    porId('caixa-legislatura').hidden = modelo.legislaturas.length < 2;
    let legislaturaAtual = null;

    // Botão descarrega a legislatura à vista
    NLK.criarBotaoDescarregar(porId('titulo-deputados').closest('.cartao'), 'Descarregar os deputados em PNG', () =>
      NLK.descarregarDeputadosAsaf(NLK.resumirDeputadosAsaf(modelo, legislaturaAtual))
    );

    function construirLegendaAliancas(resumo) {
      const lista = porId('legenda-aliancas');
      lista.textContent = '';
      resumo.aliancas.forEach((a) =>
        lista.appendChild(itemLegenda(a.cor, a.sigla, a.lugares, { 'data-destaque': selecaoDaAlianca(a).chave, tabindex: '0' }))
      );
    }

    function construirTabelaDeputados(resumo) {
      preencherCorpo(porId('corpo-deputados'), resumo.porNacao, (nacao) => {
        const partidosTr = nacao.partidos.map((l) =>
          linhaDoPartido(destaqueDeputados.registar(selecaoDoPartido(l.partido.id)), l.partido, l.partido.cor, [numero(l.lugares)])
        );
        const nacaoTr = linhaDaNacao(
          nacao.nacao,
          destaqueDeputados.registar(selecaoDaNacao(nacao)),
          [numero(nacao.lugares)],
          partidosTr
        );
        return { nacaoTr, partidosTr };
      });

      const rodape = porId('rodape-deputados');
      rodape.textContent = '';
      rodape.appendChild(NLK.criar('tr', {}, [NLK.criar('td', { class: 'col-nome' }, ['Total']), numero(resumo.total)]));
    }

    function mostrarDeputados(idLegislatura) {
      const indice = modelo.legislaturas.findIndex((l) => l.id === idLegislatura);
      legislaturaAtual = idLegislatura;
      entradasLegislatura[indice].checked = true;
      centrarChip(seletorLegislatura, entradasLegislatura[indice]);
      const resumo = NLK.resumirDeputadosAsaf(modelo, idLegislatura);
      porId('titulo-deputados').textContent = resumo.legislatura.titulo;
      hemicicloDeputados.definir(NLK.dadosDosDeputadosAsaf(resumo));
      destaqueDeputados.limpar();
      destaqueDeputados.definirLugares(resumo.aliancas.map(selecaoDaAlianca));
      construirLegendaAliancas(resumo);
      construirTabelaDeputados(resumo);
    }

    // Separadores

    const abas = {
      deputados: { separador: porId('separador-deputados'), painel: porId('painel-deputados') },
      votacoes: { separador: porId('separador-votacoes'), painel: porId('painel-votacoes') },
    };
    let abaAtual = null;

    function mostrarAba(nome, comFoco) {
      // abriu nos deputados: ainda sem proposta
      if (nome === 'votacoes' && votacaoAtual === null) mostrarProposta(modelo.votacoes[modelo.votacoes.length - 1]);
      abaAtual = nome;
      dica.esconder();
      Object.keys(abas).forEach((chave) => {
        const ativa = chave === nome;
        abas[chave].separador.setAttribute('aria-selected', String(ativa));
        abas[chave].separador.tabIndex = ativa ? 0 : -1;
        abas[chave].painel.hidden = !ativa;
      });
      if (comFoco) abas[nome].separador.focus();
      guardarHash(nome === 'deputados' ? 'deputados' : votacaoAtual ? votacaoAtual.id.toLowerCase() : 'votacoes');
    }

    Object.keys(abas).forEach((chave) => {
      abas[chave].separador.addEventListener('click', () => mostrarAba(chave, false));
      abas[chave].separador.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        mostrarAba(chave === 'votacoes' ? 'deputados' : 'votacoes', true);
      });
    });

    // Endereço partilhável: asaf.html#deputados, #votacoes ou #i.2.3 (uma proposta)

    function guardarHash(texto) {
      try {
        history.replaceState(null, '', '#' + texto);
      } catch (erro) {
        // file:// pode não deixar mudar o endereço
      }
    }

    function lerHash() {
      try {
        return decodeURIComponent(location.hash.replace(/^#/, '')).toLowerCase();
      } catch (erro) {
        return '';
      }
    }

    function aplicarHash() {
      const hash = lerHash();
      const pedida = modelo.votacoes.find((v) => v.id.toLowerCase() === hash);
      // por omissão abre nos deputados
      if (modelo.votacoes.length === 0 || (!pedida && hash !== 'votacoes')) {
        mostrarAba('deputados', false);
      } else {
        mostrarProposta(pedida || modelo.votacoes[modelo.votacoes.length - 1]);
        mostrarAba('votacoes', false);
      }
    }

    window.addEventListener('hashchange', () => {
      const hash = lerHash();
      const atual = abaAtual === 'deputados' ? 'deputados' : votacaoAtual ? votacaoAtual.id.toLowerCase() : '';
      if (hash !== atual) aplicarHash();
    });

    mostrarDeputados(modelo.legislaturas[modelo.legislaturas.length - 1].id);
    if (modelo.votacoes.length === 0) abas.votacoes.separador.hidden = true;
    aplicarHash();
  }
})(window.NLK);
