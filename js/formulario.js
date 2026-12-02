/* ==========================================================================
   formulario.js
   Página personagem-form.html: cadastro (Create) e edição (Update).

   - Sem parâmetro na URL:      personagem-form.html        -> novo personagem
   - Com ?id=5 na URL:          personagem-form.html?id=5   -> edita o nº 5
   ========================================================================== */

import { configurado, buscarPersonagem, criarPersonagem, atualizarPersonagem } from './api.js';
import { JOGOS, FUNCOES, STATUS, LIMITES } from './opcoes.js';
import { escapar, mostrarMensagem, limparMensagem } from './util.js';

// modo da página
const idParametro = new URLSearchParams(window.location.search).get('id');
const editando = (idParametro !== null);

// elementos da página
const formulario = document.querySelector('#formulario');
const blocoCampos = document.querySelector('#campos');
const areaMensagem = document.querySelector('#mensagem');
const atalhoLista = document.querySelector('#atalho');
const botaoSalvar = document.querySelector('#botao-salvar');
const botaoLimpar = document.querySelector('#botao-limpar');
const campoNome = document.querySelector('#nome');
const campoJogo = document.querySelector('#jogo_estreia');
const campoStatus = document.querySelector('#status');
const campoPopularidade = document.querySelector('#popularidade');
const campoDescricao = document.querySelector('#descricao');
const saidaPopularidade = document.querySelector('#saida-popularidade');
const contadorDescricao = document.querySelector('#contador-descricao');

let personagemCarregado = null; // guarda o registro original no modo edição
let textoBotaoSalvar = 'Salvar personagem';


/* ---------- Monta as opções dos campos ------------------------------------- */

function montarOpcoes() {
  let htmlJogos = '<option value="">Escolha um jogo</option>';
  for (let jogo of JOGOS) {
    htmlJogos += `<option value="${escapar(jogo)}">${escapar(jogo)}</option>`;
  }
  campoJogo.innerHTML = htmlJogos;

  let htmlStatus = '';
  for (let status of STATUS) {
    htmlStatus += `<option value="${escapar(status)}">${escapar(status)}</option>`;
  }
  campoStatus.innerHTML = htmlStatus;
  campoStatus.value = 'Desconhecido';

  let htmlFuncoes = '';
  for (let i = 0; i < FUNCOES.length; i++) {
    htmlFuncoes += `
      <label class="opcao" for="funcao-${i}">
        <input type="radio" id="funcao-${i}" name="funcao" value="${escapar(FUNCOES[i])}" required>
        <span>${escapar(FUNCOES[i])}</span>
      </label>`;
  }
  document.querySelector('#opcoes-funcao').innerHTML = htmlFuncoes;
}


/* ---------- Lê o formulário e valida ------------------------------------------ */

function lerFormulario() {
  const funcaoMarcada = formulario.querySelector('input[name="funcao"]:checked');
  const descricao = campoDescricao.value.trim();

  return {
    nome: campoNome.value.trim().replace(/\s+/g, ' '), // tira espaços sobrando
    jogo_estreia: campoJogo.value,
    funcao: funcaoMarcada ? funcaoMarcada.value : '',
    status: campoStatus.value,
    popularidade: Number(campoPopularidade.value),
    descricao: descricao == '' ? null : descricao
  };
}

// Cada validador devolve o texto do erro, ou '' se o campo está correto.
// A ordem aqui é a ordem dos campos na tela.
const validadores = {
  nome(dados) {
    if (dados.nome.length < LIMITES.nomeMin) {
      return `Digite o nome do personagem (mínimo ${LIMITES.nomeMin} caracteres).`;
    }
    if (dados.nome.length > LIMITES.nomeMax) {
      return `O nome pode ter no máximo ${LIMITES.nomeMax} caracteres.`;
    }
    if (!/\p{L}/u.test(dados.nome)) {
      return 'O nome precisa ter pelo menos uma letra.';
    }
    return '';
  },
  jogo_estreia(dados) {
    if (dados.jogo_estreia == '') {
      return 'Escolha o jogo em que o personagem estreou.';
    }
    return '';
  },
  funcao(dados) {
    if (dados.funcao == '') {
      return 'Escolha a função do personagem na história.';
    }
    return '';
  },
  status(dados) {
    if (dados.status == '') {
      return 'Escolha o status do personagem.';
    }
    return '';
  },
  popularidade(dados) {
    if (!Number.isInteger(dados.popularidade) ||
        dados.popularidade < LIMITES.popularidadeMin ||
        dados.popularidade > LIMITES.popularidadeMax) {
      return `A popularidade deve ser um número de ${LIMITES.popularidadeMin} a ${LIMITES.popularidadeMax}.`;
    }
    return '';
  },
  descricao(dados) {
    if (dados.descricao != null && dados.descricao.length > LIMITES.descricaoMax) {
      return `A descrição pode ter no máximo ${LIMITES.descricaoMax} caracteres.`;
    }
    return '';
  }
};

