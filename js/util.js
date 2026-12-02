/* ==========================================================================
   util.js
   Funções de apoio usadas pelas páginas do CRUD.
   ========================================================================== */

// Troca os caracteres especiais do HTML por texto seguro.
// Todo dado que vem do banco e entra em um template deve passar por aqui,
// senão alguém poderia gravar um <script> no nome do personagem.
export function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Mostra uma mensagem na página (no lugar do alert).
// tipo: 'sucesso', 'erro' ou 'aviso'
export function mostrarMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = 'mensagem mensagem--' + tipo;
  // erros são anunciados na hora pelos leitores de tela
  if (tipo == 'erro') {
    elemento.setAttribute('role', 'alert');
  } else {
    elemento.setAttribute('role', 'status');
  }
  elemento.hidden = false;
}

export function limparMensagem(elemento) {
  elemento.textContent = '';
  elemento.hidden = true;
}
