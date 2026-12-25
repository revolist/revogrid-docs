import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

test('owners can manage only their own valid tasks', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const owner = '00000000-0000-4000-8000-000000000001';
  const other = '00000000-0000-4000-8000-000000000002';

  // Stand in for Supabase Auth in this disposable database only.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${owner}'), ('${other}');
    create function auth.uid() returns uuid language sql stable as $$
      select current_setting('app.uid')::uuid
    $$;
    grant usage on schema auth to authenticated;
  `);
  await db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const query = async (sql) => (await db.query(sql)).rows;
  await db.exec(`set role authenticated; set app.uid = '${owner}'`);
  const [task] = await query(
    "insert into tasks(title) values ('Launch') returning *",
  );
  assert.equal(task.owner_id, owner);
  assert.equal(task.status, 'todo');
  assert.equal(
    (await query("update tasks set status='done' returning *"))[0].status,
    'done',
  );
  for (const sql of [
    "insert into tasks(title) values (' ')",
    "update tasks set status='unknown'",
    'update tasks set priority=8',
  ])
    await assert.rejects(query(sql), { code: '23514' });
  await assert.rejects(query(`update tasks set owner_id='${other}'`), {
    code: '42501',
  });
  await assert.rejects(query(`insert into tasks(owner_id,title) values ('${other}','forged')`), { code: '42501' });
  await assert.rejects(query(`insert into tasks(id,title) values ('${other}','forged')`), { code: '42501' });
  await assert.rejects(query(`update tasks set id='${other}'`), { code: '42501' });
  await db.exec(`set app.uid = '${other}'`);
  for (const sql of [
    'select * from tasks',
    "update tasks set title='x' returning *",
    'delete from tasks returning *',
  ])
    assert.deepEqual(await query(sql), []);
  await db.exec(`set app.uid = '${owner}'`);
  assert.equal((await query('delete from tasks returning *')).length, 1);
  await db.exec('reset role');
  const seed = readFileSync(
    new URL('./seed.sql', import.meta.url),
    'utf8',
  ).replace('PASTE_TEST_USER_UUID_HERE', owner);
  await db.exec(seed);
  await db.exec(seed);
  await db.exec(`set role authenticated; set app.uid = '${owner}'`);
  assert.equal((await query('select * from tasks')).length, 12);
  assert.equal(
    (
      await query(
        "update tasks set status = 'done' where title = 'Finalize launch messaging' returning status",
      )
    )[0].status,
    'done',
  );
  await db.exec(`set app.uid = '${other}'`);
  assert.deepEqual(await query('select * from tasks'), []);
  await db.exec('reset role; set role anon');
  await assert.rejects(query('select * from tasks'), { code: '42501' });
  await assert.rejects(query("insert into tasks(title) values ('anon')"), { code: '42501' });
  await assert.rejects(query("update tasks set title='anon'"), { code: '42501' });
  await assert.rejects(query('delete from tasks'), { code: '42501' });
});
