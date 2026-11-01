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
  },
};
