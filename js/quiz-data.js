/* ==========================================================================
   quiz-data.js
   Dados da prova, em um objeto literal.

   O objeto "prova" tem uma propriedade "questoes", que é um array de objetos.
   Cada questão é um objeto com 3 propriedades:
     - pergunta:      o texto da pergunta
     - alternativas:  array com os textos das alternativas
     - correta:       posição da alternativa certa (começa em 0)

   Para criar uma nova questão basta acrescentar mais um objeto no array.
   O componente <my-test> mostra e corrige a nova questão automaticamente.

   Este arquivo é um módulo: o my-test.js o importa com
     import prova from './quiz-data.js';
   ========================================================================== */

const prova = {
  questoes: [
    {
      pergunta: 'Qual empresa desenvolveu e lançou o primeiro jogo da série Resident Evil, em 1996?',
      alternativas: ['Konami', 'Capcom', 'Square'],
      correta: 1
    },
    {
      pergunta: 'Em qual cidade fictícia se passa a maior parte da trama de Resident Evil 2?',
      alternativas: ['Arklay City', 'Umbrella Town', 'Raccoon City'],
      correta: 2
    },
    {
      pergunta: 'Qual corporação fictícia é responsável pela criação do T-Virus na série?',
      alternativas: ['Umbrella Corporation', 'Black Mesa', 'Weyland-Yutani'],
      correta: 0
    },
    {
      pergunta: 'Em que ano foi lançado o Resident Evil 4 original?',
      alternativas: ['1999', '2005', '2012'],
      correta: 1
    },
    {
      pergunta: 'Qual é a perspectiva de câmera de Resident Evil 7: Biohazard?',
      alternativas: ['Primeira pessoa', 'Terceira pessoa, sobre o ombro', 'Câmeras fixas'],
      correta: 0
    },
    {
      pergunta: 'Qual personagem é um policial novato em seu primeiro dia em Raccoon City, em Resident Evil 2?',
      alternativas: ['Chris Redfield', 'Albert Wesker', 'Leon S. Kennedy'],
      correta: 2
    }
  ]
};

// "export default": quem importar este arquivo recebe o objeto com o nome que quiser
export default prova;
