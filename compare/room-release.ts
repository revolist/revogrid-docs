import type ExcelJS from 'exceljs';

export const columns = [
  { prop: 'block', name: 'Block', size: 70, readonly: true },
  { prop: 'release', name: 'Release', size: 86 },
  { prop: 'held', name: 'Held', size: 62, readonly: true },
  { prop: 'booked', name: 'Booked', size: 84, readonly: true },
];

export function newBlocks() {
  return [
    { block: 'B-14', release: '4', held: 30, booked: 22 },
    { block: 'B-15', release: '3', held: 20, booked: 12 },
    { block: 'B-16', release: '0', held: 18, booked: 16 },
  ];
}

type Block = {
  block: string;
  held: number;
  booked: number;
  release: unknown;
};

export function reviewBlocks(blocks: Block[], reserve: number) {
  if (!Number.isSafeInteger(reserve) || reserve < 0) {
    throw new Error('Reserve must be a nonnegative whole number.');
  }
  return blocks.map(({ block, held, booked, release: value }) => {
    const limit = Math.max(0, held - booked - reserve);
    const release =
      typeof value === 'string' && /^\d+$/.test(value)
        ? Number(value)
        : typeof value === 'number'
          ? value
          : NaN;
    const valid =
      Number.isSafeInteger(release) && release >= 0 && release <= limit;
    return { block, held, booked, release, limit, valid };
  });
}

export function releaseRequest(blocks: Block[], reserve: number) {
  return reviewBlocks(blocks, reserve).map(
    ({ block, release, valid, limit }) => {
      if (!valid)
        throw new Error(`${block} needs a whole number from 0 to ${limit}`);
      return { block, release };
    },
  );
}

export function createWorkbook(
  Excel: typeof ExcelJS,
  blocks: Block[],
  reserve: number,
) {
  const snapshot = reviewBlocks(blocks, reserve);
  const book = new Excel.Workbook();
  book.calcProperties.fullCalcOnLoad = true;
  const sheet = book.addWorksheet('Blocks');
  const policy = book.addWorksheet('Policy');
  policy.addRows([
    ['Rule', 'Rooms'],
    ['Reserve per block', reserve],
  ]);
  policy.getCell('B2').name = 'RoomReserve';
  sheet.addRow(['Block', 'Release', 'Held', 'Booked', 'Limit', 'Decision']);
  snapshot.forEach(({ block, release, held, booked, limit, valid }, index) => {
    if (!valid) throw new Error(`${block} needs review`);
    const n = index + 2;
    sheet.addRow([
      block,
      release,
      held,
      booked,
      {
        formula:
          'IFERROR(IF(AND(ISNUMBER(RoomReserve),RoomReserve>=0,RoomReserve=INT(RoomReserve)),' +
          `MAX(0,C${n}-D${n}-RoomReserve),""),"")`,
        result: limit,
      },
      {
        formula: `IFERROR(IF(AND(ISNUMBER(E${n}),ISNUMBER(B${n}),B${n}>=0,B${n}=INT(B${n}),B${n}<=E${n}),"OK","Review"),"Review")`,
        result: 'OK',
      },
    ]);
  });
  for (const tab of [sheet, policy]) {
    tab.getRow(1).font = { bold: true };
    tab.columns.forEach((column) => {
      column.width = 15;
    });
  }
  policy.getColumn(1).width = 24;
  return book;
}
