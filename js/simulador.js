'use strict';

// Simulador de nascimentos e casamentos na Família Real. Escolhe-se o que simular, o membro e o sexo, e
// vê-se o título, o lugar na linha de sucessão e se seria Conselheiro de Estado. As contas estão em
// regras-sucessao.js; aqui só há o formulário e o desenho do resultado.
(function (NLK) {
  const TIPOS = [
    { valor: 'nascimento', texto: 'Nascimento' },
    { valor: 'casamento', texto: 'Casamento' },
  ];
  const SEXOS = [
    { valor: 'f', texto: 'Feminino' },
    { valor: 'm', texto: 'Masculino' },
  ];
  const ROTULO_DO_SEXO = { nascimento: 'Sexo da criança', casamento: 'Sexo do cônjuge' };

  const REGRA_DO_CONJUGE = 'Artigo 7.º (b) e (c): o cônjuge fica depois da Consorte do Rei, pela ordem do parceiro.';
  const REGRAS = {
    'filho-do-rei': 'Artigo 7.º (a): os filhos do Rei vêm primeiro, do mais velho ao mais novo.',
    'descendente-do-herdeiro': 'Artigo 7.º (e): os filhos do Herdeiro ficam logo abaixo dele, do mais velho ao mais novo.',
    'descendente-do-rei':
      'Artigo 7.º (f): os filhos dos outros descendentes do Rei vêm depois dos descendentes do Herdeiro. Ficam logo a seguir ao pai ou à mãe.',
    'consorte-do-herdeiro': REGRA_DO_CONJUGE,
    'parceiro-de-descendente': REGRA_DO_CONJUGE,
    'irmao-do-rei': 'Artigo 7.º (c): é irmão ou irmã do Rei, por isso entra no ramo colateral, a seguir ao que já lá está.',
    'ramo-colateral':
      'Artigo 7.º (c): ramo colateral do Rei, por esta ordem: o irmão ou irmã do Rei, os descendentes, o cônjuge e os parceiros dos descendentes.',
  };
  const REGRAS_RESTANTES = {
    nascimento:
      'Artigo 7.º (d): restantes ramos, do mais velho ao mais novo e com preferência a quem nasceu na família. Cada ramo fica junto: entra a seguir aos irmãos mais velhos. O D. João fica sempre em último.',
    casamento:
      'Artigo 7.º (d): restantes ramos. Quem entra por casamento vem depois de quem nasceu na família, pela ordem do parceiro. O D. João fica sempre em último.',
  };

  function textoDaRegra(resultado) {
    return resultado.regra === 'restantes' ? REGRAS_RESTANTES[resultado.tipo] : REGRAS[resultado.regra];
  }

  function parceiroVivo(pessoa) {
    return pessoa.conjuges.find((conjuge) => conjuge.morte === null) || null;
  }

  // Membros vivos pela ordem da linha: o Rei, a lista e quem está fora dela (a Rainha mãe).
  function membrosVivos(familia) {
    const naLinha = [familia.sucessao.rei].concat(
      familia.sucessao.grupos.reduce((todas, grupo) => todas.concat(grupo.pessoas), [])
    );
    const fora = familia.pessoas.filter((pessoa) => naLinha.indexOf(pessoa) < 0);
    return naLinha.concat(fora).filter((pessoa) => pessoa.morte === null);
  }

  // Quem pode ser escolhido: nos nascimentos, qualquer membro vivo; nos casamentos, só quem está sem
  // parceiro. Os menores aparecem mas não se podem escolher.
  function opcoesDoMembro(familia, tipo, ano) {
    return membrosVivos(familia)
      .filter((pessoa) => tipo === 'nascimento' || parceiroVivo(pessoa) === null)
      .map((pessoa) => {
        const idade = NLK.idadeDe(pessoa, ano);
        const parceiro = parceiroVivo(pessoa);
        let texto = pessoa.nomeCompleto + ', ' + NLK.textoDaIdade(idade);
        if (tipo === 'nascimento' && parceiro) texto += ', com ' + parceiro.nomeCompleto;
        const menor = idade < NLK.MAIORIDADE;
        if (menor) texto += ' (menor de 18 anos)';
        return { id: pessoa.id, texto, menor };
      });
  }

  // Até "maximo" nomes, e "e mais N" para os restantes.
  function nomes(pessoas, maximo) {
    const lista = pessoas.slice(0, maximo).map((pessoa) => pessoa.nomeCompleto);
    const resto = pessoas.length - lista.length;
    return lista.join(', ') + (resto > 0 ? ' e mais ' + resto : '');
  }

  function criarEscolhas(nome, opcoes, inicial) {
    return opcoes.map((opcao) =>
      NLK.criar('label', { class: 'simulador-opcao' }, [
        NLK.criar('input', {
          type: 'radio',
          name: nome,
          value: opcao.valor,
          checked: opcao.valor === inicial ? '' : null,
        }),
        NLK.criar('span', {}, [opcao.texto]),
      ])
    );
  }

  function criarLinha(rotulo, valor) {
    return NLK.criar('div', { class: 'simulacao-linha' }, [
      NLK.criar('dt', {}, [rotulo]),
      NLK.criar('dd', {}, [valor]),
    ]);
  }

  function filiacaoDe(resultado) {
    if (resultado.tipo === 'casamento') return 'Cônjuge de ' + resultado.membro.nomeCompleto;
    const filho = resultado.novo.sexo === 'f' ? 'Filha' : 'Filho';
    const pais = resultado.outro ? resultado.outro.nomeCompleto : 'outro progenitor por definir';
    return filho + ' de ' + resultado.membro.nomeCompleto + ' e de ' + pais;
  }

  // Frases sobre o que muda para os outros: os lugares e os Conselheiros de Estado.
  function efeitosDe(resultado) {
    const frases = [];
    const desceram = resultado.desceram;
    if (desceram.length === 0) frases.push('Ninguém muda de lugar na linha.');
    else if (desceram.length === 1) frases.push(desceram[0].nomeCompleto + ' desce um lugar.');
    else frases.push('Descem um lugar: ' + nomes(desceram, 4) + '.');

    [
      { pessoas: resultado.perdem, um: 'deixa de ser', varios: 'Deixam de ser' },
      { pessoas: resultado.ganham, um: 'passa a ser', varios: 'Passam a ser' },
    ].forEach((mudanca) => {
      if (mudanca.pessoas.length === 1) {
        const pessoa = mudanca.pessoas[0];
        frases.push(pessoa.nomeCompleto + ' ' + mudanca.um + ' ' + NLK.conselheiroDe(pessoa) + '.');
      } else if (mudanca.pessoas.length > 1) {
        frases.push(mudanca.varios + ' Conselheiros de Estado: ' + nomes(mudanca.pessoas, 4) + '.');
      }
    });
    if (resultado.perdem.length === 0 && resultado.ganham.length === 0) {
      frases.push('Os Conselheiros de Estado não mudam.');
    }
    return frases;
  }

  // Estado do bloco "ver a linha completa", para não fechar sempre que se muda uma escolha.
  let linhaAberta = false;

  function criarResultado(resultado) {
    const novo = resultado.novo;
    const parentesco = [resultado.parentesco.texto, resultado.parentesco.grau ? '(' + resultado.parentesco.grau + ')' : null]
      .filter(Boolean)
      .join(' ');

    const linhaCompleta = NLK.criar('div', { class: 'simulacao-linha-completa' });
    NLK.criarSucessao(linhaCompleta, { sucessao: resultado.sucessao }, { destaque: NLK.ID_SIMULADO });
    const detalhes = NLK.criar('details', { class: 'simulacao-detalhes', open: linhaAberta ? '' : null }, [
      NLK.criar('summary', {}, ['Ver a linha de sucessão com a simulação']),
      linhaCompleta,
    ]);
    detalhes.addEventListener('toggle', () => {
      linhaAberta = detalhes.open;
    });

    return NLK.criar('article', { class: 'simulacao' }, [
      NLK.criar('span', { class: 'simulacao-etiqueta' }, ['Simulação']),
      NLK.criar('h3', { class: 'simulacao-nome' }, [novo.nomeCompleto]),
      NLK.criar('p', { class: 'simulacao-filiacao' }, [filiacaoDe(resultado)]),
      NLK.criar('div', { class: 'simulacao-corpo' }, [
        NLK.criar('div', {}, [
          NLK.criar('dl', { class: 'simulacao-linhas' }, [
            criarLinha('Título', novo.titulo),
            criarLinha('Linha de sucessão', resultado.posicao + '.ª posição'),
            criarLinha(NLK.conselheiroDe(novo), resultado.conselho),
          ]),
          NLK.criar('p', { class: 'simulacao-regra' }, [textoDaRegra(resultado)]),
        ]),
        NLK.criar('div', {}, [
          NLK.criar('p', { class: 'simulacao-subtitulo' }, ['Parentesco com o ' + resultado.monarca]),
          NLK.criar('p', { class: 'simulacao-parentesco' }, [parentesco]),
          NLK.criar('p', { class: 'simulacao-subtitulo' }, ['O que muda para os outros']),
          NLK.criar('ul', { class: 'simulacao-efeitos' }, efeitosDe(resultado).map((frase) => NLK.criar('li', {}, [frase]))),
        ]),
      ]),
      detalhes,
    ]);
  }

  // Monta o simulador dentro de "contentor". "dados" são os dados da família, que o simulador copia
  // para cada simulação sem lhes mexer.
  NLK.criarSimulador = (contentor, familia, dados) => {
    const ano = NLK.anoAtual();
    const select = NLK.criar('select', { class: 'simulador-select', id: 'simulador-membro', name: 'membro' });
    const rotuloDoSexo = NLK.criar('span', { class: 'simulador-rotulo', id: 'simulador-rotulo-sexo' });
    const resultado = NLK.criar('div', { class: 'simulador-resultado', 'aria-live': 'polite' });

    const form = NLK.criar('form', { class: 'simulador-controlos' }, [
      NLK.criar('div', { class: 'simulador-campo' }, [
        NLK.criar('span', { class: 'simulador-rotulo', id: 'simulador-rotulo-tipo' }, ['O que quer simular?']),
        NLK.criar(
          'div',
          { class: 'simulador-escolhas', role: 'group', 'aria-labelledby': 'simulador-rotulo-tipo' },
          criarEscolhas('tipo', TIPOS, 'nascimento')
        ),
      ]),
      NLK.criar('div', { class: 'simulador-campo' }, [
        NLK.criar('label', { class: 'simulador-rotulo', for: 'simulador-membro' }, ['Membro da Família Real']),
        select,
      ]),
      NLK.criar('div', { class: 'simulador-campo' }, [
        rotuloDoSexo,
        NLK.criar(
          'div',
          { class: 'simulador-escolhas', role: 'group', 'aria-labelledby': 'simulador-rotulo-sexo' },
          criarEscolhas('sexo', SEXOS, 'f')
        ),
      ]),
    ]);

    function preencherMembros() {
      const tipo = form.elements.tipo.value;
      rotuloDoSexo.textContent = ROTULO_DO_SEXO[tipo];
      select.textContent = '';
      select.appendChild(NLK.criar('option', { value: '', selected: '', disabled: '' }, ['Escolha um membro']));
      opcoesDoMembro(familia, tipo, ano).forEach((opcao) => {
        select.appendChild(
          NLK.criar('option', { value: opcao.id, disabled: opcao.menor ? '' : null }, [opcao.texto])
        );
      });
    }

    function atualizar() {
      resultado.textContent = '';
      if (!select.value) {
        resultado.appendChild(
          NLK.criar('p', { class: 'simulador-vazio' }, [
            'Escolha um membro para ver o título, o lugar na linha de sucessão e se seria Conselheiro de Estado.',
          ])
        );
        return;
      }
      resultado.appendChild(
        criarResultado(
          NLK.simularSucessao(dados, {
            tipo: form.elements.tipo.value,
            membro: select.value,
            sexo: form.elements.sexo.value,
            ano,
          })
        )
      );
    }

    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('change', (e) => {
      if (e.target.name === 'tipo') preencherMembros();
      atualizar();
    });

    preencherMembros();
    atualizar();

    contentor.textContent = '';
    [
      form,
      resultado,
      NLK.criar('p', { class: 'simulador-nota' }, [
        'Simulação feita com a lista de sucessão atual e as regras do artigo 7.º da Constituição. Os Conselheiros de Estado são o Rei, a Rainha e os ' +
          NLK.CONSELHEIROS_DA_LINHA +
          ' primeiros adultos da linha. Se aparecer "Aos 18 anos", seria conselheiro quando os fizesse. Nos casamentos, o cônjuge conta-se como adulto. As idades contam com o ano de ' +
          ano +
          '.',
      ]),
    ].forEach((no) => contentor.appendChild(no));
  };
})(window.NLK);
