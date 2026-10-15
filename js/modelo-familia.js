'use strict';

// Modelo da Família Real: liga as pessoas às uniões, dá a cada uma o título mais alto que tem
// e prepara os textos do cartão e da ficha.
(function (NLK) {
  // Títulos de cortesia, do mais alto para o mais baixo. Só o do monarca leva o nome.
  const TITULOS = {
    monarca: { m: 'Sua Majestade o Rei', f: 'Sua Majestade a Rainha' },
    consorte: { m: 'Sua Majestade o Consorte', f: 'Sua Majestade a Rainha Consorte' },
    herdeiro: { m: 'Sua Alteza o Príncipe Herdeiro', f: 'Sua Alteza a Princesa Herdeira' },
    herdeiroConsorte: { m: 'Sua Alteza o Herdeiro Consorte', f: 'Sua Alteza a Herdeira Consorte' },
    principe: { m: 'Sua Alteza o Príncipe', f: 'Sua Alteza a Princesa' },
  };
  const ORDEM_TITULOS = ['monarca', 'consorte', 'herdeiro', 'herdeiroConsorte', 'principe'];

  function carregarFamilia(dados) {
    const porId = {};
    const pessoas = dados.pessoas.map((dado) => {
      const pessoa = Object.assign({}, dado, {
        nomeCompleto: dado.nome.join(' '),
        conjuges: [],
        filhos: [],
        pais: [],
        reinado: null,
        posicao: null,
        ce: null,
      });
      porId[pessoa.id] = pessoa;
      return pessoa;
    });

    function obter(id) {
      const pessoa = porId[id];
      if (!pessoa) throw new Error('Família Real: pessoa desconhecida "' + id + '"');
      return pessoa;
    }

    const unioes = dados.unioes.map((dado) => {
      const uniao = {
        conjuges: dado.conjuges.map(obter),
        ano: dado.ano === undefined ? null : dado.ano,
        filhos: (dado.filhos || []).map(obter),
      };
      uniao.conjuges.forEach((conjuge) => {
        uniao.conjuges.forEach((outro) => {
          if (outro !== conjuge) conjuge.conjuges.push(outro);
        });
        uniao.filhos.forEach((filho) => conjuge.filhos.push(filho));
      });
      uniao.filhos.forEach((filho) => uniao.conjuges.forEach((pai) => filho.pais.push(pai)));
      return uniao;
    });

    dados.reinados.forEach((reinado) => {
      obter(reinado.pessoa).reinado = { nome: reinado.nome, inicio: reinado.inicio, fim: reinado.fim };
    });

    dados.lista.forEach((entrada) => {
      const pessoa = obter(entrada.pessoa);
      pessoa.posicao = entrada.posicao;
      pessoa.ce = entrada.ce;
    });

    // O título é o mais alto de todos os que a pessoa tem, e não o que tem agora.
    pessoas.forEach((pessoa) => {
      const papeis = [];
      if (pessoa.reinado) papeis.push('monarca');
      if (pessoa.conjuges.some((conjuge) => conjuge.reinado)) papeis.push('consorte');
      if (pessoa.posicao === 1) papeis.push('herdeiro');
      if (pessoa.conjuges.some((conjuge) => conjuge.posicao === 1)) papeis.push('herdeiroConsorte');
      papeis.push('principe');
      pessoa.papel = ORDEM_TITULOS.find((papel) => papeis.indexOf(papel) >= 0);
      pessoa.titulo =
        TITULOS[pessoa.papel][pessoa.sexo] + (pessoa.papel === 'monarca' ? ' ' + pessoa.reinado.nome : '');
    });

    return { pessoas, porId, unioes };
  }

  function anosDoReinado(reinado) {
    return reinado.inicio + '-' + (reinado.fim === null ? 'atualidade' : reinado.fim);
  }

  // Datas do cartão: "1895-1947", ou "n. 1955" para quem ainda vive.
  function datasDoCartao(pessoa) {
    return pessoa.morte === null ? 'n. ' + pessoa.nasc : pessoa.nasc + '-' + pessoa.morte;
  }

  // Texto lido pelos leitores de ecrã em cada cartão.
  function etiquetaDaPessoa(pessoa) {
    const vida = pessoa.morte === null ? 'nasceu em ' + pessoa.nasc : pessoa.nasc + ' a ' + pessoa.morte;
    return pessoa.nomeCompleto + ', ' + pessoa.titulo + ', ' + vida;
  }

  // Conteúdo da ficha: nome, título mais alto e as linhas que se aplicam a esta pessoa.
  function fichaDaPessoa(pessoa) {
    const linhas = [{ rotulo: 'Nascimento', valor: pessoa.nasc + ', em ' + pessoa.local }];
    if (pessoa.morte !== null) linhas.push({ rotulo: 'Falecimento', valor: String(pessoa.morte) });
    if (pessoa.reinado) linhas.push({ rotulo: 'Reinado', valor: anosDoReinado(pessoa.reinado) });
    if (pessoa.posicao !== null) {
      linhas.push({ rotulo: 'Linha de sucessão', valor: pessoa.posicao + '.ª posição' });
    }
    if (pessoa.ce !== null) {
      linhas.push({
        rotulo: pessoa.sexo === 'f' ? 'Conselheira de Estado' : 'Conselheiro de Estado',
        valor: pessoa.ce ? 'Sim' : 'Não',
      });
    }
    return { nome: pessoa.nomeCompleto, titulo: pessoa.titulo, papel: pessoa.papel, linhas };
  }

  NLK.carregarFamilia = carregarFamilia;
  NLK.datasDoCartao = datasDoCartao;
  NLK.etiquetaDaPessoa = etiquetaDaPessoa;
  NLK.fichaDaPessoa = fichaDaPessoa;
})(window.NLK);
