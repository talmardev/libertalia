'use strict';

window.NLK = window.NLK || {};

// Leitor dos CSV da ASAF, com as validações
(function (NLK) {
  const { ler, celula, texto, inteiroDaCelula, temColunas, colunaDe, simplificar, eTotal, semTravessoes, erroDeDados } = NLK.csv;

  const LEGISLATURA = /^([IVXLCDM]+)\s+Legislatura\b/i;
  const COR = /^#[0-9a-f]{6}$/i;
  const SEM_ALIANCA = 'Sem aliança';

  const soma = (lista, valor) => lista.reduce((total, item) => total + valor(item), 0);
  const nomeDoFicheiro = (caminho) => caminho.split('/').pop();

  // colunas "I Legislatura" de uma linha de cabeçalho
  function legislaturasDoCabecalho(cabecalho) {
    const lista = [];
    cabecalho.forEach((c, i) => {
      const partes = LEGISLATURA.exec(c.trim());
      if (partes) lista.push({ id: partes[1].toUpperCase(), titulo: semTravessoes(c.trim()), coluna: i });
    });
    return lista;
  }

  // Alocações: um partido por linha
  function lerAlocacoes(conteudo, ficheiro, avisos) {
    const linhas = ler(conteudo);
    const iCabecalho = linhas.findIndex((l) => temColunas(l, ['nacao', 'partido', 'alianca']));
    if (iCabecalho < 0) throw erroDeDados(ficheiro + ': não encontro a linha de cabeçalho (Nação, Partido, Aliança...).');
    const cabecalho = linhas[iCabecalho];
    const cNacao = colunaDe(cabecalho, 'nacao');
    const cPartido = colunaDe(cabecalho, 'partido');
    const cAlianca = colunaDe(cabecalho, 'alianca');

    const legislaturas = [];
    legislaturasDoCabecalho(cabecalho).forEach((legislatura) => {
      if (legislaturas.some((l) => l.id === legislatura.id)) {
        avisos.avisar(ficheiro + ': a coluna «' + legislatura.titulo + '» está repetida (ignorada).');
      } else {
        legislaturas.push(legislatura);
      }
    });
    if (legislaturas.length === 0) throw erroDeDados(ficheiro + ': não encontro colunas como «I Legislatura».');

    const partidos = [];
    const vistos = new Set();
    linhas.slice(iCabecalho + 1).forEach((l) => {
      const nacao = texto(l, cNacao);
      const sigla = texto(l, cPartido);
      if ((nacao === '' && sigla === '') || eTotal(nacao)) return;
      const onde = ficheiro + ', linha ' + l.numero;
      if (nacao === '' || sigla === '') {
        avisos.avisar(onde + ': falta ' + (nacao === '' ? 'a nação' : 'a sigla do partido') + ' (linha ignorada).');
        return;
      }
      const id = nacao + '_' + sigla;
      if (vistos.has(id)) {
        avisos.avisar(onde + ': o partido «' + sigla + '» da nação «' + nacao + '» está repetido (ignorado).');
        return;
      }
      vistos.add(id);
      let alianca = texto(l, cAlianca);
      if (alianca === '') {
        avisos.avisar(onde + ': o partido «' + sigla + '» (' + nacao + ') não tem aliança.');
        alianca = SEM_ALIANCA;
      }
      const lugares = {};
      legislaturas.forEach((legislatura) => {
        lugares[legislatura.id] = inteiroDaCelula(l, legislatura.coluna, ficheiro, avisos);
      });
      partidos.push({ id, nacao, sigla, alianca, lugares });
    });
    if (partidos.length === 0) throw erroDeDados(ficheiro + ': não tem nenhum partido.');
    return { legislaturas, partidos };
  }

  // Control Board: nações com totais, alianças com cor
  function lerControlo(conteudo, ficheiro, avisos) {
    const vazio = { nacoes: [], aliancas: [], totais: {} };
    if (conteudo === null) return vazio;
    const linhas = ler(conteudo);
    const iNacoes = linhas.findIndex((l) => temColunas(l, ['nacao']));
    if (iNacoes < 0) {
      avisos.avisar(ficheiro + ': não encontro a coluna «Nação»; as nações vêm das alocações.');
      return vazio;
    }
    const cabecalho = linhas[iNacoes];
    const cNome = colunaDe(cabecalho, 'nacao');
    const cAtual = colunaDe(cabecalho, 'atual');
    const legislaturas = legislaturasDoCabecalho(cabecalho);
    const iAliancas = linhas.findIndex((l, i) => i > iNacoes && simplificar(celula(l, cNome)) === 'alianca');

    const nacoes = [];
    linhas.slice(iNacoes + 1, iAliancas < 0 ? linhas.length : iAliancas).forEach((l) => {
      const nome = texto(l, cNome);
      if (nome === '' || eTotal(nome)) return;
      const totais = {};
      legislaturas.forEach((legislatura) => {
        totais[legislatura.id] = inteiroDaCelula(l, legislatura.coluna, ficheiro, avisos);
      });
      nacoes.push({ nome, totais, atual: cAtual >= 0 ? inteiroDaCelula(l, cAtual, ficheiro, avisos) : null });
    });

    const aliancas = [];
    const totais = {};
    if (iAliancas >= 0) {
      const colunasDasAliancas = legislaturasDoCabecalho(linhas[iAliancas]);
      for (const l of linhas.slice(iAliancas + 1)) {
        const sigla = texto(l, cNome);
        if (eTotal(sigla)) {
          colunasDasAliancas.forEach((legislatura) => {
            totais[legislatura.id] = inteiroDaCelula(l, legislatura.coluna, ficheiro, avisos);
          });
          break;
        }
        if (sigla === '') continue;
        if (aliancas.some((a) => a.sigla === sigla)) {
          avisos.avisar(ficheiro + ', linha ' + l.numero + ': a aliança «' + sigla + '» está repetida (ignorada).');
          continue;
        }
        const alianca = { sigla, cor: l.map((c) => c.trim()).find((c) => COR.test(c)) || '', totais: {} };
        colunasDasAliancas.forEach((legislatura) => {
          alianca.totais[legislatura.id] = inteiroDaCelula(l, legislatura.coluna, ficheiro, avisos);
        });
        aliancas.push(alianca);
      }
    }
    return { nacoes, aliancas, totais };
  }

  // Assentos: influência e proporcional de cada nação
  function lerAssentos(conteudo, ficheiro, avisos) {
    const nacoes = new Map();
    if (conteudo === null) return nacoes;
    const linhas = ler(conteudo);
    const iCabecalho = linhas.findIndex((l) => temColunas(l, ['nacao']));
    if (iCabecalho < 0) {
      avisos.avisar(ficheiro + ': não encontro a coluna «Nação» (só serve para conferir).');
      return nacoes;
    }
    const cabecalho = linhas[iCabecalho];
    const cNome = colunaDe(cabecalho, 'nacao');
    const cInfluencia = colunaDe(cabecalho, 'influencia');
    const cProporcional = colunaDe(cabecalho, 'proporcional');
    linhas.slice(iCabecalho + 1).forEach((l) => {
      const nome = texto(l, cNome);
      if (nome === '' || eTotal(nome)) return;
      nacoes.set(nome, {
        influencia: cInfluencia >= 0 ? inteiroDaCelula(l, cInfluencia, ficheiro, avisos) : 0,
        proporcional: cProporcional >= 0 ? inteiroDaCelula(l, cProporcional, ficheiro, avisos) : null,
      });
    });
    return nacoes;
  }

  // nações do Control Board mais as em falta
  function juntarNacoes(controlo, partidos, assentos, avisos, ficheiro) {
    const nacoes = controlo.nacoes.map((n) => ({ nome: n.nome, influencia: 0 }));
    partidos.forEach((partido) => {
      if (nacoes.some((n) => n.nome === partido.nacao)) return;
      if (controlo.nacoes.length > 0) {
        avisos.avisar(ficheiro + ': a nação «' + partido.nacao + '» tem partidos nas alocações mas falta aqui (acrescentada no fim).');
      }
      nacoes.push({ nome: partido.nacao, influencia: 0 });
    });
    nacoes.forEach((n) => {
      if (assentos.has(n.nome)) n.influencia = assentos.get(n.nome).influencia;
    });
    return nacoes;
  }

  // alianças pela ordem do Control Board, com cor
  function juntarAliancas(controlo, partidos, avisos, ficheiro) {
    const usadas = new Set(partidos.map((p) => p.alianca));
    const aliancas = [];
    controlo.aliancas.forEach((a) => {
      const valida = COR.test(a.cor);
      if (!valida && !usadas.has(a.sigla)) return;
      if (!valida) avisos.avisar(ficheiro + ': a aliança «' + a.sigla + '» não tem cor válida (usa-se uma cor automática).');
      aliancas.push({ sigla: a.sigla, cor: valida ? a.cor.toLowerCase() : NLK.corAutomatica(a.sigla) });
    });
    usadas.forEach((sigla) => {
      if (aliancas.some((a) => a.sigla === sigla)) return;
      if (controlo.aliancas.length > 0 && sigla !== SEM_ALIANCA) {
        avisos.avisar(ficheiro + ': a aliança «' + sigla + '» tem partidos nas alocações mas falta aqui (cor automática).');
      }
      aliancas.push({ sigla, cor: NLK.corAutomatica(sigla) });
    });
    return aliancas;
  }

  // totais das alocações contra os do Control Board
  function conferirTotais(controlo, partidos, ids, avisos, ficheiro) {
    ids.forEach((id) => {
      const total = soma(partidos, (p) => p.lugares[id]);
      if (controlo.totais[id] !== undefined && total !== controlo.totais[id]) {
        avisos.avisar('Legislatura ' + id + ': as alocações somam ' + total + ' e o Control Board diz ' + controlo.totais[id] + '.');
      }
      controlo.nacoes.forEach((n) => {
        const parcial = soma(partidos.filter((p) => p.nacao === n.nome), (p) => p.lugares[id]);
        if (n.totais[id] !== undefined && parcial !== n.totais[id]) {
          avisos.avisar('Legislatura ' + id + ', nação ' + n.nome + ': as alocações somam ' + parcial + ' e o Control Board diz ' + n.totais[id] + '.');
        }
      });
      controlo.aliancas.forEach((a) => {
        const parcial = soma(partidos.filter((p) => p.alianca === a.sigla), (p) => p.lugares[id]);
        if (a.totais[id] !== undefined && parcial !== a.totais[id]) {
          avisos.avisar('Legislatura ' + id + ', aliança ' + a.sigla + ': as alocações somam ' + parcial + ' e o Control Board diz ' + a.totais[id] + '.');
        }
      });
    });
  }

  // "Atual" e assentos contra a última legislatura
  function conferirAtual(controlo, assentos, partidos, ultima, avisos, ficheiros) {
    controlo.nacoes.forEach((n) => {
      if (n.atual !== null && n.totais[ultima] !== undefined && n.atual !== n.totais[ultima]) {
        avisos.avisar(ficheiros.controlo + ', nação ' + n.nome + ': «Atual» (' + n.atual + ') difere da legislatura ' + ultima + ' (' + n.totais[ultima] + ').');
      }
      if (assentos.size === 0) return;
      const x = assentos.get(n.nome);
      if (!x) {
        avisos.avisar(ficheiros.assentos + ': falta a nação ' + n.nome + '.');
        return;
      }
      const lugares = soma(partidos.filter((p) => p.nacao === n.nome), (p) => p.lugares[ultima]);
      if (x.proporcional !== null && x.proporcional !== lugares) {
        avisos.avisar(ficheiros.assentos + ', ' + n.nome + ': proporcional ' + x.proporcional + ' difere das alocações (' + lugares + ').');
      }
    });
    assentos.forEach((_, nome) => {
      if (controlo.nacoes.length > 0 && !controlo.nacoes.some((n) => n.nome === nome)) {
        avisos.avisar(ficheiros.assentos + ': a nação ' + nome + ' não está no Control Board.');
      }
    });
  }

  // lê os textos e devolve os dados
  NLK.lerAsaf = function (textos, avisos) {
    const caminhos = NLK.configuracao.ficheiros.asaf;
    const ficheiros = {
      alocacoes: nomeDoFicheiro(caminhos.alocacoes),
      votacoes: nomeDoFicheiro(caminhos.votacoes),
      controlo: nomeDoFicheiro(caminhos.controlo),
      assentos: nomeDoFicheiro(caminhos.assentos),
    };
    const lidas = lerAlocacoes(textos.alocacoes, ficheiros.alocacoes, avisos);
    const partidos = lidas.partidos;
    const controlo = lerControlo(textos.controlo, ficheiros.controlo, avisos);
    const assentos = lerAssentos(textos.assentos, ficheiros.assentos, avisos);

    // legislatura sem nenhum lugar ainda não existe
    const legislaturas = lidas.legislaturas.filter((legislatura) => {
      const existe = soma(partidos, (p) => p.lugares[legislatura.id]) > 0;
      if (!existe) {
        partidos.forEach((p) => {
          delete p.lugares[legislatura.id];
        });
        avisos.anotar(ficheiros.alocacoes + ': a legislatura ' + legislatura.id + ' ainda não tem lugares.');
      }
      return existe;
    });
    if (legislaturas.length === 0) throw erroDeDados(ficheiros.alocacoes + ': nenhuma legislatura tem deputados.');
    const ids = legislaturas.map((l) => l.id);

    const nacoes = juntarNacoes(controlo, partidos, assentos, avisos, ficheiros.controlo);
    const aliancas = juntarAliancas(controlo, partidos, avisos, ficheiros.controlo);
    conferirTotais(controlo, partidos, ids, avisos, ficheiros.controlo);
    conferirAtual(controlo, assentos, partidos, ids[ids.length - 1], avisos, ficheiros);
    const naoVotaram = NLK.lerNaoVotaramAsaf(textos.naoVotaram, nomeDoFicheiro(caminhos.naoVotaram), avisos);
    const votacoes = textos.votacoes === null ? [] : NLK.lerVotacoesAsaf(textos.votacoes, ficheiros.votacoes, partidos, ids, avisos, naoVotaram);

    return {
      legislaturas: legislaturas.map((l) => ({ id: l.id, titulo: l.titulo })),
      nacoes,
      aliancas,
      partidos,
      votacoes,
    };
  };

  // lê os CSV e devolve o modelo
  NLK.carregarAsaf = function (opcoes) {
    const caminhos = NLK.configuracao.ficheiros.asaf;
    const soDeputados = Boolean(opcoes && opcoes.soDeputados); // salta votações e assentos
    const avisos = NLK.criarAvisos();
    const opcional = (caminho, consequencia) => {
      if (soDeputados && caminho !== caminhos.controlo) return Promise.resolve(null);
      return NLK.csv.carregar(caminho).catch((erro) => {
        if (consequencia) avisos.avisar(erro.message + ' ' + consequencia);
        return null;
      });
    };
    // JSON opcional: um 404 não avisa
    const jsonOpcional = (caminho) => {
      if (soDeputados) return Promise.resolve(null);
      return NLK.csv.carregar(caminho).catch((erro) => {
        if (!/\(erro 404\)/.test(erro.message)) avisos.avisar(erro.message);
        return null;
      });
    };
    return Promise.all([
      NLK.csv.carregar(caminhos.alocacoes),
      opcional(caminhos.controlo, 'As alianças ficam com cores automáticas.'),
      opcional(caminhos.votacoes, 'Não se mostram votações.'),
      opcional(caminhos.assentos, ''),
      jsonOpcional(caminhos.naoVotaram),
    ]).then(([alocacoes, controlo, votacoes, assentos, naoVotaram]) => {
      const dados = NLK.lerAsaf({ alocacoes, controlo, votacoes, assentos, naoVotaram }, avisos);
      const modelo = NLK.criarModeloAsaf(dados);
      modelo.avisos = avisos.lista;
      modelo.notas = avisos.notas;
      return modelo;
    });
  };
})(window.NLK);
