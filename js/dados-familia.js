'use strict';

window.NLK = window.NLK || {};

// Dados da Família Real (árvore e lista)
NLK.dadosFamilia = {
  // x: cônjuges a 190, filhos centrados por baixo
  pessoas: [
    { id: 'charlotte', nome: ['Charlotte'], sexo: 'f', nasc: 1892, morte: 1947, local: 'Inglaterra',
      linha: 0, x: 606,
      retrato: 'media/retratos/ficha/charlotte.jpg' },
    { id: 'antonio', nome: ['D. António'], sexo: 'm', nasc: 1892, morte: 1945, local: 'Portugal',
      retrato: 'media/retratos/ficha/antonio.jpg',
      retratoGrande: 'media/retratos/grande/antonio.jpg',
      biografia: [
        'António Melo e Azevedo de Lourenço foi o primeiro Rei de Libertalia e o início da linhagem da Família Real. Casou com Charlotte Fairclough, a primeira Rainha Consorte do País, e foi pai de Edwards I, que viria a sucedê-lo no trono.',
        'Aclamado no Largo de São Francisco em 27 de junho de 1938, reinou de 1938 a 1945, nos primeiros anos de um país que declarou a independência a 23 de novembro de 1937 e ficou livre a 7 de maio de 1938. No seu reinado foi aprovada a Constituição Nacional de Libertalia em 1940, o Rei fez questão de consolidar as Forças Armadas, e de promover junto da Assembleia do Reino que as leis essenciais fossem progressistas, sendo os seus valores considerados modernos até hoje. Juntou-se também à pressão da sua esposa Rainha Consorte Charlotte para que houvesse desde logo uma grande igualdade entre homens e mulheres na Lei e no País.',
        'Foi ele quem determinou, desde a fundação, os cinco valores de Libertalia: Liberdade, Igualdade, Justiça, Solidariedade e Paz. Embora essa declaração seja hoje menos relevante, na altura era um lema da Realeza e do País. O seu nome vive hoje na Marinha e Armada: o porta-aviões Dom António foi lançado em 1997.',
      ],
      linha: 0, x: 796 }, //grande Rei pa

    { id: 'carolina', nome: ['Carolina'], sexo: 'f', nasc: 1912, morte: 1978, local: 'Portugal',
      linha: 1, x: 511,
      retrato: 'media/retratos/ficha/carolina.jpg' },
    { id: 'edwards1', nome: ['D. Edwards I'], sexo: 'm', nasc: 1912, morte: 1973, local: 'Portugal',
      retrato: 'media/retratos/ficha/edwards1.jpg',
      retratoGrande: 'media/retratos/grande/edwards1.jpg',
      biografia: [
        'Jorge Edwards Melo Fairclough de Lourenço nasceu em 1912, antes da independência de Libertalia. Aos 25 anos lutou com as forças revolucionárias, tendo brevemente lutado pelas forças monárquicas nas disputas internas depois da conquista da independência.',
        'Subiu ao trono em 1945, depois da morte do pai, e reinou durante 28 anos, ao lado da Rainha Consorte Carolina. Logo no primeiro ano de reinado homenageou, a título póstumo, o republicano Carlos Machado e o monárquico José Henriques, com a Medalha de Honra Militar, pela sua contribuição histórica para a independência. Embora o seu pai não o tivesse feito devido às relações pessoais que obteve com ambos durante os confrontos internos, Edwards discordava da sua visão.',
        'Foi um reinado de construção. Em 1963 foi vítima de uma tentativa de assassinato que falhou, mas que abriu os olhos para graves falhas de segurança e permitiu à Família Real, no mesmo ano, elevar facilmente a Guarda Real a um braço das Forças Armadas, com benefícios e poderes de detenção extras. Em 1965 ajudou o então Governo a criar o Sistema Público de Saúde (SPS) que, na altura, embora tenha sido um conceito apreciado, acredita-se que era demasiado caro para os cofres do Reino. Nos seus últimos anos de vida foi muitas vezes operado, tendo uma saúde debilitada, e pediu três vezes que Edwards II assumisse a Regência.',
      ],
      linha: 1, x: 701 },

    { id: 'beatriz', nome: ['Beatriz'], sexo: 'f', nasc: 1935, morte: 2009, local: 'Portugal',
      linha: 2, x: 204,
      retrato: 'media/retratos/ficha/beatriz.jpg' },
    { id: 'edwards2', nome: ['D. Edwards II'], sexo: 'm', nasc: 1931, morte: 1980, local: 'Portugal',
      linha: 2, x: 394,
      retrato: 'media/retratos/ficha/edwards2.jpg',
      retratoGrande: 'media/retratos/grande/edwards2.jpg',
      biografia: [
        'Miguel Edwards de Lourenço, neto do primeiro Rei de Libertalia, D. António, e da Rainha Consorte Charlotte, foi o filho mais velho de Edwards I e da Rainha Consorte Carolina e irmão de Isabel. Subiu ao trono em 1973, quando o pai morreu, e foi o terceiro monarca da história do país, o último monarca a nascer antes da existência de Libertalia e até agora o último a nascer fora do território Libertalian.',
        'Quando a sobrinha tomou o apelido Godinho ao invés do apelido da Casa Real de Lourenço, aceitou os sucessivos pedidos da irmã para não forçar a alteração do apelido, o que originou o ramo Godinho da Família Real, até hoje contestado. Já em 1975 homenageou, a título póstumo, a avó, a Rainha Consorte Charlotte, com a Medalha de Honra Real, pela sua voz política em favor do voto universal para todas as mulheres e raças.',
        'Em 1980 foi assassinado. Ainda viveu o nascimento do futuro Rei: em 1979, quando nasceu o neto Edwards III, apareceu na varanda do Hospital da Realeza, ao lado do genro, D. João, para o mostrar ao povo.',
      ] },
    { id: 'isabel', nome: ['Isabel'], sexo: 'f', nasc: 1940, morte: 2016, local: 'Portugal',
      linha: 2, x: 841 },
    { id: 'rafael', nome: ['Rafael', 'Godinho'], sexo: 'm', nasc: 1942, morte: 2018, local: 'Libertalia',
      linha: 2, x: 1031 },

    { id: 'ines', nome: ['D. Inês'], sexo: 'f', nasc: 1955, morte: null, local: 'Libertalia',
      linha: 3, x: 299,
      retrato: 'media/retratos/ficha/ines.jpg',
      retratoGrande: 'media/retratos/grande/ines.jpg',
      biografia: [
        'Inês Carolina Viegas de Lourenço subiu ao trono em 1980, quando o pai foi assassinado, e foi a primeira mulher a reinar em Libertalia e até hoje a monarca a ascender ao trono mais nova, na altura com 25 anos. Casada com D. João, é mãe do Rei Edwards III e de Clara, e avó de Joana, Ricardo, Gonçalo e Diogo.',
        'O seu reinado durou 34 anos e é até hoje o reinado mais longo de Libertalia. Em 1996 criou a Ordem da Majestade Charlotte, que premeia serviços à justiça social, à igualdade de género e aos direitos dos jovens e das mulheres, e a Ordem da Majestade Carolina, dedicada à paz e à diplomacia, que levam os nomes da bisavó e da avó. Em 2006 apoiou a mudança da lei da sucessão que acabou com a preferência masculina em vigor desde 1938, para que os filhos do Rei sigam por ordem de nascimento, sejam rapazes ou raparigas.',
        'Em 2014 os médicos ficaram bastante preocupados com a saúde da Rainha, sobretudo com o antecedente do seu avô, e depois de se reunir várias vezes decidiu abdicar em prol do seu filho Edwards III. Em 2017 confirmou-se que afinal não tinha problemas tão graves como o avô e que a agenda de monarca lhe trazia um stress que piorava a situação. Em 2018, numa entrevista, disse que se soubesse por completo o estado da sua saúde possivelmente não teria abdicado tão cedo, mas que provavelmente o teria feito de qualquer maneira.',
      ] },
    { id: 'joao', nome: ['D. João'], sexo: 'm', nasc: 1957, morte: null, local: 'Libertalia',
      linha: 3, x: 489,
      retrato: 'media/retratos/ficha/joao.jpg' },
    { id: 'helena', nome: ['Helena', 'Godinho'], sexo: 'f', nasc: 1961, morte: null, local: 'Libertalia',
      linha: 3, x: 936 },
    { id: 'guilherme', nome: ['Guilherme'], sexo: 'm', nasc: 1960, morte: null, local: 'Libertalia',
      linha: 3, x: 1126 },

    { id: 'julia', nome: ['Júlia Moura'], sexo: 'f', nasc: 1984, morte: null, local: 'Libertalia',
      linha: 4, x: 131,
      retrato: 'media/retratos/ficha/julia.jpg',
      retratoGrande: 'media/retratos/grande/julia.jpg',
      biografia: [
        'Júlia Moura é casada com Edwards III e atual Rainha Consorte de Libertalia. Nasceu em 1984 numa família de classe média de Faro. Aos 10 anos a sua família foi despejada por não conseguir pagar a renda, tendo de viver com os avós maternos durante os seis anos seguintes. Na sua adolescência destacava-se como uma aluna de grande inteligência e trabalho árduo. As suas grandes notas permitiram que lhe fosse atribuída uma bolsa para estudar Direito na Universidade Nobre de Faro (UNF). Foi lá que conheceu Edwards III, num evento da Associação Académica da UNF (AAUNF).',
        'Após terminar o seu curso, conseguiu ainda ser advogada e até mesmo professora. Em 2014, quando se tornou Rainha Consorte, viu-se obrigada a abandonar ambas as profissões, tendo deixado de ser advogada imediatamente e professora no final do ano letivo de 2014/15, tendo o Rei aberto uma grande exceção para tornar esse pedido de Júlia Moura possível.',
      ] },
    { id: 'edwards3', nome: ['D. Edwards III'], sexo: 'm', nasc: 1979, morte: null, local: 'Libertalia', //Sua Majestade o Rei
      linha: 4, x: 321,
      retrato: 'media/retratos/ficha/edwards3.jpg',
      retratoGrande: 'media/retratos/grande/edwards3.jpg',
      biografia: [
        'Paulo Edwards Viegas de Lourenço nasceu a 14 de julho de 1979, filho de D. Inês e de D. João. Nessa tarde, uma multidão encheu as ruas à volta do hospital e viu o pai mostrá-lo da varanda, como manda a tradição quando nasce um herdeiro. Cresceu na maior privacidade após a mãe se tornar Rainha, aquando do assassinato de Edwards II. No entanto, quando alcançou o ensino secundário passou a frequentar uma escola pública, que serve de exemplo para os jovens da Família Real desde então.',
        'Aos 18 anos entrou na Universidade Nobre de Faro, onde se licenciou em Assuntos da Realeza e fez depois o mestrado em Ciência Política. Foi também na universidade que conheceu Júlia Moura. Casaram em 2008 e têm três filhos: Joana, Ricardo e Gonçalo.',
        'Até agora, no seu reinado, passou uma grande transformação no panorama político, tendo em 2024 aceitado o retorno do Primeiro-Ministro no lugar do Porta-Voz do Governo, diminuindo assim o poder da Coroa em apontar ministros. Mesmo antes de 2024 só duas vezes tinha usado esse poder. Sua Majestade preocupa-se com a continuidade da democracia e com a segurança dos cidadãos Libertalians, sendo esses os seus atuais focos neste momento.',
      ] },
    { id: 'clara', nome: ['Clara'], sexo: 'f', nasc: 1983, morte: null, local: 'Libertalia',
      linha: 4, x: 467,
      retrato: 'media/retratos/ficha/clara.jpg' },
    { id: 'lucas', nome: ['Lucas'], sexo: 'm', nasc: 1986, morte: null, local: 'Libertalia',
      linha: 4, x: 657,
      retrato: 'media/retratos/ficha/lucas.jpg' },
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
        'Joana Beatriz Fairclough de Lourenço nasceu em 2004 e nunca tinha havido tanta gente à porta do hospital para conhecer um futuro monarca. Foi o pai quem a mostrou da varanda, já perto da meia-noite, com D. Inês ao lado. Era Princesa da Herança quando, em 2014, a avó abdicou e ela passou, com 10 anos, a Princesa Herdeira.',
        'Fora da agenda oficial, gosta de começar o dia com uma corrida, muitas vezes com os irmãos e os primos. Acha que aprender qualquer coisa nova todos os dias é um importante processo de aprendizagem e valoriza passar as noites com a família, mesmo que simplesmente em casa.',
        'Tem um amor profundo por Libertalia e pelos Libertalians e acredita profundamente na proximidade: gosta de ouvir as pessoas, de perceber o que sentem e de estar perto delas. Defende por isso que se fale abertamente de saúde mental, com mais apoio psicológico nas escolas. É uma figura de referência para os jovens do País e deixa-lhes uma mensagem simples: coragem e autenticidade.',
      ] },
    { id: 'ricardo', nome: ['Ricardo de', 'Lourenço'], sexo: 'm', nasc: 2007, morte: null, local: 'Libertalia',
      linha: 5, x: 226,
      retrato: 'media/retratos/ficha/ricardo.jpg',
      retratoGrande: 'media/retratos/grande/ricardo.jpg',
      biografia: [
        'Ricardo António de Lourenço nasceu em 2007 e é o segundo filho do Rei Edwards III e da Rainha Júlia, irmão do meio da Princesa Herdeira Joana e do Príncipe Gonçalo, e o segundo na linha de sucessão ao trono.',
        'Cresceu no Palácio Real de Faro, numa família que procura, tanto quanto a segurança permite, que os mais novos tenham uma vida normal. No verão sai com os irmãos, sempre acompanhado pela Guarda Real. Estuda atualmente na Universidade Nobre de Faro (UNF). Não tem um perfil muito público, mas não é raro ser avistado nos centros comerciais e nas atrações de Faro, comummente acompanhado de amigos e, mais raramente, de familiares. Mesmo não sendo uma figura muito acessível, é descrito por quem o conhece na UNF ou no seu percurso escolar como extrovertido e humilde.',
      ] },
    { id: 'goncalo', nome: ['Gonçalo de', 'Lourenço'], sexo: 'm', nasc: 2010, morte: null, local: 'Libertalia',
      linha: 5, x: 374,
      retrato: 'media/retratos/ficha/goncalo.jpg',
      retratoGrande: 'media/retratos/grande/goncalo.jpg',
      biografia: [
        'É o mais novo dos três filhos do Rei Edwards III e da Rainha Júlia e o terceiro na linha de sucessão ao trono, atrás da Princesa Herdeira Joana e do Príncipe Ricardo. Cresce no Palácio Real de Faro, junto dos irmãos, numa família que quer, tanto quanto a segurança permite, uma vida normal para os mais novos. No verão sai com a Joana e o Ricardo, sempre acompanhado pela Guarda Real.',
        'Ainda é menor de idade e por isso ainda não é Conselheiro de Estado, mas o seu lugar já está à vista: em 2028, quando fizer 18 anos, entrará para o Conselho, na última entrada prevista no reinado do pai. Até lá, vai acompanhando a família nas ocasiões em que o Reino a quer ver reunida. Atualmente frequenta o curso de ciências socioeconómicas do ensino secundário.',
      ] },
    { id: 'diogo', nome: ['Diogo'], sexo: 'm', nasc: 2006, morte: null, local: 'Libertalia',
      linha: 5, x: 562,
      retrato: 'media/retratos/ficha/diogo.jpg' },
    { id: 'sofia', nome: ['Sofia'], sexo: 'f', nasc: 2006, morte: null, local: 'Brasil', //segunda crush dos putos do secundario
      linha: 5, x: 714,
      retrato: 'media/retratos/ficha/sofia.jpg' },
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
