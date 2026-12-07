const SCOLDINGS = [
  'Não é essa. Essa carta é pra você? Se não for... saia daqui kkkk',
  'Eita, curiosidade hein????',
  'Os pinguins tão te julgando.',
  'Tá chutando, né? Dá pra ver daqui kkkk',
  'Vai beber uma água e volta.',
  'Se a carta fosse sua, você já tinha entrado...',
  'Olha, eu admiro a persistência. Mas não.',
  'Vou contar pra dona da carta, hein.',
];

export const getScolding = (attempt: number) =>
  attempt < 3 ? 'Não é essa.' : SCOLDINGS[(attempt - 3) % SCOLDINGS.length];
