'use strict';

window.NLK = window.NLK || {};

// Leitura de CSV: texto, separador e ficheiros
(function (NLK) {
  const SEPARADORES = [',', ';', '\t'];
  const LINHAS_DE_AMOSTRA = 10;
  const TOTAL = /^(total|totais|soma)$/;
  // caracteres por código: o ficheiro não os mostra
  const CARACTER = (codigo) => String.fromCharCode(codigo);
  const MARCAS = new RegExp('[' + CARACTER(0x300) + '-' + CARACTER(0x36f) + ']', 'g');
  const TRAVESSOES = new RegExp('[' + CARACTER(0x2013) + CARACTER(0x2014) + ']', 'g');

  // erro com mensagem pronta para o ecrã
  function erroDeDados(mensagem) {
    const erro = new Error(mensagem);
    erro.deDados = true;
    return erro;
  }

  // remove o BOM do início
  function semBom(texto) {
    return texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
  }

  // UTF-8, ou Windows-1252 se não for válido
  function descodificar(bytes) {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (erro) {
      return new TextDecoder('windows-1252').decode(bytes);
    }
  }

  // separador mais usado fora de aspas
  function detetarSeparador(texto) {
    const contagens = SEPARADORES.map(() => 0);
    let entreAspas = false;
    let linhas = 0;
    for (let i = 0; i < texto.length && linhas < LINHAS_DE_AMOSTRA; i += 1) {
      const c = texto[i];
      if (c === '"') entreAspas = !entreAspas;
      else if (entreAspas) continue;
      else if (c === '\n') linhas += 1;
      else if (SEPARADORES.includes(c)) contagens[SEPARADORES.indexOf(c)] += 1;
    }
    const maximo = Math.max(...contagens);
    return maximo === 0 ? SEPARADORES[0] : SEPARADORES[contagens.indexOf(maximo)];
  }

  // lê o CSV; as linhas levam número
  function ler(texto) {
    const limpo = semBom(texto);
    const separador = detetarSeparador(limpo);
    const linhas = [];
    let linha = [];
    let campo = '';
    let entreAspas = false;
    let numero = 1;

    function fechar() {
      linha.push(campo);
      campo = '';
      if (linha.some((c) => c.trim() !== '')) {
        linha.numero = numero;
        linhas.push(linha);
      }
      linha = [];
      numero += 1;
    }

    for (let i = 0; i < limpo.length; i += 1) {
      const c = limpo[i];
      if (entreAspas) {
        if (c === '"' && limpo[i + 1] === '"') {
          campo += '"';
          i += 1;
        } else if (c === '"') {
          entreAspas = false;
        } else {
          campo += c;
        }
      } else if (c === '"') {
        entreAspas = true;
      } else if (c === separador) {
        linha.push(campo);
        campo = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && limpo[i + 1] === '\n') i += 1;
        fechar();
      } else {
        campo += c;
      }
    }
    if (campo !== '' || linha.length > 0) fechar();
    return linhas;
  }

  // letra da coluna, como no Excel
  function letraDaColuna(indice) {
    let n = indice + 1;
    let letras = '';
    while (n > 0) {
      letras = String.fromCharCode(65 + ((n - 1) % 26)) + letras;
      n = Math.floor((n - 1) / 26);
    }
    return letras;
  }

  // célula como no Excel, por exemplo F12
  function referencia(linha, coluna) {
    return letraDaColuna(coluna) + linha.numero;
  }

  // texto da célula, sem espaços nas pontas
  function celula(linha, indice) {
    return ((linha && linha[indice]) || '').trim();
  }

  // minúsculas e sem acentos, para comparar
  function simplificar(texto) {
    return String(texto).normalize('NFD').replace(MARCAS, '').toLowerCase().trim();
  }

  // linha de total (Total, Totais ou Soma)
  function eTotal(texto) {
    return TOTAL.test(simplificar(texto));
  }

  // troca travessões por um hífen
  function semTravessoes(texto) {
    return texto.replace(TRAVESSOES, '-').replace(/-{2,}/g, '-');
  }

  // texto da célula, sem travessões
  function texto(linha, indice) {
    return semTravessoes(celula(linha, indice));
  }

  // número inteiro; vazio conta como 0
  function inteiro(valor, onde, avisos) {
    const t = String(valor).trim();
    if (t === '') return 0;
    if (/^\d+$/.test(t)) return Number(t);
    avisos.avisar(onde + ': «' + t + '» não é um número inteiro (conta como 0).');
    return 0;
  }

  // inteiro de uma célula, com a sua referência
  function inteiroDaCelula(linha, coluna, ficheiro, avisos) {
    return inteiro(celula(linha, coluna), ficheiro + ', célula ' + referencia(linha, coluna), avisos);
  }

  // a linha tem todas estas colunas?
  function temColunas(linha, rotulos) {
    const celulas = linha.map(simplificar);
    return rotulos.every((rotulo) => celulas.includes(rotulo));
  }

  // posição da coluna com este rótulo, ou -1
  function colunaDe(cabecalho, rotulo) {
    return cabecalho.findIndex((c) => simplificar(c) === rotulo);
  }

  // descarrega um CSV como texto
  function carregar(caminho) {
    return fetch(caminho, { cache: 'no-cache' }).then(
      (resposta) => {
        if (!resposta.ok) throw erroDeDados('Não foi possível ler ' + caminho + ' (erro ' + resposta.status + ').');
        return resposta.arrayBuffer().then(descodificar);
      },
      () => {
        throw erroDeDados('Não foi possível ler ' + caminho + '.');
      }
    );
  }

  // avisos aparecem na página, notas só na consola
  function criarAvisos() {
    const lista = [];
    const notas = [];
    return {
      lista,
      notas,
      avisar(mensagem) {
        if (!lista.includes(mensagem)) lista.push(mensagem);
      },
      anotar(mensagem) {
        notas.push(mensagem);
      },
    };
  }

  NLK.csv = {
    ler,
    descodificar,
    carregar,
    celula,
    texto,
    inteiroDaCelula,
    temColunas,
    colunaDe,
    letraDaColuna,
    referencia,
    simplificar,
    eTotal,
    semTravessoes,
    erroDeDados,
  };
  NLK.criarAvisos = criarAvisos;
})(window.NLK);
