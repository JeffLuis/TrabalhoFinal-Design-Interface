/* ==========================================================================
   opcoes.js
   Listas de opções usadas pelo CRUD (formulário e filtro da lista).
   Ficam em um só lugar: para incluir um jogo novo, basta acrescentar aqui.
   ========================================================================== */

export const JOGOS = [
  'Resident Evil',
  'Resident Evil 2',
  'Resident Evil 3: Nemesis',
  'Resident Evil – Code: Veronica',
  'Resident Evil Zero',
  'Resident Evil 4',
  'Resident Evil 5',
  'Resident Evil 6',
  'Resident Evil 7: Biohazard',
  'Resident Evil Village',
  'Outro'
];

export const FUNCOES = ['Protagonista', 'Aliado', 'Vilão', 'Criatura'];

export const STATUS = ['Vivo', 'Morto', 'Desconhecido'];

// limites dos campos (os mesmos valem no banco, em supabase/tabela.sql)
export const LIMITES = {
  nomeMin: 2,
  nomeMax: 60,
  popularidadeMin: 1,
  popularidadeMax: 10,
  descricaoMax: 300
};
