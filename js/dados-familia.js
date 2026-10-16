'use strict';

window.NLK = window.NLK || {};

// Dados da Família Real, usados na árvore genealógica (página da Família Real e cartão da página inicial).
// Para acrescentar alguém: uma entrada em "pessoas", a ligação em "unioes" e, se for caso disso, em
// "reinados" ou "lista". Depois de mexer nas datas, correr .claude/verificar-familia.js.
NLK.dadosFamilia = {
  // nome: uma ou duas linhas do cartão. sexo: 'm' ou 'f'. morte: null se vive. linha: 0 é a de cima.
  // x: centro do cartão na árvore, em píxeis (os dois cônjuges ficam a 190 de distância).
  // retrato (opcional): JPG pequeno (480x720) em media/retratos/ficha, com o id da pessoa como nome
  // (por exemplo ficha/joana.jpg), que aparece ao lado esquerdo da ficha. Sem retrato, a ficha é a normal.
  pessoas: [
    { id: 'charlotte', nome: ['Charlotte'], sexo: 'f', nasc: 1892, morte: 1947, local: 'Inglaterra',
      linha: 0, x: 606 },
    { id: 'antonio', nome: ['D. António'], sexo: 'm', nasc: 1892, morte: 1945, local: 'Portugal',
      linha: 0, x: 796 },

    { id: 'carolina', nome: ['Carolina'], sexo: 'f', nasc: 1912, morte: 1978, local: 'Portugal',
      linha: 1, x: 511 },
    { id: 'edwards1', nome: ['D. Edwards I'], sexo: 'm', nasc: 1912, morte: 1973, local: 'Portugal',
      linha: 1, x: 701 },

    { id: 'beatriz', nome: ['Beatriz'], sexo: 'f', nasc: 1935, morte: 2009, local: 'Portugal',
      linha: 2, x: 204 },
    { id: 'edwards2', nome: ['D. Edwards II'], sexo: 'm', nasc: 1931, morte: 1980, local: 'Portugal',
      linha: 2, x: 394 },
    { id: 'isabel', nome: ['Isabel'], sexo: 'f', nasc: 1940, morte: 2016, local: 'Portugal',
      linha: 2, x: 841 },
    { id: 'rafael', nome: ['Rafael', 'Godinho'], sexo: 'm', nasc: 1942, morte: 2018, local: 'Libertalia',
      linha: 2, x: 1031 },

    { id: 'ines', nome: ['D. Inês'], sexo: 'f', nasc: 1955, morte: null, local: 'Libertalia',
      linha: 3, x: 299 },
    { id: 'joao', nome: ['D. João'], sexo: 'm', nasc: 1957, morte: null, local: 'Libertalia',
      linha: 3, x: 489 },
    { id: 'helena', nome: ['Helena', 'Godinho'], sexo: 'f', nasc: 1961, morte: null, local: 'Libertalia',
      linha: 3, x: 936 },
    { id: 'guilherme', nome: ['Guilherme'], sexo: 'm', nasc: 1960, morte: null, local: 'Libertalia',
      linha: 3, x: 1126 },

    { id: 'julia', nome: ['Júlia Moura'], sexo: 'f', nasc: 1984, morte: null, local: 'Libertalia',
      linha: 4, x: 131,
      retrato: 'media/retratos/ficha/julia.jpg' },
    { id: 'edwards3', nome: ['D. Edwards III'], sexo: 'm', nasc: 1979, morte: null, local: 'Libertalia',
      linha: 4, x: 321,
      retrato: 'media/retratos/ficha/edwards3.jpg' },
    { id: 'clara', nome: ['Clara'], sexo: 'f', nasc: 1983, morte: null, local: 'Libertalia',
      linha: 4, x: 467 },
    { id: 'lucas', nome: ['Lucas'], sexo: 'm', nasc: 1986, morte: null, local: 'Libertalia',
      linha: 4, x: 657 },
    { id: 'patricia', nome: ['Patrícia'], sexo: 'f', nasc: 1981, morte: null, local: 'Portugal',
      linha: 4, x: 805 },
    { id: 'gustavo', nome: ['Gustavo', 'Godinho'], sexo: 'm', nasc: 1987, morte: null, local: 'Libertalia',
      linha: 4, x: 957 },
    { id: 'mariana', nome: ['Mariana', 'Godinho'], sexo: 'f', nasc: 1990, morte: null, local: 'Libertalia',
      linha: 4, x: 1105 },

    { id: 'joana', nome: ['Joana de', 'Lourenço'], sexo: 'f', nasc: 2004, morte: null, local: 'Libertalia',
      linha: 5, x: 78,
      retrato: 'media/retratos/ficha/joana.jpg' },
    { id: 'ricardo', nome: ['Ricardo de', 'Lourenço'], sexo: 'm', nasc: 2007, morte: null, local: 'Libertalia',
      linha: 5, x: 226 },
    { id: 'goncalo', nome: ['Gonçalo de', 'Lourenço'], sexo: 'm', nasc: 2010, morte: null, local: 'Libertalia',
      linha: 5, x: 374 },
    { id: 'diogo', nome: ['Diogo'], sexo: 'm', nasc: 2006, morte: null, local: 'Libertalia',
      linha: 5, x: 562 },
    { id: 'sofia', nome: ['Sofia'], sexo: 'f', nasc: 2006, morte: null, local: 'Brasil',
      linha: 5, x: 714 },
    { id: 'rui', nome: ['Rui Godinho'], sexo: 'm', nasc: 2005, morte: null, local: 'Libertalia',
      linha: 5, x: 881 },
  ],

  // Casais e famílias. conjuges: um ou dois. ano: do casamento (sem ano: parceiros). filhos: por ordem.
  unioes: [
    { conjuges: ['charlotte', 'antonio'], ano: 1910, filhos: ['edwards1'] },
    { conjuges: ['carolina', 'edwards1'], ano: 1930, filhos: ['edwards2', 'isabel'] },
    { conjuges: ['beatriz', 'edwards2'], ano: 1953, filhos: ['ines'] },
    { conjuges: ['isabel', 'rafael'], ano: 1960, filhos: ['helena'] },
    { conjuges: ['ines', 'joao'], ano: 1976, filhos: ['edwards3', 'clara'] },
    { conjuges: ['helena', 'guilherme'], ano: 1985, filhos: ['gustavo', 'mariana'] },
    { conjuges: ['julia', 'edwards3'], ano: 2008, filhos: ['joana', 'ricardo', 'goncalo'] },
    { conjuges: ['clara', 'lucas'], ano: 2005, filhos: ['diogo'] },
    { conjuges: ['sofia', 'diogo'] },
    { conjuges: ['patricia', 'gustavo'], filhos: ['rui'] },
  ],

  // Reinados. nome: o que vem a seguir a "Rei" ou "Rainha" (nunca "D." nem "Dona"). fim: null enquanto reina.
  reinados: [
    { pessoa: 'antonio', nome: 'António', inicio: 1938, fim: 1945 },
    { pessoa: 'edwards1', nome: 'Edwards I', inicio: 1945, fim: 1973 },
    { pessoa: 'edwards2', nome: 'Edwards II', inicio: 1973, fim: 1980 },
    { pessoa: 'ines', nome: 'Inês I', inicio: 1980, fim: 2014 },
    { pessoa: 'edwards3', nome: 'Edwards III', inicio: 2014, fim: null },
  ],

  // Lista da Família Real: posição na linha de sucessão, se é Conselheiro de Estado (ce) e o grupo em
  // que aparece por baixo da árvore (índice em gruposDaLista). O Rei não tem posição nem grupo.
  // A posição 1 é a do herdeiro. Os lugares 9 a 15 seguem o artigo 7.º (d); ultimo: true deixa a
  // pessoa sempre no fim da linha (exceção só para o D. João).
  lista: [
    { pessoa: 'edwards3', posicao: null, ce: true },
    { pessoa: 'joana', posicao: 1, ce: true, grupo: 0 },
    { pessoa: 'ricardo', posicao: 2, ce: true, grupo: 0 },
    { pessoa: 'goncalo', posicao: 3, ce: false, grupo: 0 },
    { pessoa: 'julia', posicao: 4, ce: true, grupo: 0 },
    { pessoa: 'clara', posicao: 5, ce: true, grupo: 1 },
    { pessoa: 'diogo', posicao: 6, ce: true, grupo: 1 },
    { pessoa: 'lucas', posicao: 7, ce: false, grupo: 1 },
    { pessoa: 'sofia', posicao: 8, ce: false, grupo: 1 },
    { pessoa: 'helena', posicao: 9, ce: false, grupo: 2 },
    { pessoa: 'gustavo', posicao: 10, ce: false, grupo: 2 },
    { pessoa: 'rui', posicao: 11, ce: false, grupo: 2 },
    { pessoa: 'mariana', posicao: 12, ce: false, grupo: 2 },
    { pessoa: 'guilherme', posicao: 13, ce: false, grupo: 2 },
    { pessoa: 'patricia', posicao: 14, ce: false, grupo: 2 },
    { pessoa: 'joao', posicao: 15, ce: false, grupo: 2, ultimo: true },
  ],

  // Títulos dos grupos da lista, pela ordem em que aparecem (os do despacho).
  gruposDaLista: [
    'Descendentes e Esposa do Rei',
    'Irmã do Rei, filhos e parceiros',
    'Restante Família Real',
  ],
};
