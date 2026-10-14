'use strict';

window.NLK = window.NLK || {};

// Dados da Assembleia do Reino.
// Para atualizar: copiar o conteúdo de media/assembleiadoreino.csv para dentro dos acentos graves.
// Célula vazia: partido ainda inexistente. Zero: partido sem lugares.
NLK.csvAssembleia = `Partidos,Constituintes,1941,1946,1950,1954,1958,1962,1970,1978,1980,1985,1990,1995,2000,2005,2010,2015,2020,2025
Partido Comunista Libertalian (PCL),,,,,,15,67,94,103,74,88,69,54,69,100,97,81,96,83
Partido dos Trabalhadores (PT),,,,,,,,,,,,,,5,1,6,18,20,14
Movimento Socialista (MS),,,,,,,,,,,,,,16,2,7,6,7,8
Partido Monárquico (PM),75,20,51,38,25,38,36,27,5,13,10,28,20,6,2,5,0,2,1
Partido Real (PR),120,200,163,113,98,103,102,58,12,3,16,19,33,7,9,14,5,8,7
Movimento Democrático Nacional (MDN),,,,,,,31,27,47,53,64,52,43,13,24,31,14,25,37
Movimento da Politica Central (MPC),,,,,,,,,,,,,,,,,,3,0
Partido Cristão (PC),54,18,31,44,51,30,25,36,46,21,25,14,6,1,0,0,1,0,0
Partido Internacional Dos Estrangeiros (PIDE),,,,,,,,15,30,17,6,3,6,4,12,14,10,3,5
Partido Democrata (PD),,,,,,,,,,,1,2,9,12,6,21,14,9,20
Partido Liberal (PL),,,,,,,,13,27,89,60,83,99,133,111,68,92,93,91
Reino (R),,,,,,,,,,,,,,4,3,7,5,1,0
Partido da Federação (PF),,,,,,,,,,,,,,,,,4,1,0
Partido Progressista (PP),,,,,,,,,,,,,,,,,17,2,3
Partido da Revolução Popular (PRR),,,,,,,,,,,,,,,,0,3,0,0
Partido das Comunidades em Harmonia (PCH),,,,,,,,,,,,,,,,,,,1
Coligação Republicana (1937-54),6,15,16,21,30,,,,,,,,,,,,,,
Coligação de Esquerda (1937-58),7,10,4,28,42,28,,,,,,,,,,,,,
Coligação da Direita (1937-62),8,7,5,26,24,56,9,,,,,,,,,,,,`;

// Cores pela ordem das linhas do CSV: a 1.ª cor é do 1.º partido, e assim por diante.
// Um partido novo no fim do CSV precisa de uma cor nova no fim desta lista.
NLK.coresPartidos = [
  '#cc503e', // Partido Comunista Libertalian (PCL)
  '#ff0000', // Partido dos Trabalhadores (PT)
  '#ff9494', // Movimento Socialista (MS)
  '#fa6502', // Partido Monárquico (PM)
  '#ffc502', // Partido Real (PR)
  '#11a579', // Movimento Democrático Nacional (MDN)
  '#c800ff', // Movimento da Politica Central (MPC)
  '#3969ac', // Partido Cristão (PC)
  '#7f3c8d', // Partido Internacional Dos Estrangeiros (PIDE)
  '#00ccff', // Partido Democrata (PD)
  '#1100ff', // Partido Liberal (PL)
  '#8181fd', // Reino (R)
  '#e900fa', // Partido da Federação (PF)
  '#000000', // Partido Progressista (PP)
  '#78996c', // Partido da Revolução Popular (PRR)
  '#ff4000', // Partido das Comunidades em Harmonia (PCH)
  '#00ccff', // Coligação Republicana (1937-54)
  '#ff004c', // Coligação de Esquerda (1937-58)
  '#7a00f5', // Coligação da Direita (1937-62)
];

// Governo de cada legislatura: siglas dos partidos que o formam, pelo ano (cabeçalho do CSV).
// O hemiciclo rodeia os lugares destes partidos. Sem entrada: sem governo assinalado.
// O numeral romano de cada legislatura vem no comentário.
NLK.governosAssembleia = {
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
};

// Como mostrar o governo no hemiciclo: 'linha' (contorno escuro à volta dos lugares) ou 'destaque'
// (sombreado cinzento com contorno cinzento por baixo). Sem entrada: 'linha'. Experiência: só 2025 usa 'destaque'.
NLK.modosGovernoAssembleia = {
  2025: 'destaque',
};