// mostra (ou apaga) o erro de um campo
function mostrarErro(nomeCampo, texto) {
  const bloco = document.querySelector(`[data-campo="${nomeCampo}"]`);
  const erro = document.querySelector(`#erro-${nomeCampo}`);
  const controle = bloco.querySelector('.controle');

  erro.textContent = texto;
  if (texto == '') {
    bloco.classList.remove('campo--erro');
    if (controle) { controle.removeAttribute('aria-invalid'); }
  } else {
    bloco.classList.add('campo--erro');
    if (controle) { controle.setAttribute('aria-invalid', 'true'); }
  }
}

function validarCampo(nomeCampo) {
  const texto = validadores[nomeCampo](lerFormulario());
  mostrarErro(nomeCampo, texto);
  return texto == '';
}

// valida todos os campos; devolve o nome do primeiro campo com erro ('' se tudo certo)
function validarTudo() {
  let primeiroComErro = '';
  for (let nomeCampo of Object.keys(validadores)) {
    if (!validarCampo(nomeCampo) && primeiroComErro == '') {
      primeiroComErro = nomeCampo;
    }
  }
  return primeiroComErro;
}

function limparErros() {
  for (let nomeCampo of Object.keys(validadores)) {
    mostrarErro(nomeCampo, '');
  }
}


/* ---------- Preenche e limpa o formulário ------------------------------------ */

function atualizarContadores() {
  saidaPopularidade.textContent = campoPopularidade.value;
  contadorDescricao.textContent = `${campoDescricao.value.length}/${LIMITES.descricaoMax}`;
}

function preencherFormulario(p) {
  campoNome.value = p.nome;

  // se o jogo gravado não está na lista (lista antiga), cria a opção para não perdê-lo
  if (!JOGOS.includes(p.jogo_estreia)) {
    campoJogo.insertAdjacentHTML('beforeend',
      `<option value="${escapar(p.jogo_estreia)}">${escapar(p.jogo_estreia)}</option>`);
  }
  campoJogo.value = p.jogo_estreia;

  const radios = formulario.querySelectorAll('input[name="funcao"]');
  for (let radio of radios) {
    radio.checked = (radio.value == p.funcao);
  }

  campoStatus.value = p.status;
  campoPopularidade.value = p.popularidade;
  campoDescricao.value = (p.descricao == null) ? '' : p.descricao;

  atualizarContadores();
  limparErros();
}

function limparFormulario() {
  formulario.reset();
  campoStatus.value = 'Desconhecido';
  atualizarContadores();
  limparErros();
}


/* ---------- Eventos dos campos ------------------------------------------------- */

campoPopularidade.addEventListener('input', atualizarContadores);
campoDescricao.addEventListener('input', atualizarContadores);

// ao sair de um campo, valida só ele (radios são validados quando mudam)
formulario.addEventListener('focusout', (evento) => {
  const nomeCampo = evento.target.name;
  if (validadores[nomeCampo] && evento.target.type != 'radio') {
    validarCampo(nomeCampo);
  }
});

formulario.addEventListener('change', (evento) => {
  const nomeCampo = evento.target.name;
  if (validadores[nomeCampo]) {
    validarCampo(nomeCampo);
  }
});

