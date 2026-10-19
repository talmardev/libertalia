'use strict';

// Regras do artigo 7.º para o simulador
(function (NLK) {
  const MAIORIDADE = 18;
  // Conselheiros: Rei, Consorte e 4 adultos da linha
  const CONSELHEIROS_DA_LINHA = 4;
  const ID_SIMULADO = 'hipotetico';
  const NOMES_SIMULADOS = { m: 'Hipotético Príncipe', f: 'Hipotética Princesa' };

  function monarcaAtual(familia) {
    return familia.pessoas.find((pessoa) => pessoa.reinado && pessoa.reinado.fim === null) || null;
  }

  // anos da cadeia raiz até pessoa, ou null
  function descida(raiz, pessoa) {
    if (pessoa.pais.indexOf(raiz) >= 0) return [pessoa.nasc];
    for (let i = 0; i < pessoa.pais.length; i += 1) {
      const acima = descida(raiz, pessoa.pais[i]);
      if (acima) return acima.concat(pessoa.nasc);
    }
    return null;
  }

  // o mesmo, via cônjuge ou parceiro
  function descidaDoParceiro(raiz, pessoa) {
    for (let i = 0; i < pessoa.conjuges.length; i += 1) {
      const via = descida(raiz, pessoa.conjuges[i]);
      if (via) return via;
    }
    return null;
  }

  function irmaosDe(pessoa) {
    const irmaos = [];
    pessoa.pais.forEach((pai) => {
      pai.filhos.forEach((filho) => {
        if (filho !== pessoa && irmaos.indexOf(filho) < 0) irmaos.push(filho);
      });
    });
    return irmaos;
  }

  // chave pelo artigo 7.º (menor chega primeiro)
  function chaveDe(familia, pessoa) {
    // exceção: sempre em último
    if (pessoa.ultimo) return { chave: [6], regra: 'ultimo' };

    const rei = monarcaAtual(familia);
    const herdeiro = familia.pessoas.find((outra) => outra.posicao === 1) || null;

    const direta = descida(rei, pessoa);
    if (direta) {
      let regra = 'filho-do-rei';
      if (direta.length > 1) regra = herdeiro && descida(herdeiro, pessoa) ? 'descendente-do-herdeiro' : 'descendente-do-rei';
      // descendentes do Rei (a, e, f)
      return { chave: [1].concat(direta), regra };
    }

    // consorte do Rei (b)
    if (rei.conjuges.indexOf(pessoa) >= 0) return { chave: [2], regra: 'consorte-do-rei' };

    const viaParceiro = descidaDoParceiro(rei, pessoa);
    if (viaParceiro) {
      const doHerdeiro = herdeiro !== null && pessoa.conjuges.indexOf(herdeiro) >= 0;
      // parceiros dos descendentes
      return { chave: [3].concat(viaParceiro), regra: doHerdeiro ? 'consorte-do-herdeiro' : 'parceiro-de-descendente' };
    }

    // ramo colateral (c)
    const irmaos = irmaosDe(rei);
    for (let i = 0; i < irmaos.length; i += 1) {
      const irmao = irmaos[i];
      const base = [4, irmao.nasc];
      if (pessoa === irmao) return { chave: base.concat(0), regra: 'irmao-do-rei' };
      const filhos = descida(irmao, pessoa);
      if (filhos) return { chave: base.concat(1, filhos), regra: 'ramo-colateral' };
      if (irmao.conjuges.indexOf(pessoa) >= 0) return { chave: base.concat(2), regra: 'ramo-colateral' };
      const parceiro = descidaDoParceiro(irmao, pessoa);
      if (parceiro) return { chave: base.concat(3, parceiro), regra: 'ramo-colateral' };
    }

    // restantes ramos (d): família primeiro, depois casados
    const ramo = caminhoDoRamo(pessoa, rei);
    if (ramo) return { chave: [5, 0].concat(ramo), regra: 'restantes' };
    const doParceiro = pessoa.conjuges.map((conjuge) => caminhoDoRamo(conjuge, rei)).find(Boolean);
    if (doParceiro) return { chave: [5, 1].concat(doParceiro), regra: 'restantes' };
    return { chave: [5, 2, pessoa.nasc], regra: 'restantes' };
  }

  // compara chaves da esquerda para a direita
  function comparar(a, b) {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i += 1) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return a.length - b.length;
  }

  // entra após a última chave igual ou menor
  function indiceDeInsercao(familia, linha, novo) {
    const chaveNovo = chaveDe(familia, novo).chave;
    let indice = 0;
    linha.forEach((pessoa, i) => {
      if (comparar(chaveDe(familia, pessoa).chave, chaveNovo) <= 0) indice = i + 1;
    });
    return indice;
  }

  // Rei e Consorte são sempre conselheiros
  function permanentesDe(familia) {
    const rei = monarcaAtual(familia);
    return [rei].concat(rei.conjuges.filter((conjuge) => conjuge.morte === null));
  }

  // conselheiros da linha: só adultos, menores saltados
  function conselheirosDaLinha(familia, linha, ano) {
    const permanentes = permanentesDe(familia);
    const escolhidos = permanentes.slice();
    let adultos = 0;
    linha.forEach((pessoa) => {
      if (permanentes.indexOf(pessoa) >= 0 || adultos >= CONSELHEIROS_DA_LINHA) return;
      if (NLK.idadeDe(pessoa, ano) >= MAIORIDADE) {
        escolhidos.push(pessoa);
        adultos += 1;
      }
    });
    return escolhidos;
  }

  // antepassados (ela incluída) e distância em gerações
  function antepassados(pessoa) {
    const distancias = new Map();
    let atuais = [pessoa];
    for (let passo = 0; atuais.length > 0; passo += 1) {
      const seguintes = [];
      atuais.forEach((atual) => {
        if (distancias.has(atual)) return;
        distancias.set(atual, passo);
        atual.pais.forEach((pai) => seguintes.push(pai));
      });
      atuais = seguintes;
    }
    return distancias;
  }

  // gerações até ao antepassado comum (acima, abaixo)
  function distanciaAoRei(pessoa, rei) {
    const doRei = antepassados(rei);
    let melhor = null;
    antepassados(pessoa).forEach((abaixo, antepassado) => {
      if (!doRei.has(antepassado)) return;
      const acima = doRei.get(antepassado);
      if (melhor === null || acima + abaixo < melhor.acima + melhor.abaixo) {
        melhor = { acima, abaixo, ancestral: antepassado };
      }
    });
    return melhor;
  }

  // anos da cadeia desde o antepassado comum
  function caminhoDoRamo(pessoa, rei) {
    const distancia = distanciaAoRei(pessoa, rei);
    return distancia && distancia.abaixo > 0 ? descida(distancia.ancestral, pessoa) : null;
  }

  const ORDINAIS = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto'];

  // nome do parentesco de sangue com o Rei
  function nomeDoParentesco(acima, abaixo, sexo) {
    const g = (masculino, feminino) => (sexo === 'f' ? feminino : masculino);
    if (acima === 0) {
      const descendentes = [null, g('Filho', 'Filha'), g('Neto', 'Neta'), g('Bisneto', 'Bisneta'), g('Trineto', 'Trineta')];
      return { nome: descendentes[abaixo] || 'Descendente', nota: '' };
    }
    if (acima === 1 && abaixo === 1) return { nome: g('Irmão', 'Irmã'), nota: '' };
    if (acima === 1 && abaixo === 2) return { nome: g('Sobrinho', 'Sobrinha'), nota: '' };
    if (acima === 1 && abaixo === 3) return { nome: g('Sobrinho-neto', 'Sobrinha-neta'), nota: '' };
    if (acima === 2 && abaixo === 1) return { nome: g('Tio', 'Tia'), nota: '' };
    if (acima === 3 && abaixo === 1) return { nome: g('Tio-avô', 'Tia-avó'), nota: '' };
    if (acima >= 2 && abaixo >= 2) {
      const primos = Math.min(acima, abaixo) - 1;
      const nome =
        primos === 1
          ? g('Primo direito', 'Prima direita')
          : g('Primo', 'Prima') + ' em ' + (ORDINAIS[primos] || primos + '.º') + ' grau';
      const diferenca = abaixo - acima;
      const geracoes = ['', 'uma geração', 'duas gerações', 'três gerações'][Math.abs(diferenca)] || Math.abs(diferenca) + ' gerações';
      return { nome, nota: diferenca === 0 ? '' : ', ' + geracoes + (diferenca > 0 ? ' abaixo' : ' acima') };
    }
    return { nome: 'Parente', nota: '' };
  }

  function minuscula(texto) {
    return texto.charAt(0).toLowerCase() + texto.slice(1);
  }

  // parentesco com o Rei: texto e grau
  function parentescoComORei(familia, novo, membro) {
    const rei = monarcaAtual(familia);
    const monarca = rei.sexo === 'f' ? 'da Rainha' : 'do Rei';

    const sangue = distanciaAoRei(novo, rei);
    if (sangue) {
      const parente = nomeDoParentesco(sangue.acima, sangue.abaixo, novo.sexo);
      return {
        texto: parente.nome + ' ' + monarca + parente.nota,
        grau: sangue.acima + sangue.abaixo + '.º grau, linha ' + (sangue.acima === 0 ? 'reta' : 'colateral'),
      };
    }

    // por casamento (sem sangue)
    const dele = distanciaAoRei(membro, rei);
    if (dele && dele.acima === 0 && dele.abaixo === 1) {
      return { texto: (novo.sexo === 'f' ? 'Nora ' : 'Genro ') + monarca, grau: '1.º grau por afinidade, linha reta' };
    }
    if (dele) {
      const parente = nomeDoParentesco(dele.acima, dele.abaixo, membro.sexo);
      return {
        texto: 'Cônjuge de ' + (membro.sexo === 'f' ? 'uma ' : 'um ') + minuscula(parente.nome) + ' ' + monarca + parente.nota,
        grau: null,
      };
    }
    return { texto: 'Sem parentesco ' + (rei.sexo === 'f' ? 'com a Rainha' : 'com o Rei'), grau: null };
  }

  // simula nascimento ou casamento de um membro vivo
  function simular(dados, pedido) {
    const copia = JSON.parse(JSON.stringify(dados));
    const membroDado = copia.pessoas.find((pessoa) => pessoa.id === pedido.membro);
    if (!membroDado) throw new Error('Simulador: membro desconhecido "' + pedido.membro + '"');

    // cônjuge simulado tem a idade do membro
    copia.pessoas.push({
      id: ID_SIMULADO,
      nome: [NOMES_SIMULADOS[pedido.sexo]],
      sexo: pedido.sexo,
      nasc: pedido.tipo === 'nascimento' ? pedido.ano : membroDado.nasc,
      morte: null,
      local: 'Libertalia',
      linha: 0,
      x: 0,
    });

    if (pedido.tipo === 'nascimento') {
      // pais: o casal do membro, ou só ele
      const uniao =
        copia.unioes.find((u) => u.conjuges.length === 2 && u.conjuges.indexOf(pedido.membro) >= 0) ||
        copia.unioes.find((u) => u.conjuges.length === 1 && u.conjuges[0] === pedido.membro);
      if (uniao) uniao.filhos = (uniao.filhos || []).concat(ID_SIMULADO);
      else copia.unioes.push({ conjuges: [pedido.membro], filhos: [ID_SIMULADO] });
    } else {
      copia.unioes.push({ conjuges: [pedido.membro, ID_SIMULADO], ano: pedido.ano });
    }

    const familia = NLK.carregarFamilia(copia);
    const novo = familia.porId[ID_SIMULADO];
    const membro = familia.porId[pedido.membro];
    const linhaBase = familia.sucessao.grupos.reduce((todas, grupo) => todas.concat(grupo.pessoas), []);
    const indice = indiceDeInsercao(familia, linhaBase, novo);
    const linha = linhaBase.slice();
    linha.splice(indice, 0, novo);
    const conselheiros = conselheirosDaLinha(familia, linha, pedido.ano);
    const conselheiro = conselheiros.indexOf(novo) >= 0;
    const menor = NLK.idadeDe(novo, pedido.ano) < MAIORIDADE;
    // quem está à frente (sem Rei nem Rainha)
    const permanentes = permanentesDe(familia);
    const aFrente = linha.slice(0, indice).filter((pessoa) => permanentes.indexOf(pessoa) < 0).length;

    // grupo igual ao de quem fica antes
    const grupoDe = {};
    familia.sucessao.grupos.forEach((grupo, i) => grupo.pessoas.forEach((pessoa) => { grupoDe[pessoa.id] = i; }));
    grupoDe[ID_SIMULADO] = indice > 0 ? grupoDe[linha[indice - 1].id] : 0;
    const vistas = linha.map((pessoa, i) =>
      Object.assign({}, pessoa, { posicao: i + 1, ce: conselheiros.indexOf(pessoa) >= 0 })
    );
    const grupos = familia.sucessao.grupos.map((grupo, i) => ({
      titulo: grupo.titulo,
      pessoas: vistas.filter((vista) => grupoDe[vista.id] === i),
    }));

    return {
      tipo: pedido.tipo,
      ano: pedido.ano,
      membro,
      outro: membro.conjuges.find((conjuge) => conjuge !== novo && conjuge.morte === null) || null,
      novo,
      posicao: indice + 1,
      regra: chaveDe(familia, novo).regra,
      conselheiro,
      menor,
      // "Aos 18 anos" se ainda chegaria a conselheiro
      conselho: conselheiro ? 'Sim' : menor && aFrente < CONSELHEIROS_DA_LINHA ? 'Aos 18 anos' : 'Não',
      monarca: monarcaAtual(familia).sexo === 'f' ? 'Rainha' : 'Rei',
      parentesco: parentescoComORei(familia, novo, membro),
      // quem desce e quem entra ou sai
      desceram: linhaBase.slice(indice),
      perdem: linhaBase.filter((pessoa) => pessoa.ce && conselheiros.indexOf(pessoa) < 0),
      ganham: linhaBase.filter((pessoa) => !pessoa.ce && conselheiros.indexOf(pessoa) >= 0),
      sucessao: { rei: Object.assign({}, familia.sucessao.rei, { ce: true }), grupos },
    };
  }

  NLK.MAIORIDADE = MAIORIDADE;
  NLK.CONSELHEIROS_DA_LINHA = CONSELHEIROS_DA_LINHA;
  NLK.ID_SIMULADO = ID_SIMULADO;
  NLK.chaveDeSucessao = chaveDe;
  NLK.compararChaves = comparar;
  NLK.conselheirosDaLinha = conselheirosDaLinha;
  NLK.simularSucessao = simular;
})(window.NLK);
