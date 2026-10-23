'use strict';

// Carregamento dos dados, falhas e avisos
(function (NLK) {
  const LIMITE = 40; // avisos mostrados na caixa

  // mensagem enquanto os CSV são lidos
  NLK.iniciarCarregamento = function (principal) {
    const estado = NLK.criar('p', { class: 'estado-dados', role: 'status' }, ['A carregar os dados...']);
    principal.insertBefore(estado, principal.querySelector('.pagina-cabecalho').nextSibling);
    return estado;
  };

  // falha: a mensagem fica no lugar do conteúdo
  NLK.mostrarFalha = function (principal, estado, erro) {
    const conhecida = Boolean(erro && erro.deDados);
    if (!conhecida) console.error(erro);
    estado.className = 'estado-dados aviso';
    estado.textContent = conhecida ? erro.message : 'Não foi possível mostrar os dados desta página.';
    principal.setAttribute('data-estado', 'erro');
  };

  // caixa recolhida com os avisos
  function caixaDeAvisos(avisos) {
    const itens = avisos.slice(0, LIMITE).map((aviso) => NLK.criar('li', {}, [aviso]));
    if (avisos.length > LIMITE) itens.push(NLK.criar('li', {}, ['E mais ' + (avisos.length - LIMITE) + ' avisos.']));
    return NLK.criar('details', { class: 'avisos-dados' }, [
      NLK.criar('summary', {}, ['Avisos sobre os dados (' + avisos.length + ')']),
      NLK.criar('ul', {}, itens),
    ]);
  }

  // mostra o conteúdo e regista os avisos
  NLK.concluirCarregamento = function (principal, estado, avisos, notas) {
    principal.removeAttribute('data-estado');
    estado.remove();
    avisos.forEach((aviso) => console.warn(aviso));
    (notas || []).forEach((nota) => console.info(nota));
    if (avisos.length > 0) principal.appendChild(caixaDeAvisos(avisos));
  };
})(window.NLK);