// enquanto o campo está com erro, revalida a cada tecla para o erro sumir assim que for corrigido
formulario.addEventListener('input', (evento) => {
  const nomeCampo = evento.target.name;
  if (validadores[nomeCampo] && evento.target.closest('.campo--erro')) {
    validarCampo(nomeCampo);
  }
});

botaoLimpar.addEventListener('click', () => {
  limparMensagem(areaMensagem);
  atalhoLista.hidden = true;
  if (editando && personagemCarregado != null) {
    preencherFormulario(personagemCarregado); // desfaz as alterações
  } else {
    limparFormulario();
  }
  campoNome.focus();
});


/* ---------- Salvar ----------------------------------------------------------------- */

// bloqueia os campos enquanto espera o servidor (evita enviar duas vezes)
function bloquear(estado) {
  blocoCampos.disabled = estado;
  if (estado) {
    botaoSalvar.textContent = 'Salvando…';
  } else {
    botaoSalvar.textContent = textoBotaoSalvar;
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagem(areaMensagem);
  atalhoLista.hidden = true;

  const primeiroComErro = validarTudo();
  if (primeiroComErro != '') {
    mostrarMensagem(areaMensagem, 'Corrija os campos destacados antes de salvar.', 'erro');
    document.querySelector(`[data-campo="${primeiroComErro}"]`)
      .querySelector('input, select, textarea').focus();
    return;
  }

  const dados = lerFormulario();
  let salvou = false;

  bloquear(true);
  try {
    if (editando) {
      personagemCarregado = await atualizarPersonagem(idParametro, dados);
      preencherFormulario(personagemCarregado);
      mostrarMensagem(areaMensagem, `As alterações em "${personagemCarregado.nome}" foram salvas.`, 'sucesso');
    } else {
      const criado = await criarPersonagem(dados);
      limparFormulario();
      mostrarMensagem(areaMensagem, `"${criado.nome}" foi cadastrado. Você pode cadastrar outro.`, 'sucesso');
      salvou = true;
    }
    atalhoLista.hidden = false;
  } catch (erro) {
    mostrarMensagem(areaMensagem, erro.message, 'erro');
  }
  bloquear(false);

  if (salvou) {
    campoNome.focus();
  }
});


/* ---------- Início ------------------------------------------------------------------- */

async function carregarParaEdicao() {
  document.querySelector('#titulo-pagina').textContent = 'Editar personagem';
  document.querySelector('#introducao').textContent = 'Altere os campos e clique em Salvar alterações.';
  document.title = 'Editar personagem — Arquivo de Contenção';
  textoBotaoSalvar = 'Salvar alterações';
  botaoSalvar.textContent = textoBotaoSalvar;
  botaoLimpar.textContent = 'Desfazer alterações';

  // o id vem da URL: só aceita número inteiro positivo
  if (!/^[1-9]\d*$/.test(idParametro)) {
    blocoCampos.disabled = true;
    atalhoLista.hidden = false;
    mostrarMensagem(areaMensagem, 'Endereço inválido: o personagem não foi identificado. Volte para a lista e clique em Editar.', 'erro');
    return;
  }

  blocoCampos.disabled = true;
  mostrarMensagem(areaMensagem, 'Carregando os dados do personagem…', 'aviso');

  try {
    personagemCarregado = await buscarPersonagem(idParametro);
  } catch (erro) {
    atalhoLista.hidden = false;
    mostrarMensagem(areaMensagem, erro.message, 'erro');
    return;
  }

  if (personagemCarregado == null) {
    atalhoLista.hidden = false;
    mostrarMensagem(areaMensagem, 'Personagem não encontrado. Ele pode ter sido excluído.', 'erro');
    return;
  }

  preencherFormulario(personagemCarregado);
  limparMensagem(areaMensagem);
  blocoCampos.disabled = false;
  campoNome.focus();
}

function iniciar() {
  montarOpcoes();
  atualizarContadores();

  if (!configurado()) {
    blocoCampos.disabled = true;
    mostrarMensagem(areaMensagem, 'Falta configurar o Supabase: preencha o arquivo js/config.js (veja o README).', 'aviso');
    return;
  }

  if (editando) {
    carregarParaEdicao();
  }
}

iniciar();
