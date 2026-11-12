'use strict';

window.NLK = window.NLK || {};

// História do jogo (exemplo para testar o motor)
(function (NLK) {
  NLK.dadosJogo = {
    titulo: 'Serviço de Informações Estratégicas de Libertalia',
    // lado: onde fica o retrato (esquerda por omissão)
    personagens: {
      diretora: { nome: 'Diretora Vale', cor: '#8e1b2d', silhueta: 'mulher' },
      cardoso: { nome: 'Agente Cardoso', cor: '#1d6b57', silhueta: 'sombra' },
      tu: { nome: 'Tu', cor: '#2f62d8', silhueta: 'homem', lado: 'direita' },
    },
    inicio: 'abertura',
    // passo: texto, escolhas, vai ou fim
    cenas: {
      abertura: [
        { texto: 'Libertalia. Sede dos Serviços de Inteligência. Três da manhã.' },
        {
          quem: 'diretora',
          texto: 'Obrigada por teres vindo a esta hora. Temos um problema que não pode chegar à imprensa.',
        },
        { quem: 'diretora', texto: 'Alguém está a passar os despachos do Palácio a uma nação vizinha.' },
        {
          escolhas: [
            { texto: 'Quem tem acesso a esses despachos?', vai: 'acesso' },
            { texto: 'Isto não é assunto para nós.', vai: 'recusa' },
            { texto: 'Conte comigo.', vai: 'aceito' },
          ],
        },
      ],
      acesso: [
        { quem: 'diretora', texto: 'Sete pessoas. Seis são de confiança.' },
        { quem: 'tu', texto: 'E a sétima?' },
        { quem: 'diretora', texto: 'A sétima é o motivo de estares aqui.', vai: 'aceito' },
      ],
      recusa: [
        {
          quem: 'diretora',
          texto: 'Compreendo. Mas depois do que vais ouvir, não vais conseguir ignorar.',
          vai: 'aceito',
        },
      ],
      aceito: [
        { quem: 'cardoso', texto: 'Tenho uma pista. O rasto sai de uma embaixada.' },
        { quem: 'diretora', texto: 'Vais lá esta noite. Como queres abordar o assunto?' },
        {
          escolhas: [
            { texto: 'Pela diplomacia.', vai: 'diplomacia' },
            { texto: 'Com pressão.', vai: 'pressao' },
          ],
        },
      ],
      diplomacia: [
        { quem: 'cardoso', texto: 'O embaixador cedeu à conversa. A fuga era um funcionário descontente.' },
        { quem: 'diretora', texto: 'Bom trabalho. Sem escândalo e sem ruído.' },
        { fim: 'Final de exemplo: a diplomacia resolveu a fuga. A história verdadeira ainda está por escrever.' },
      ],
      pressao: [
        { quem: 'cardoso', texto: 'O embaixador ficou furioso. Vamos ter um incidente diplomático.' },
        { quem: 'diretora', texto: 'Era isto que eu queria evitar.' },
        { fim: 'Final de exemplo: a pressão deu num incidente. A história verdadeira ainda está por escrever.' },
      ],
    },
  };
})(window.NLK);
