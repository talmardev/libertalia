'use strict';

// Liga pessoas, calcula títulos e prepara textos
(function (NLK) {
  // títulos do mais alto ao mais baixo
  const TITULOS = {
    monarca: { m: 'Sua Majestade o Rei', f: 'Sua Majestade a Rainha' },
    consorte: { m: 'Sua Majestade o Consorte', f: 'Sua Majestade a Rainha Consorte' },
    herdeiro: { m: 'Sua Alteza o Príncipe Herdeiro', f: 'Sua Alteza a Princesa Herdeira' },
    herdeiroConsorte: { m: 'Sua Alteza o Herdeiro Consorte', f: 'Sua Alteza a Herdeira Consorte' },
    heranca: { m: 'Sua Alteza o Príncipe da Herança', f: 'Sua Alteza a Princesa da Herança' },
    principe: { m: 'Sua Alteza o Príncipe', f: 'Sua Alteza a Princesa' },
  };
  const ORDEM_TITULOS = ['monarca', 'consorte', 'herdeiro', 'herdeiroConsorte', 'heranca', 'principe'];

  // o mais velho (empate: o primeiro)
  function maisVelho(pessoas) {
    return pessoas.reduce((a, b) => (b.nasc < a.nasc ? b : a));
  }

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
        ultimo: false,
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

    // lista de sucessão, Rei à parte
    const sucessao = { rei: null, grupos: dados.gruposDaLista.map((titulo) => ({ titulo, pessoas: [] })) };
    dados.lista.forEach((entrada) => {
      const pessoa = obter(entrada.pessoa);
      pessoa.posicao = entrada.posicao;
      pessoa.ce = entrada.ce;
      pessoa.ultimo = entrada.ultimo === true;
      if (entrada.posicao === null) {
        sucessao.rei = pessoa;
      } else {
        const grupo = sucessao.grupos[entrada.grupo];
        if (!grupo) throw new Error('Família Real: grupo desconhecido na lista, "' + entrada.pessoa + '"');
        grupo.pessoas.push(pessoa);
      }
    });

    // título mais alto de sempre, não o atual
    pessoas.forEach((pessoa) => {
      const papeis = [];
      if (pessoa.reinado) papeis.push('monarca');
      if (pessoa.conjuges.some((conjuge) => conjuge.reinado)) papeis.push('consorte');
      if (pessoa.posicao === 1) papeis.push('herdeiro');
      if (pessoa.conjuges.some((conjuge) => conjuge.posicao === 1)) papeis.push('herdeiroConsorte');
      // Príncipe da Herança: filho mais velho do herdeiro
      if (pessoa.pais.some((pai) => pai.posicao === 1 && maisVelho(pai.filhos) === pessoa)) papeis.push('heranca');
      papeis.push('principe');
      pessoa.papel = ORDEM_TITULOS.find((papel) => papeis.indexOf(papel) >= 0);
      pessoa.titulo =
        TITULOS[pessoa.papel][pessoa.sexo] + (pessoa.papel === 'monarca' ? ' ' + pessoa.reinado.nome : '');
    });

    return { pessoas, porId, unioes, sucessao };
  }

  function anosDoReinado(reinado) {
    return reinado.inicio + '-' + (reinado.fim === null ? 'atualidade' : reinado.fim);
  }

  // Idade máxima: ano menos ano de nascimento
  function idadeDe(pessoa, ano) {
    return (pessoa.morte === null ? ano : pessoa.morte) - pessoa.nasc;
  }

  function textoDaIdade(idade) {
    return idade + (idade === 1 ? ' ano' : ' anos');
  }

  // datas do cartão: 1895-1947 ou n. 1955
  function datasDoCartao(pessoa) {
    return pessoa.morte === null ? 'n. ' + pessoa.nasc : pessoa.nasc + '-' + pessoa.morte;
  }

  // texto dos leitores de ecrã, por cartão
  function etiquetaDaPessoa(pessoa) {
    const vida = pessoa.morte === null ? 'nasceu em ' + pessoa.nasc : pessoa.nasc + ' a ' + pessoa.morte;
    return pessoa.nomeCompleto + ', ' + pessoa.titulo + ', ' + vida;
  }

  // Conselheiro(a) de Estado, conforme o sexo
  function conselheiroDe(pessoa) {
    return pessoa.sexo === 'f' ? 'Conselheira de Estado' : 'Conselheiro de Estado';
  }

  // Conteúdo da ficha (ano: referência dos vivos)
  function fichaDaPessoa(pessoa, ano) {
    const idade = textoDaIdade(idadeDe(pessoa, ano));
    const linhas = [{ rotulo: 'Nascimento', valor: pessoa.nasc + ', em ' + pessoa.local }];
    if (pessoa.morte === null) linhas.push({ rotulo: 'Idade', valor: idade });
    else linhas.push({ rotulo: 'Falecimento', valor: pessoa.morte + ' (' + idade + ')' });
    if (pessoa.reinado) linhas.push({ rotulo: 'Reinado', valor: anosDoReinado(pessoa.reinado) });
    if (pessoa.posicao !== null) {
      linhas.push({ rotulo: 'Linha de sucessão', valor: pessoa.posicao + '.ª posição' });
    }
    if (pessoa.ce !== null) {
      linhas.push({ rotulo: conselheiroDe(pessoa), valor: pessoa.ce ? 'Sim' : 'Não' });
    }
    return { nome: pessoa.nomeCompleto, titulo: pessoa.titulo, papel: pessoa.papel, linhas };
  }

  NLK.carregarFamilia = carregarFamilia;
  NLK.conselheiroDe = conselheiroDe;
  NLK.datasDoCartao = datasDoCartao;
  NLK.etiquetaDaPessoa = etiquetaDaPessoa;
  NLK.fichaDaPessoa = fichaDaPessoa;
  NLK.idadeDe = idadeDe;
  NLK.textoDaIdade = textoDaIdade;
})(window.NLK);
