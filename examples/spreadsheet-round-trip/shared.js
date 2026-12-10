export const fields = ['item', 'amount', 'date'];
export const blank = () =>
  Array.from({ length: 100 }, (_, id) => ({
    id,
    item: '',
    amount: '',
    date: '',
  }));
export const host = document.querySelector('#grid');
export function ready(rows, exportFile) {
  window.gridTest = { rows, exportFile };
}
