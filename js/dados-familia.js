'use strict';

window.NLK = window.NLK || {};

// Dados da Família Real (árvore e lista)
NLK.dadosFamilia = {
  // x: cônjuges a 190, filhos centrados por baixo
  pessoas: [
    { id: 'charlotte', nome: ['Charlotte'], sexo: 'f', nasc: 1892, morte: 1947, local: 'Inglaterra',
      linha: 0, x: 606 },
    { id: 'antonio', nome: ['D. António'], sexo: 'm', nasc: 1892, morte: 1945, local: 'Portugal',
      biografia: [
        'António Lourenço foi o primeiro Rei de Libertalia e o início da linhagem da Família Real. Casou com Charlotte Edith Fairclough, a primeira Rainha Consorte do país, e foi pai de Edwards I, que viria a sucedê-lo no trono.',
        'Aclamado no Largo de São Francisco, reinou de 1938 a 1945, nos primeiros anos de um país que declarou a independência a 23 de novembro de 1937 e ficou livre a 7 de maio de 1938. No seu reinado ganharam forma as Forças Armadas, em 1938, e em 1944 foi oficializada a Marinha e Armada, cujo nome popular ele quis manter. A Constituição foi aprovada a 23 de novembro de 1940, exatos três anos depois da declaração de independência.',
        'Foi ele quem determinou, desde a fundação, os cinco valores de Libertalia: Liberdade, Igualdade, Justiça, Solidariedade e Paz. Em 1943 criou a Medalha de Honra Real e a Medalha de Honra Militar. O seu nome vive hoje na Marinha e Armada: o porta-aviões Dom António foi lançado em 1997.',
      ],
      linha: 0, x: 796 }, //grande Rei pa

    { id: 'carolina', nome: ['Carolina'], sexo: 'f', nasc: 1912, morte: 1978, local: 'Portugal',
      linha: 1, x: 511 },
    { id: 'edwards1', nome: ['D. Edwards I'], sexo: 'm', nasc: 1912, morte: 1973, local: 'Portugal',
      biografia: [
        'Segundo Rei de Libertalia, Edwards I foi o filho de António e da Rainha Consorte Charlotte. Casou com Carolina ainda antes de o país existir e tiveram dois filhos: Edwards II, que lhe sucederia no trono, e Isabel.',
        'Subiu ao trono em 1945, depois da morte do pai, e reinou durante 28 anos, ao lado da Rainha Consorte Carolina. Logo em 1946 homenageou, a título póstumo, Carlos Machado, que dirigiu o Movimento Armado do Algarve, e José Henriques, com a Medalha de Honra Militar, pela sua contribuição histórica para a independência.',
        'Foi um reinado de construção. Em 1963 a Guarda Real passou a integrar as Forças Armadas e em 1964 foram criadas a Medalha de Mérito Real e a Medalha de Mérito da Defesa Interna. Morreu em 1973 e foi o filho, Edwards II, quem lhe sucedeu.',
      ],
      linha: 1, x: 701 },

    { id: 'beatriz', nome: ['Beatriz'], sexo: 'f', nasc: 1935, morte: 2009, local: 'Portugal',
      linha: 2, x: 204 },
    { id: 'edwards2', nome: ['D. Edwards II'], sexo: 'm', nasc: 1931, morte: 1980, local: 'Portugal',
      linha: 2, x: 394,
      biografia: [
        'Neto do primeiro Rei de Libertalia, D. António, e da Rainha Consorte Charlotte, foi o filho mais velho de Edwards I e da Rainha Consorte Carolina e irmão de Isabel. Subiu ao trono em 1973, quando o pai morreu, e foi o terceiro monarca da história do país, reinando ao lado da Rainha Consorte Beatriz, com quem teve uma única filha, Inês.',
        'Foi um Rei de gestos de reconhecimento. Em 1974 criou a Ordem da Bandeira, que premeia estrangeiros que fazem bem ao mundo e a Libertalia, e em 1975 a Medalha de Mérito Civil, para quem serve a saúde, a educação, o desporto, a cultura ou o ensino, e a Medalha de Mérito Empresarial. Nesse mesmo ano de 1975 homenageou, a título póstumo, a avó, a Rainha Consorte Charlotte, com a Medalha de Honra Real, pela sua voz política em favor do voto universal para todas as mulheres e raças.',
        'Em 1980 foi assassinado e a filha Inês sucedeu-lhe no trono, tornando-se a primeira mulher a reinar em Libertalia. Ainda viveu o nascimento do futuro Rei: em 1979, quando nasceu o neto Edwards III, apareceu na varanda do Hospital da Realeza, ao lado do genro, D. João, para o mostrar ao povo. A memória do seu reinado vive hoje na Marinha e Armada: uma das fragatas da Classe A, lançada em 2021, leva o seu nome.',
      ] },
    { id: 'isabel', nome: ['Isabel'], sexo: 'f', nasc: 1940, morte: 2016, local: 'Portugal',
      linha: 2, x: 841 },
    { id: 'rafael', nome: ['Rafael', 'Godinho'], sexo: 'm', nasc: 1942, morte: 2018, local: 'Libertalia',
      linha: 2, x: 1031 },

    { id: 'ines', nome: ['D. Inês'], sexo: 'f', nasc: 1955, morte: null, local: 'Libertalia',
      linha: 3, x: 299,
      biografia: [
        'Filha única de Edwards II e da Rainha Consorte Beatriz, subiu ao trono em 1980, quando o pai foi assassinado, e foi a primeira mulher a reinar em Libertalia. Casada com D. João, é mãe do Rei Edwards III e de Clara, e avó de Joana, Ricardo, Gonçalo e Diogo.',
        'O seu reinado durou 34 anos e deixou distinções que ainda hoje existem. Em 1996 criou a Ordem da Majestade Charlotte, que premeia serviços à justiça social, à igualdade de género e aos direitos dos jovens e das mulheres, e a Ordem da Majestade Carolina, dedicada à paz e à diplomacia, que levam os nomes da bisavó e da avó, e ainda a Medalha de Mérito Coletivo, a única que pode ser atribuída a associações e empresas. Em 2006 apoiou a mudança da lei da sucessão que acabou com a preferência masculina em vigor desde 1938, para que os filhos do Rei sigam por ordem de nascimento, sejam rapazes ou raparigas.',
        'Em 2014, depois de três Conselhos de Estado em menos de duas semanas, decidiu abdicar, porque sentiu que já não conseguia cumprir a agenda como queria e não quis prejudicar o Reino. O decreto entrou em vigor à meia-noite de 3 de outubro e o filho foi coroado a 19 de novembro, numa cerimónia a que assistiram chefes de Estado e de Governo de países vizinhos e aliados. Hoje, como Rainha Emérita, é Ministra da Realeza por indicação do Rei e continua a ser uma presença querida nas grandes ocasiões: no Dia da Declaração de Independência foi recebida pela multidão com uma ovação de pé e esteve na cerimónia em que a neta, a Princesa Herdeira Joana, recebeu a Medalha de Mérito da Defesa Interna.',
      ] },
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
        'Foi na Universidade Nobre de Faro, onde conheceu o hoje Rei, que Júlia construiu também o seu percurso académico. Muito antes de ser Princesa ou Rainha, foi aluna de mérito, e os resultados que alcançou valeram-lhe uma bolsa de estudo. Mais tarde, já como Princesa, foi professora de Educação Cívica, e o gosto por ensinar e por aprender acompanha-a até hoje.',
        'Casou com o Rei em 2008 e é mãe de Joana, Ricardo e Gonçalo. Rainha Consorte desde 2014, acompanha o Rei nas cerimónias nacionais e nas visitas de Estado, com a simplicidade de quem cresceu numa família de classe média. Em casa, procura que os três filhos tenham uma vida tão normal quanto a segurança permite.',
      ] },
    { id: 'edwards3', nome: ['D. Edwards III'], sexo: 'm', nasc: 1979, morte: null, local: 'Libertalia', //Sua Majestade o Rei
      linha: 4, x: 321,
      retrato: 'media/retratos/ficha/edwards3.jpg',
      retratoGrande: 'media/retratos/grande/edwards3.jpg',
      biografia: [
        'Edwards Leal Batista de Lourenço nasceu no Hospital da Realeza, filho de D. Inês e de D. João. Nessa tarde, uma multidão encheu as ruas à volta do hospital e viu o pai mostrá-lo da varanda, como manda a tradição quando nasce um herdeiro. Cresceu na maior privacidade após a mãe se tornar Rainha, aquando do assassinato de Edwards II. No entanto, quando alcançou o ensino secundário passou a frequentar uma escola pública, que serve de exemplo para os jovens da Família Real desde então.',
        'Aos 18 anos entrou na Universidade Nobre de Faro, onde se licenciou em Assuntos da Realeza e fez depois o mestrado em Ciência Política. Foi também na universidade que conheceu Júlia Moura. Casaram em 2008 e têm três filhos: Joana, Ricardo e Gonçalo.',
        'Foi Ministro da Realeza entre 2006 e 2011. Em 2014, quando D. Inês decidiu abdicar, subiu ao trono a 3 de outubro e foi coroado a 19 de novembro, perante chefes de Estado e de Governo de países vizinhos e aliados. Desde então aproximou o discurso de Natal dos Libertalians: foi o primeiro a fazê-lo fora do interior do Palácio, nos jardins, e nunca o faz sentado.',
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
        'Joana Beatriz Fairclough de Lourenço nasceu no Hospital da Realeza e nunca tinha havido tanta gente à porta do hospital para conhecer um futuro monarca. Foi o pai quem a mostrou da varanda, já perto da meia-noite, com D. Inês ao lado. Era Princesa da Herança quando, em 2014, a avó abdicou e ela passou, com apenas 10 anos, a Princesa Herdeira.',
        'Fora da agenda oficial, gosta de começar o dia com uma corrida, muitas vezes com primos, de aprender qualquer coisa nova ao fim da tarde e de passar as noites com a família, entre concertos, cinema ou simplesmente em casa.',
        'Tem um amor profundo por Libertalia e pelos Libertalians, e a sua marca é a proximidade: gosta de ouvir as pessoas, de perceber o que sentem e de estar perto delas. Defende por isso que se fale abertamente de saúde mental, com mais apoio psicológico nas escolas. Figura de referência para os jovens do País, deixa-lhes uma mensagem simples: coragem e autenticidade.',
      ] },
    { id: 'ricardo', nome: ['Ricardo de', 'Lourenço'], sexo: 'm', nasc: 2007, morte: null, local: 'Libertalia',
      linha: 5, x: 226,
      retrato: 'media/retratos/ficha/ricardo.jpg',
      retratoGrande: 'media/retratos/grande/ricardo.jpg',
      biografia: [
        'É o segundo filho do Rei Edwards III e da Rainha Júlia, irmão do meio da Princesa Herdeira Joana e do Príncipe Gonçalo, e o segundo na linha de sucessão ao trono. Cresceu no Palácio Real de Faro, numa família que procura, tanto quanto a segurança permite, que os mais novos tenham uma vida normal: no verão sai com os irmãos, sempre acompanhado pela Guarda Real, e no Dia de Libertalia desfila no segundo carro do Cortejo Real, logo atrás dos pais e da Joana.',
      ] },
    { id: 'goncalo', nome: ['Gonçalo de', 'Lourenço'], sexo: 'm', nasc: 2010, morte: null, local: 'Libertalia',
      linha: 5, x: 374,
      retrato: 'media/retratos/ficha/goncalo.jpg',
      retratoGrande: 'media/retratos/grande/goncalo.jpg',
      biografia: [
        'É o mais novo dos três filhos do Rei Edwards III e da Rainha Júlia e o terceiro na linha de sucessão ao trono, atrás da Princesa Herdeira Joana e do Príncipe Ricardo. Cresceu no Palácio Real de Faro, junto dos irmãos, numa família que quer, tanto quanto a segurança permite, uma vida normal para os mais novos: no verão sai com a Joana e o Ricardo, sempre acompanhado pela Guarda Real, e no Dia de Libertalia desfila com o Ricardo no Cortejo Real.',
        'Ainda é menor de idade e por isso ainda não é Conselheiro de Estado, mas o seu lugar já está à vista: em 2028, quando fizer 18 anos, entrará para o Conselho, na última entrada prevista no reinado do pai. Até lá, vai acompanhando a família nas ocasiões em que o Reino a quer ver reunida.',
      ] },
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
    { pessoa: 'ines', nome: 'Emérita Inês', inicio: 1980, fim: 2014 },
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
