/* ==========================================================================
   api.js
   Acesso à tabela "personagens" do Supabase por uma API RESTful, usando
   somente o fetch nativo do navegador (sem biblioteca e sem o supabase-js).

   O Supabase expõe cada tabela em:  {SUPABASE_URL}/rest/v1/{tabela}
   e os verbos HTTP fazem o CRUD:
     GET     -> consultar (Read)
     POST    -> inserir   (Create)
     PATCH   -> alterar   (Update)
     DELETE  -> excluir   (Delete)
   Filtros vão na URL, no formato  coluna=operador.valor
   Ex.: ?id=eq.5   |   ?nome=ilike.*jill*   |   ?order=nome.asc
   ========================================================================== */

import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

// tira espaços e a "/" final que costumam sobrar ao colar a URL do painel
const URL_BASE = SUPABASE_URL.trim().replace(/\/+$/, '');
const CHAVE = SUPABASE_KEY.trim();

const URL_TABELA = URL_BASE + '/rest/v1/personagens';


/* ---------- Verifica se o config.js já foi preenchido ---------------------- */

export function configurado() {
  const urlOk = /^https?:\/\//.test(URL_BASE) && !URL_BASE.includes('SEU-PROJETO');
  const chaveOk = CHAVE.length > 20 && !CHAVE.includes('COLE-AQUI');
  return urlOk && chaveOk;
}


/* ---------- Função base: faz a requisição e trata os erros ------------------
   Devolve o JSON da resposta (ou null quando não há corpo).
   Em caso de erro, lança um Error com uma mensagem em português. */

async function requisicao(url, opcoes = {}) {
  if (!configurado()) {
    throw new Error('O arquivo js/config.js ainda não foi preenchido com os dados do Supabase.');
  }

  // cabeçalhos exigidos pelo Supabase
  const cabecalhos = {
    'apikey': CHAVE,
    'Content-Type': 'application/json'
  };
  // chaves antigas (anon) são JWT e também vão em Authorization.
  // As novas chaves "publishable" não são JWT e vão só em apikey.
  if (CHAVE.startsWith('eyJ')) {
    cabecalhos['Authorization'] = 'Bearer ' + CHAVE;
  }

  let resposta;
  try {
    resposta = await fetch(url, { ...opcoes, headers: { ...cabecalhos, ...opcoes.headers } });
  } catch (erro) {
    // fetch só falha por problema de rede (sem internet, URL errada, CORS...)
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.');
  }

  if (!resposta.ok) {
    throw new Error(await traduzirErro(resposta));
  }

  // 204 = sucesso sem corpo (acontece no DELETE/PATCH sem "return=representation")
  if (resposta.status == 204) {
    return null;
  }
  return await resposta.json();
}


/* ---------- Converte o erro do servidor em uma mensagem para o usuário ------ */

async function traduzirErro(resposta) {
  let corpo = {};
  try {
    corpo = await resposta.json();
  } catch (erro) {
    // resposta sem JSON: segue só com o status HTTP
  }

  if (resposta.status == 409 || corpo.code == '23505') {
    return 'Já existe um personagem com esse nome. Escolha outro nome.';
  }
  if (resposta.status == 401 || resposta.status == 403) {
    return 'O servidor recusou o acesso. Confira a chave em js/config.js e as políticas (RLS) da tabela.';
  }
  if (resposta.status == 404) {
    return 'A tabela "personagens" não foi encontrada. Execute o arquivo supabase/tabela.sql no Supabase.';
  }
  if (resposta.status == 400) {
    return 'O servidor não aceitou os dados enviados: ' + (corpo.message || 'verifique os campos.');
  }
  return 'Erro no servidor (código ' + resposta.status + '). Tente novamente em instantes.';
}


/* ---------- Operações do CRUD ------------------------------------------------ */

// READ (lista): aceita busca por nome e filtro por função
export async function listarPersonagens(busca = '', funcao = '') {
  let url = URL_TABELA + '?select=*&order=nome.asc';

  if (busca != '') {
    // ilike = "contém" sem diferenciar maiúsculas; * é o curinga
    // (encodeURIComponent impede que o texto digitado quebre a URL)
    url += '&nome=ilike.*' + encodeURIComponent(busca) + '*';
  }
  if (funcao != '') {
    url += '&funcao=eq.' + encodeURIComponent(funcao);
  }
  return await requisicao(url);
}

// READ (um registro): devolve o personagem ou null se não existir
export async function buscarPersonagem(id) {
  const lista = await requisicao(URL_TABELA + '?select=*&id=eq.' + encodeURIComponent(id));
  if (lista.length == 0) {
    return null;
  }
  return lista[0];
}

// CREATE: "Prefer: return=representation" faz o servidor devolver o registro criado
export async function criarPersonagem(dados) {
  const lista = await requisicao(URL_TABELA, {
    method: 'POST',
    headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify(dados)
  });
  return lista[0];
}

// UPDATE: o filtro ?id=eq.N diz qual registro alterar
export async function atualizarPersonagem(id, dados) {
  const lista = await requisicao(URL_TABELA + '?id=eq.' + encodeURIComponent(id), {
    method: 'PATCH',
    headers: { 'Prefer': 'return=representation' },
    body: JSON.stringify(dados)
  });
  // lista vazia = nenhum registro com esse id (foi excluído por outra pessoa, por exemplo)
  if (lista.length == 0) {
    throw new Error('Esse personagem não existe mais. Volte para a lista e atualize a página.');
  }
  return lista[0];
}

// DELETE
export async function excluirPersonagem(id) {
  await requisicao(URL_TABELA + '?id=eq.' + encodeURIComponent(id), {
    method: 'DELETE'
  });
}
