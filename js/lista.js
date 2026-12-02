/* ==========================================================================
   lista.js
   Página personagens.html: consulta (Read) e exclusão (Delete).
   Também tem a busca por nome e o filtro por função.
   ========================================================================== */

import { configurado, listarPersonagens, excluirPersonagem } from './api.js';
import { FUNCOES } from './opcoes.js';
import { escapar, mostrarMensagem, limparMensagem } from './util.js';

// elementos da página
const formularioFiltro = document.querySelector('#filtro');
const campoBusca = document.querySelector('#busca');
const campoFuncao = document.querySelector('#filtro-funcao');
const areaMensagem = document.querySelector('#mensagem');
const areaContador = document.querySelector('#contador');
const areaLista = document.querySelector('#lista');
const dialogo = document.querySelector('#dialogo-exclusao');
const textoDialogo = document.querySelector('#texto-exclusao');
const botaoCancelar = document.querySelector('#botao-cancelar');
const botaoConfirmar = document.querySelector('#botao-confirmar');

let idParaExcluir = null;
let nomeParaExcluir = '';
let excluindo = false;
let temporizador = null;
let numeroConsulta = 0; // identifica a consulta mais recente


/* ---------- Desenha a lista de cards ------------------------------------- */

// mapas para transformar o texto do banco em nome de classe CSS
const CLASSE_STATUS = { 'Vivo': 'vivo', 'Morto': 'morto', 'Desconhecido': 'desconhecido' };

function desenharPontos(popularidade) {
  let pontos = '';
  for (let i = 1; i <= 10; i++) {
    if (i <= popularidade) {
      pontos += '<span class="ponto ponto--ativo"></span>';
    } else {
      pontos += '<span class="ponto"></span>';
    }
  }
  return pontos;
}

function desenharLista(personagens) {
  let html = '';

  for (let p of personagens) {
    let descricao = '';
    if (p.descricao != null && p.descricao != '') {
      descricao = `<p class="personagem__descricao">${escapar(p.descricao)}</p>`;
    }

    html += `
      <article class="personagem">
        <header class="personagem__topo">
          <h2 class="personagem__nome">${escapar(p.nome)}</h2>
          <span class="selo selo--${CLASSE_STATUS[p.status]}">${escapar(p.status)}</span>
        </header>
        <p class="personagem__info">${escapar(p.funcao)} · estreou em <strong>${escapar(p.jogo_estreia)}</strong></p>
        <div class="popularidade" role="img" aria-label="Popularidade ${p.popularidade} de 10">
          ${desenharPontos(p.popularidade)}
        </div>
        ${descricao}
        <footer class="personagem__acoes">
          <a class="btn btn--ghost" href="personagem-form.html?id=${p.id}">Editar</a>
          <button type="button" class="btn btn--perigo" data-excluir="${p.id}" data-nome="${escapar(p.nome)}">Excluir</button>
        </footer>
      </article>`;
  }

  areaLista.innerHTML = html;

  if (personagens.length == 1) {
    areaContador.textContent = '1 personagem encontrado';
  } else {
    areaContador.textContent = personagens.length + ' personagens encontrados';
  }
}


/* ---------- Carrega os dados da API ---------------------------------------- */

async function carregarLista() {
  const consulta = ++numeroConsulta;

  limparMensagem(areaMensagem);
  areaContador.textContent = 'Carregando personagens…';
  areaLista.innerHTML = '';

  let personagens;
  try {
    personagens = await listarPersonagens(campoBusca.value.trim(), campoFuncao.value);
  } catch (erro) {
    if (consulta != numeroConsulta) { return; }
    areaContador.textContent = '';
    mostrarMensagem(areaMensagem, erro.message + ' Clique em Buscar para tentar de novo.', 'erro');
    return;
  }

  // se o usuário já fez outra busca, esta resposta é antiga e deve ser ignorada
  if (consulta != numeroConsulta) { return; }

  if (personagens.length == 0) {
    areaContador.textContent = '';
    if (campoBusca.value.trim() != '' || campoFuncao.value != '') {
      mostrarMensagem(areaMensagem, 'Nenhum personagem encontrado com esses filtros. Tente outra busca.', 'aviso');
    } else {
      mostrarMensagem(areaMensagem, 'A tabela ainda está vazia. Use o botão "Novo personagem" para cadastrar o primeiro.', 'aviso');
    }
    return;
  }

  desenharLista(personagens);
}


/* ---------- Exclusão com confirmação (sem confirm()) ----------------------- */

areaLista.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-excluir]');
  if (botao == null) { return; }

  idParaExcluir = botao.dataset.excluir;
  nomeParaExcluir = botao.dataset.nome;
  textoDialogo.textContent = `"${nomeParaExcluir}" será excluído da tabela. Essa ação não pode ser desfeita.`;
  dialogo.showModal();
});

botaoCancelar.addEventListener('click', () => {
  dialogo.close();
});

// enquanto está excluindo, a tecla Esc não pode fechar a janela
dialogo.addEventListener('cancel', (evento) => {
  if (excluindo) {
    evento.preventDefault();
  }
});

botaoConfirmar.addEventListener('click', async () => {
  excluindo = true;
  botaoConfirmar.disabled = true;
  botaoCancelar.disabled = true;
  botaoConfirmar.textContent = 'Excluindo…';

  let erroExclusao = null;
  try {
    await excluirPersonagem(idParaExcluir);
  } catch (erro) {
    erroExclusao = erro;
  }

  excluindo = false;
  botaoConfirmar.disabled = false;
  botaoCancelar.disabled = false;
  botaoConfirmar.textContent = 'Excluir';
  dialogo.close();

  if (erroExclusao != null) {
    mostrarMensagem(areaMensagem, erroExclusao.message, 'erro');
    return;
  }

  await carregarLista();
  mostrarMensagem(areaMensagem, `"${nomeParaExcluir}" foi excluído.`, 'sucesso');
});


/* ---------- Busca e filtro --------------------------------------------------- */

formularioFiltro.addEventListener('submit', (evento) => {
  evento.preventDefault();
  carregarLista();
});

campoFuncao.addEventListener('change', carregarLista);

// busca enquanto digita, esperando 400 ms de pausa para não sobrecarregar a API
campoBusca.addEventListener('input', () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(carregarLista, 400);
});


/* ---------- Início ------------------------------------------------------------- */

function iniciar() {
  // opções do filtro de função
  let opcoes = '<option value="">Todas</option>';
  for (let funcao of FUNCOES) {
    opcoes += `<option value="${escapar(funcao)}">${escapar(funcao)}</option>`;
  }
  campoFuncao.innerHTML = opcoes;

  if (!configurado()) {
    areaContador.textContent = '';
    mostrarMensagem(areaMensagem, 'Falta configurar o Supabase: preencha o arquivo js/config.js (veja o README).', 'aviso');
    return;
  }

  carregarLista();
}

iniciar();
