'use strict';

window.NLK = window.NLK || {};

// Dados da Família Real (árvore e lista)
NLK.dadosFamilia = {
  // x: cônjuges a 190, filhos centrados por baixo
  pessoas: [
    { id: 'charlotte', nome: ['Charlotte'], sexo: 'f', nasc: 1892, morte: 1947, local: 'Inglaterra',
      linha: 0, x: 606 },
    { id: 'antonio', nome: ['D. António'], sexo: 'm', nasc: 1892, morte: 1945, local: 'Portugal',
      linha: 0, x: 796 }, //grande Rei pa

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
      retrato: 'media/retratos/ficha/julia.jpg',
      retratoGrande: 'media/retratos/grande/julia.jpg',
      biografia: [
        'Nasceu no seio de uma família de classe média. Aos 18 anos, num evento da Universidade Nobre de Faro, conheceu o então Príncipe Herdeiro Edwards e os dois tornaram-se grandes amigos antes de se tornarem um casal.',
        'Nas primeiras semanas de relação, Júlia pensava que Edwards era apenas de uma família rica. Só quando a mãe dele quis conhecê-la é que lhe contou que era o Príncipe Herdeiro, e a reação dela ficou na história da família: "A Rainha quer-me conhecer a mim?" Dias depois, os pais de Júlia jantaram no Palácio Real com D. Inês, D. João e Edwards e, perante o espanto de todos, foi D. Inês quem os tranquilizou: não tinham de se preocupar com o estatuto social.',
        'Casou com o Rei em 2008, com um cortejo que juntou cerca de 25 mil pessoas nas ruas da capital, e é mãe de Joana, Ricardo e Gonçalo. Rainha Consorte desde 2014, acompanha o Rei nas cerimónias nacionais e nas visitas de Estado, como a que fizeram a Olarista, e já foi indicada por ele como Representante Real quando se ausentou do País. Na vida em família, foi ela quem publicou o vídeo com todos a cantar os parabéns ao Rei no seu aniversário, e no Natal de 2026 falou ao telefone, ao lado dele, com famílias que perderam alguém nos ataques das facções.',
      ] },
    { id: 'edwards3', nome: ['D. Edwards III'], sexo: 'm', nasc: 1979, morte: null, local: 'Libertalia', //Sua Majestade o Rei
      linha: 4, x: 321,
      retrato: 'media/retratos/ficha/edwards3.jpg',
      retratoGrande: 'media/retratos/grande/edwards3.jpg',
      biografia: [
        'Nasceu no Hospital da Realeza, filho de D. Inês e de D. João. Nessa tarde, uma multidão encheu as ruas à volta do hospital e viu o pai mostrá-lo da varanda, como manda a tradição quando nasce um herdeiro. Cresceu num ambiente reservado e só aos 16 anos saiu dele, ao entrar na Escola Secundária Farense, uma escola pública. Foi o primeiro membro da Família Real a fazê-lo e o exemplo ficou: é o caminho que os novos membros da família seguem até hoje.',
        'Aos 18 anos entrou na Universidade Nobre de Faro, onde se licenciou em Assuntos da Realeza e fez depois o mestrado em Ciência Política. Foi também na universidade que conheceu Júlia Moura. Casaram em 2008 e têm três filhos: Joana, Ricardo e Gonçalo. Quando volta à universidade, gosta de recordar os seus tempos de estudante e de o fazer com humor. Gosta também de desporto: em 2006 marcou três golos num jogo de futebol amador no Estádio Nacional, organizado para incentivar a prática desportiva.',
        'Foi Ministro da Realeza entre 2006 e 2011. Em 2014, quando D. Inês decidiu abdicar, subiu ao trono a 3 de outubro e foi coroado a 19 de novembro, perante chefes de Estado e de Governo de países vizinhos e aliados. Desde então aproximou o discurso de Natal dos Libertalians: foi o primeiro a fazê-lo fora do interior do Palácio, nos jardins, e nunca o faz sentado. Em 2026 terminou a mensagem a sentar-se à mesa de Natal com a Rainha e os três filhos, uma imagem de família que os Libertalians acolheram com enorme carinho.',
      ] },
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

    { id: 'joana', nome: ['Joana de', 'Lourenço'], sexo: 'f', nasc: 2004, morte: null, local: 'Libertalia', //crush de todos os putos do secundario em Libertalia
      linha: 5, x: 78,
      retrato: 'media/retratos/ficha/joana.jpg',
      retratoGrande: 'media/retratos/grande/joana.jpg',
      biografia: [
        'Nasceu no Hospital da Realeza e nunca tinha havido tanta gente à porta do hospital para conhecer um futuro monarca. Foi o pai quem a mostrou da varanda, já perto da meia-noite, com D. Inês ao lado. Era Princesa da Herança quando, em 2014, a avó abdicou e ela passou, com apenas 10 anos, a Princesa Herdeira.',
        'Até ao 9.º ano estudou num ambiente muito protegido e foi no 10.º que mudou para uma escola pública, onde fez o seu grupo de amigos, com duas amigas que já a acompanhavam desde o 7.º ano. Frequentou depois a Universidade Nobre de Faro, onde recebeu um prémio de mérito pelos resultados académicos, e aos 18 anos tornou-se Conselheira de Estado. Gosta de começar o dia com uma corrida, muitas vezes com primos, de aprender qualquer coisa nova ao fim da tarde e de passar as noites com a família e os amigos, entre concertos, cinema ou simplesmente em casa.',
        'É uma figura de referência para os jovens de Libertalia e defende que se fale abertamente de saúde mental, com mais apoio psicológico nas escolas e nas universidades. Em 2026, durante os Ataques das Facções e com os pais em visita de Estado a Olarista, assumiu a representação da Coroa no Comando Nacional e falou ao País. O Supremo Tribunal reconheceu, por unanimidade, que agiu dentro da lei, e o Rei condecorou-a com a Medalha de Mérito da Defesa Interna. Aos jovens que a admiram deixa uma mensagem simples: coragem e autenticidade.',
      ] },
    { id: 'ricardo', nome: ['Ricardo de', 'Lourenço'], sexo: 'm', nasc: 2007, morte: null, local: 'Libertalia',
      linha: 5, x: 226 },
    { id: 'goncalo', nome: ['Gonçalo de', 'Lourenço'], sexo: 'm', nasc: 2010, morte: null, local: 'Libertalia',
      linha: 5, x: 374 },
    { id: 'diogo', nome: ['Diogo'], sexo: 'm', nasc: 2006, morte: null, local: 'Libertalia',
      linha: 5, x: 562 },
    { id: 'sofia', nome: ['Sofia'], sexo: 'f', nasc: 2006, morte: null, local: 'Brasil', //segunda crush dos putos do secundario
      linha: 5, x: 714 },
    { id: 'rui', nome: ['Rui Godinho'], sexo: 'm', nasc: 2005, morte: null, local: 'Libertalia',
      linha: 5, x: 881 },
  ],

  // Casais e famílias (sem ano: parceiros)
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

  // reinados: nome sem "D." nem "Dona"
  reinados: [
    { pessoa: 'antonio', nome: 'António', inicio: 1938, fim: 1945 },
    { pessoa: 'edwards1', nome: 'Edwards I', inicio: 1945, fim: 1973 },
    { pessoa: 'edwards2', nome: 'Edwards II', inicio: 1973, fim: 1980 },
    { pessoa: 'ines', nome: 'Inês I', inicio: 1980, fim: 2014 },
    { pessoa: 'edwards3', nome: 'Edwards III', inicio: 2014, fim: null },
  ],

  // Lista da Família Real, na ordem do despacho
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
    { pessoa: 'joao', posicao: 15, ce: false, grupo: 2, ultimo: true }, // exceção, fica sempre em último
  ],

  // títulos dos grupos, pela ordem do despacho
  gruposDaLista: [
    'Descendentes e Esposa do Rei',
    'Irmã do Rei, filhos e parceiros',
    'Restante Família Real',
  ],
};
