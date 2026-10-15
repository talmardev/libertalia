'use strict';

// Lista da linha de sucessão, por baixo da árvore: o Rei e, por grupos, a posição, o nome, o ano
// de nascimento e se é Conselheiro de Estado. Vem dos mesmos dados da árvore.
(function (NLK) {
  function criarAno(pessoa) {
    return NLK.criar('span', { class: 'sucessao-ano' }, ['n. ' + pessoa.nasc]);
  }

  // Etiqueta "CE", com o texto por extenso para os leitores de ecrã. Quem não é conselheiro fica sem ela.
  function criarCe(pessoa) {
    if (!pessoa.ce) return null;
    return NLK.criar('span', { class: 'sucessao-ce' }, [
      NLK.criar('span', { 'aria-hidden': 'true' }, ['CE']),
      NLK.criar('span', { class: 'so-leitor' }, [NLK.conselheiroDe(pessoa)]),
    ]);
  }

  function criarRei(rei) {
    const coroa = NLK.criarIconeCoroa(rei.papel);
    return NLK.criar('div', { class: 'sucessao-rei' }, [
      coroa ? NLK.criar('span', { class: 'sucessao-coroa' }, [coroa]) : null,
      NLK.criar('span', { class: 'sucessao-rei-nome' }, [
        NLK.criar('span', { class: 'sucessao-rotulo' }, [rei.sexo === 'f' ? 'Rainha' : 'Rei']),
        NLK.criar('span', { class: 'sucessao-rei-titulo' }, [rei.nomeCompleto]),
      ]),
      criarAno(rei),
      criarCe(rei),
    ]);
  }

  function criarLinha(pessoa) {
    return NLK.criar('li', { class: 'sucessao-linha' + (pessoa.papel === 'herdeiro' ? ' sucessao-herdeiro' : '') }, [
      NLK.criar('span', { class: 'sucessao-posicao' }, [
        NLK.criar('span', { class: 'so-leitor' }, ['Posição ']),
        String(pessoa.posicao),
      ]),
      NLK.criar('span', { class: 'sucessao-nome' }, [pessoa.nomeCompleto]),
      criarAno(pessoa),
      criarCe(pessoa),
    ]);
  }

  function criarGrupo(grupo) {
    return NLK.criar('div', { class: 'sucessao-grupo' }, [
      NLK.criar('h3', { class: 'sucessao-grupo-titulo' }, [grupo.titulo]),
      NLK.criar('ol', { class: 'sucessao-lista', role: 'list' }, grupo.pessoas.map(criarLinha)),
    ]);
  }

  // Legenda com os mesmos desenhos da lista: o ano de nascimento e a etiqueta CE.
  function criarLegenda() {
    return NLK.criar('p', { class: 'sucessao-legenda' }, [
      NLK.criar('span', { class: 'sucessao-legenda-item' }, [
        NLK.criar('span', { class: 'sucessao-ano' }, ['n. ####']),
        'ano de nascimento',
      ]),
      NLK.criar('span', { class: 'sucessao-legenda-item' }, [
        NLK.criar('span', { class: 'sucessao-ce' }, ['CE']),
        'Conselheiro(a) de Estado',
      ]),
    ]);
  }

  NLK.criarSucessao = (contentor, familia) => {
    const sucessao = familia.sucessao;
    contentor.textContent = '';
    [
      sucessao.rei ? criarRei(sucessao.rei) : null,
      NLK.criar('div', { class: 'sucessao-grupos' }, sucessao.grupos.map(criarGrupo)),
      criarLegenda(),
    ].forEach((no) => {
      if (no) contentor.appendChild(no);
    });
  };
})(window.NLK);
