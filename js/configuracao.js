'use strict';

window.NLK = window.NLK || {};

// Decisões do site que os CSV não trazem
NLK.configuracao = {
  // caminhos dos CSV, lidos por endereço
  ficheiros: {
    assembleia: 'media/assembleiadoreino.csv',
    asaf: {
      alocacoes: 'media/asaf/alocacoes.csv',
      votacoes: 'media/asaf/votacoes.csv',
      controlo: 'media/asaf/controlo.csv',
      assentos: 'media/asaf/assentos.csv',
      // JSON opcional: nações que não votaram
      naoVotaram: 'media/asaf/naovotaram.json',
    },
  },

  assembleia: {
    // cor por sigla do partido (ou rótulo inteiro)
    cores: {
      PCL: '#cc503e',
      PT: '#ff0000',
      MS: '#ff9494',
      PM: '#fa6502',
      PR: '#ffc502',
      MDN: '#11a579',
      MPC: '#c800ff',
      PC: '#3969ac',
      PIDE: '#7f3c8d',
      PD: '#00ccff',
      PL: '#1100ff',
      R: '#8181fd',
      PF: '#e900fa',
      PP: '#000000',
      PRR: '#78996c',
      PCH: '#ff4000',
      'Coligação Republicana (1937-54)': '#00ccff',
      'Coligação de Esquerda (1937-58)': '#ff004c',
      'Coligação da Direita (1937-62)': '#7a00f5',
    },

    // governo de cada legislatura, pelo ano
    governos: {
      1941: ['PR'], // I
      1946: ['PR'], // II
      1950: ['PR', 'PM'], // III
      1954: ['PR', 'PM'], // IV
      1958: ['PR', 'PM'], // V
      1962: ['PR', 'PM'], // VI
      1970: ['PCL'], // VII
      1978: ['PCL'], // VIII
      1980: ['PL'], // IX
      1985: ['PCL'], // X
      1990: ['PL', 'MDN', 'PC', 'PIDE', 'PD'], // XI
      1995: ['PL', 'PC', 'PIDE', 'PD'], // XII
      2000: ['PL', 'PD'], // XIII
      2005: ['PL', 'PD', 'PIDE'], // XIV
      2010: ['PCL', 'PT', 'MS'], // XV
      2015: ['PL', 'PD'], // XVI
      2020: ['PCL', 'PT', 'MS'], // XVII
      2025: ['PL', 'PD'], // XVIII
    },

    // títulos das colunas que não são anos
    titulos: { constituintes: 'Assembleia Constituinte' },
  },

  asaf: {
    // cor por voto (F, C ou A)
    coresDosVotos: { F: '#1f9d55', C: '#d93a35', A: '#f2c200' },
    corFalta: '#9aa3b2',
    // lugares de quem não participou (AUSENTE)
    corAusente: '#dde1e9',
    // quinzenas acabadas: quem não votou não participou
    quinzenasTerminadas: ['I.1', 'I.2', 'I.3'],
  },

  // escala de viagem das embaixadas
  niveisDeViagem: [
    { nivel: 1, nome: 'Precauções Normais', descricao: 'Viajem segura, serviços de segurança e saúde estáveis.' },
    { nivel: 2, nome: 'Maior Precaução', descricao: 'Crime frequente contra turistas. Serviços de segurança e saúde pouco estáveis.' },
    {
      nivel: 3,
      nome: 'Reconsidere viagem',
      descricao: 'Crise política ou social moderada, grande dificuldade nas autoridades locais em manterem a segurança e a saúde.',
    },
    {
      nivel: 4,
      nome: 'Não viaje',
      descricao: 'A sua segurança e saúde estão num risco muito elevado. Se estiver no território considere voltar para NLK.',
    },
  ],

  // apoio permanente a cidadãos no estrangeiro
  apcle: { telefone: '(+23) 003-7777' },

  // nações com parlamento alojado no site
  embaixadas: [
    {
      id: 'olarista',
      nome: 'Olarista',
      nivel: 1,
      embaixada: { telefone: '(+23) 003-4278', horario: 'das 8h às 22h todos os dias, hora olariense' },
      texto: 'Olarista é um dos amigos mais próximos de Libertalia. A amizade foi-se construindo em visitas e celebrações partilhadas e ficou provada nas horas mais difíceis, quando Olarista estendeu a mão ao nosso povo. Libertalia não esquece e vê em Olarista um parceiro de confiança, hoje e amanhã.',
      bandeira: 'media/embaixadas/bandeiras/olarista.png',
      parlamento: {
        nome: 'Forneiro Nacional',
        // cor por partido, para todas as câmaras
        cores: { Liberal: '#a80000', 'Médio': '#373737', Conservador: '#004080' },
        camaras: [
          {
            id: 'conselheiros',
            nome: 'Câmara dos Conselheiros',
            tipo: 'Câmara alta',
            ficheiro: 'media/embaixadas/parlamentos/olarista-conselheiros.csv',
          },
          {
            id: 'representantes',
            nome: 'Câmara dos Representantes',
            tipo: 'Câmara baixa',
            ficheiro: 'media/embaixadas/parlamentos/olarista-representantes.csv',
          },
        ],
      },
    },
    {
      id: 'espargos',
      nome: 'Espargos',
      nivel: 1,
      embaixada: { telefone: '(+23) 003-4120', horario: 'das 10h às 20h todos os dias, hora salense', morada: 'Mansão Latour, Emberway, PY-19 Pyrebridge, Comunas Reais de Espargos' },
      texto: 'Libertalia olha para Espargos com boa vontade. É uma nação da qual Libertalia aprecia a representatividade dos seus cidadãos e o espírito de progresso do país. Libertalia pretende conhecer-se melhor e construir, passo a passo, uma relação bilateral de respeito e cooperação aos mais diversos níveis, comerciais, sociais, culturais, etc.',
      bandeira: 'media/embaixadas/bandeiras/espargos.jpg',
      parlamento: {
        nome: 'Veche de Espargos',
        cores: {
          'Partido de Ecolignum': '#2e9e4a',
          'Partido Rublevka': '#d62f2f',
          'Chega Espargos!': '#9aa0a6',
          'Partido do Mindelo': '#2f6fdb',
          'Partido Holandês': '#f28c28',
        },
        camaras: [{ id: 'unica', ficheiro: 'media/embaixadas/parlamentos/espargos.csv' }],
      },
    },
    {
      id: 'samosil',
      nome: 'Samosil',
      nivel: 1,
      embaixada: { telefone: '(+23) 003-4004', horario: 'das 8h às 22h todos os dias, hora samosiliana', morada: 'Rua de Palla I, Vascotopia, Samosil' },
      consulado: { morada: 'Rua 23 de Junho, Salandova, Samosil' },
      texto: 'Samosil é um dos grandes parceiros de Libertalia e um amigo com quem se conversa sempre de frente. Os dois países comerciam e cooperam em benefício dos seus povos e, onde há diferenças, Libertalia prefere a franqueza e a diplomacia ao silêncio. Entre os dois países há um historial de cooperação social, comercial e de segurança contra ameaças contra ambos. Sabemos que em Samosil o nosso País é muito apreciado e pretendemos sempre reciprocar essa apreciação em Libertalia. Procuramos um futuro onde os dois Reinos prosperam lado a lado.',
      bandeira: 'media/embaixadas/bandeiras/samosil.png',
      parlamento: {
        nome: 'Parlamento',
        cores: {
          PDNS: '#2e9e4a',
          PLS: '#f28c28',
          PNS: '#2f6fdb',
          PTS: '#d62f2f',
          PCS: '#f2c200',
          PR: '#111111',
        },
        camaras: [{ id: 'unica', ficheiro: 'media/embaixadas/parlamentos/samosil.csv' }],
      },
    },
    {
      id: 'herya',
      nome: 'Herya',
      nivel: 2,
      embaixada: { telefone: '(+23) 003-4601', horario: 'das 7h às 22h todos os dias, hora heryae' },
      texto: 'Libertalia respeita Herya e quer com esse país uma relação de paz e de entendimento. As duas nações têm interesses comuns e o diálogo já mostrou que, havendo vontade dos dois lados, as divergências resolvem-se à mesa e não pela tensão. Libertalia quer continuar por esse caminho, o da cooperação e da confiança, e desenvolver uma excelente relação bilateral com os heryae.',
      bandeira: 'media/embaixadas/bandeiras/herya.jpg',
      parlamento: {
        nome: 'Parlamento',
        cores: {
          PC: '#f22602',
          PAH: '#000000',
          MEL: '#ec5f9c',
          PNR: '#8c0d0d',
          PID: '#ce0de7',
          PFR: '#560075',
          PE: '#11f211',
          PIC: '#035f03',
          MPLA: '#035f03',
          PPD: '#29c2f5',
          CM: '#878787',
          PLI: '#ffe01a',
          BM: '#68c1df',
          PCH: '#1437e6',
          LNH: '#061c74',
          'ENU (PNR/PID)': '#8c0d0d',
        },
        camaras: [
          { id: 'nacional', nome: 'Parlamento Nacional', ficheiro: 'media/embaixadas/parlamentos/herya-nacional.csv' },
          { id: 'colonial', nome: 'Parlamento Colonial', ficheiro: 'media/embaixadas/parlamentos/herya-colonial.csv' },
        ],
      },
    },
  ],
};
