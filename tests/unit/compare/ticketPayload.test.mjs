import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bytes,
  pivotTickets,
  tickets,
} from '../../../compare/ticket-payload.mjs';

for (const [count, lengths, minutes] of [
  [2500, [362196, 127196, 104], [8337, 8327, 8324, 24988]],
  [10000, [1448788, 508788, 107], [33335, 33330, 33330, 99995]],
  [25000, [3621969, 1271969, 107], [83335, 83329, 83324, 249988]],
]) {
  test(
    count + ' tickets retain queue minutes at each level of detail',
    async () => {
      for (const [index, shape] of ['full', 'trim', 'summary'].entries()) {
        const data = tickets(count, shape);
        assert.equal(bytes(data), lengths[index]);
        assert.equal(data.length, shape === 'summary' ? 3 : count);
        assert.equal('Note' in data[0], shape === 'full');
        assert.equal('Ticket' in data[0], shape !== 'summary');
        assert.deepEqual(
          await pivotTickets(data),
          ['Access', 'Billing', 'Orders', 'Grand Total'].map((queue, i) => ({
            queue,
            minutes: minutes[i],
          })),
        );
      }
    },
  );
}
