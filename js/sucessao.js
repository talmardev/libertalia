'use strict';

// Linha de sucessão, por baixo da árvore
(function (NLK) {
  function criarAno(pessoa) {
    return NLK.criar('span', { class: 'sucessao-ano' }, ['n. ' + pessoa.nasc]);
  }

  // etiqueta CE, por extenso para leitores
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

  // destaque: id da pessoa a realçar
  function criarLinha(pessoa, destaque) {
    const nova = pessoa.id === destaque;
    const classe = 'sucessao-linha' + (pessoa.papel === 'herdeiro' ? ' sucessao-herdeiro' : '') + (nova ? ' sucessao-nova' : '');
    return NLK.criar('li', { class: classe }, [
      NLK.criar('span', { class: 'sucessao-posicao' }, [
        NLK.criar('span', { class: 'so-leitor' }, ['Posição ']),
        String(pessoa.posicao),
      ]),
      NLK.criar('span', { class: 'sucessao-nome' }, [
        pessoa.nomeCompleto,
        nova ? NLK.criar('span', { class: 'sucessao-etiqueta' }, ['Novo']) : null,
      ]),
      criarAno(pessoa),
      criarCe(pessoa),
    ]);
  }

  function criarGrupo(grupo, destaque) {
    return NLK.criar('div', { class: 'sucessao-grupo' }, [
      NLK.criar('h3', { class: 'sucessao-grupo-titulo' }, [grupo.titulo]),
      NLK.criar('ol', { class: 'sucessao-lista', role: 'list' }, grupo.pessoas.map((pessoa) => criarLinha(pessoa, destaque))),
    ]);
  }

  // Legenda com os desenhos da lista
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

  // opcoes.destaque: pessoa realçada pelo simulador
  NLK.criarSucessao = (contentor, familia, opcoes) => {
    const sucessao = familia.sucessao;
    const destaque = opcoes ? opcoes.destaque : null;
    contentor.textContent = '';
    [
      sucessao.rei ? criarRei(sucessao.rei) : null,
      NLK.criar('div', { class: 'sucessao-grupos' }, sucessao.grupos.map((grupo) => criarGrupo(grupo, destaque))),
      criarLegenda(),
    ].forEach((no) => {
      if (no) contentor.appendChild(no);
    });
  };
})(window.NLK);
