import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { strFromU8, unzipSync } from 'fflate';
import {
  createWorkbook,
  newBlocks,
  releaseRequest,
  reviewBlocks,
} from '../../../compare/room-release.ts';

test('a late booking blocks the whole batch and keeps the proposed quantity', () => {
  const blocks = newBlocks();
  blocks[0].release = '6';
  assert.deepEqual(releaseRequest(blocks, 2), [
    { block: 'B-14', release: 6 },
    { block: 'B-15', release: 3 },
    { block: 'B-16', release: 0 },
  ]);
  blocks[0].booked += 1;
  blocks.reverse();
  assert.throws(() => releaseRequest(blocks, 2), /B-14.*0 to 5/);
  assert.throws(() => createWorkbook(ExcelJS, blocks, 2), /B-14/);
  assert.equal(blocks[2].release, '6');
  blocks[2].release = '5';
  assert.deepEqual(releaseRequest(blocks, 2)[2], { block: 'B-14', release: 5 });
});

test('release accepts zero but rejects missing, fractional, negative and over-limit values', () => {
  const blocks = newBlocks();
  for (const value of [
    '',
    ' ',
    null,
    undefined,
    true,
    [1],
    -1,
    '-1',
    1.5,
    '2.5',
    '7',
    '=1+2',
  ]) {
    blocks[0].release = value;
    assert.throws(() => releaseRequest(blocks, 2), /B-14/);
    assert.throws(() => createWorkbook(ExcelJS, blocks, 2), /B-14/);
  }
  for (const value of [0, '0']) {
    blocks[0].release = value;
    assert.equal(releaseRequest(blocks, 2)[0].release, 0);
  }
});

test('the exported limits use the named reserve and retain cached zeros', async () => {
  const blocks = newBlocks();
  blocks[0].release = '6';
  assert.deepEqual(
    reviewBlocks(blocks, 3).map((row) => [row.limit, row.valid]),
    [
      [5, false],
      [5, true],
      [0, true],
    ],
  );
  const bytes = await createWorkbook(ExcelJS, blocks, 2).xlsx.writeBuffer();
  const archive = unzipSync(new Uint8Array(bytes));
  assert.match(strFromU8(archive['xl/workbook.xml']), /fullCalcOnLoad="1"/);
  const copy = new ExcelJS.Workbook();
  await copy.xlsx.load(bytes);
  const policy = copy.getWorksheet('Policy').getCell('B2');
  assert.equal(policy.name, 'RoomReserve');
  assert.equal(policy.value, 2);
  const sheet = copy.getWorksheet('Blocks');
  for (const [n, release, limit] of [
    [2, 6, 6],
    [3, 3, 6],
    [4, 0, 0],
  ]) {
    assert.equal(sheet.getCell('B' + n).value, release);
    assert.equal(
      sheet.getCell('E' + n).formula,
      'IFERROR(IF(AND(ISNUMBER(RoomReserve),RoomReserve>=0,RoomReserve=INT(RoomReserve)),' +
        `MAX(0,C${n}-D${n}-RoomReserve),""),"")`,
    );
    assert.equal(sheet.getCell('E' + n).result, limit);
    assert.deepEqual(sheet.getCell('F' + n).value, {
      formula: `IFERROR(IF(AND(ISNUMBER(E${n}),ISNUMBER(B${n}),B${n}>=0,B${n}=INT(B${n}),B${n}<=E${n}),"OK","Review"),"Review")`,
      result: 'OK',
    });
  }
});

test('changing the named reserve in a file writer leaves saved decisions stale', async () => {
  const blocks = newBlocks();
  blocks[0].release = '6';
  const workbook = createWorkbook(ExcelJS, blocks, 2);
  workbook.getWorksheet('Policy').getCell('B2').value = 3;

  const reopened = new ExcelJS.Workbook();
  await reopened.xlsx.load(await workbook.xlsx.writeBuffer());
  assert.equal(reopened.getWorksheet('Policy').getCell('B2').value, 3);
  assert.equal(reopened.getWorksheet('Blocks').getCell('E2').result, 6);
  assert.equal(reopened.getWorksheet('Blocks').getCell('F2').result, 'OK');
  assert.equal(reviewBlocks(blocks, 3)[0].valid, false);
});
