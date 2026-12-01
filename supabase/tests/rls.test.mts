// Privacy tests for Row Level Security (LIT-17). Run with `npm run test:db`.
// Two (sometimes three) users act through the real policies on an in-memory Postgres.
import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';

import { as, createTestDb, rejects, rows, type Db } from './db.mts';

const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
const C = '00000000-0000-0000-0000-00000000000c';

let db: Db;

before(async () => {
  db = await createTestDb();
  // Superuser setup: users (the signup trigger makes profiles), editorial content.
  await db.exec(`
    insert into auth.users (id, email) values
      ('${A}', 'a@test.dev'), ('${B}', 'b@test.dev'), ('${C}', 'c@test.dev');
    insert into public.activities (id, title, category, time_bucket, budget, setting, company, status) values
      ('walk', 'Sunset walk', 'outdoors', '1to2h', 'free', 'outdoor', 'any', 'published'),
      ('secret', 'Unreleased idea', 'food', '1to2h', 'low', 'indoor', 'any', 'draft');
    insert into public.places (name, category, verification_status) values
      ('Checked garden', 'gardens', 'verified'), ('Unchecked café', 'cafes', 'unverified');
    insert into public.collections (id, user_id, slug, name, is_private) values
      ('10000000-0000-0000-0000-000000000001', null, 'editorial', 'A Saturday well spent', false);
  `);
});

describe('editorial content', () => {
  it('guests see published activities only', async () => {
    const result = await as(db, null, () =>
      rows(db, `select id from public.activities order by id`),
    );
    assert.deepEqual(
      result.map((r) => r.id),
      ['walk'],
    );
  });

  it('only verified places are ever shown', async () => {
    const result = await as(db, B, () => rows(db, `select name from public.places`));
    assert.deepEqual(
      result.map((r) => r.name),
      ['Checked garden'],
    );
  });

  it('nobody can write activities from the app', async () => {
    assert.ok(
      await as(db, A, () =>
        rejects(
          db,
          `insert into public.activities (id, title, category, time_bucket, budget, setting, company)
                     values ('x', 'x', 'food', '1to2h', 'free', 'indoor', 'any')`,
        ),
      ),
    );
  });

  it('editorial collections are public; personal ones are private', async () => {
    await as(db, B, () =>
      db.query(`insert into public.collections (user_id, name) values ($1, 'B secret list')`, [B]),
    );
    const seenByA = await as(db, A, () =>
      rows(db, `select name from public.collections order by name`),
    );
    assert.deepEqual(
      seenByA.map((r) => r.name),
      ['A Saturday well spent'],
    );
    const seenByGuest = await as(db, null, () => rows(db, `select name from public.collections`));
    assert.deepEqual(
      seenByGuest.map((r) => r.name),
      ['A Saturday well spent'],
    );
  });
});

describe('the journal is never public', () => {
  it('only the owner can read their journal', async () => {
    await as(db, A, () =>
      db.query(`insert into public.journal_entries (user_id, body) values ($1, 'Dear diary')`, [A]),
    );
    assert.equal(
      (await as(db, A, () => rows(db, `select body from public.journal_entries`))).length,
      1,
    );
    assert.equal(
      (await as(db, B, () => rows(db, `select body from public.journal_entries`))).length,
      0,
    );
    assert.equal(
      (await as(db, null, () => rows(db, `select body from public.journal_entries`))).length,
      0,
    );
  });

  it("nobody can write into someone else's journal", async () => {
    assert.ok(
      await as(db, B, () =>
        rejects(db, `insert into public.journal_entries (user_id, body) values ($1, 'sneaky')`, [
          A,
        ]),
      ),
    );
  });
});

describe('owner-only tables', () => {
  it('lists, saves, plans and settings are invisible to others', async () => {
    await as(db, A, async () => {
      await db.query(`insert into public.list_items (user_id, activity_id) values ($1, 'walk')`, [
        A,
      ]);
      await db.query(
        `insert into public.saved_activities (user_id, activity_id) values ($1, 'walk')`,
        [A],
      );
      await db.query(`insert into public.plans (user_id, title) values ($1, 'Slow Saturday')`, [A]);
      await db.query(`update public.user_settings set area = 'Yaba' where user_id = $1`, [A]);
    });
    for (const table of ['list_items', 'saved_activities', 'plans', 'user_settings']) {
      const mine = await as(db, A, () => rows(db, `select * from public.${table}`));
      const theirs = await as(db, B, () =>
        rows(db, `select * from public.${table} where user_id = $1`, [A]),
      );
      assert.ok(mine.length >= 1, `${table}: owner should see their row`);
      assert.equal(theirs.length, 0, `${table}: others must not see it`);
    }
  });

  it("plan stops follow their plan's owner", async () => {
    const [plan] = await as(db, A, () =>
      rows<{ id: string }>(db, `select id from public.plans limit 1`),
    );
    await as(db, A, () =>
      db.query(`insert into public.plan_items (plan_id, activity_id) values ($1, 'walk')`, [
        plan!.id,
      ]),
    );
    assert.equal((await as(db, B, () => rows(db, `select * from public.plan_items`))).length, 0);
    assert.ok(
      await as(db, B, () =>
        rejects(db, `insert into public.plan_items (plan_id, activity_id) values ($1, 'walk')`, [
          plan!.id,
        ]),
      ),
    );
  });
});

describe('memories: private by default, sharing is reversible', () => {
  let memoryId: string;

  it('a new memory is private and only its owner sees it', async () => {
    const [m] = await as(db, A, () =>
      rows<{ id: string; visibility: string }>(
        db,
        `insert into public.memories (user_id, title) values ($1, 'Picnic') returning id, visibility`,
        [A],
      ),
    );
    memoryId = m!.id;
    assert.equal(m!.visibility, 'private');
    assert.equal((await as(db, B, () => rows(db, `select id from public.memories`))).length, 0);
    assert.equal((await as(db, null, () => rows(db, `select id from public.memories`))).length, 0);
  });

  it('nobody can create or edit memories as someone else', async () => {
    assert.ok(
      await as(db, B, () =>
        rejects(db, `insert into public.memories (user_id, title) values ($1, 'fake')`, [A]),
      ),
    );
    const updated = await as(db, B, () =>
      rows(db, `update public.memories set title = 'hacked' where id = $1 returning id`, [
        memoryId,
      ]),
    );
    assert.equal(updated.length, 0);
  });

  it('sharing to Explore makes it visible to everyone', async () => {
    await as(db, A, () =>
      db.query(`update public.memories set visibility = 'public' where id = $1`, [memoryId]),
    );
    assert.equal((await as(db, B, () => rows(db, `select id from public.memories`))).length, 1);
    assert.equal((await as(db, null, () => rows(db, `select id from public.memories`))).length, 1);
  });

  it('people can like and comment on what they can see', async () => {
    await as(db, B, async () => {
      await db.query(`insert into public.likes (user_id, memory_id) values ($1, $2)`, [
        B,
        memoryId,
      ]);
      await db.query(
        `insert into public.comments (user_id, memory_id, body) values ($1, $2, 'Lovely!')`,
        [B, memoryId],
      );
    });
    assert.equal((await as(db, A, () => rows(db, `select * from public.likes`))).length, 1);
    assert.equal((await as(db, A, () => rows(db, `select * from public.comments`))).length, 1);
  });

  it('un-sharing removes it from Explore straight away (with its likes and comments)', async () => {
    await as(db, A, () =>
      db.query(`update public.memories set visibility = 'private' where id = $1`, [memoryId]),
    );
    assert.equal((await as(db, B, () => rows(db, `select id from public.memories`))).length, 0);
    assert.equal((await as(db, C, () => rows(db, `select * from public.likes`))).length, 0);
    assert.equal((await as(db, C, () => rows(db, `select * from public.comments`))).length, 0);
  });

  it("you can't like or comment on a private memory", async () => {
    assert.ok(
      await as(db, C, () =>
        rejects(db, `insert into public.likes (user_id, memory_id) values ($1, $2)`, [C, memoryId]),
      ),
    );
    assert.ok(
      await as(db, C, () =>
        rejects(
          db,
          `insert into public.comments (user_id, memory_id, body) values ($1, $2, 'hi')`,
          [C, memoryId],
        ),
      ),
    );
  });
});

describe('memory photos in Storage', () => {
  it('follow the memory: private = owner only, public = everyone not blocked', async () => {
    const [m] = await as(db, A, () =>
      rows<{ id: string }>(
        db,
        `insert into public.memories (user_id, title) values ($1, 'Beach') returning id`,
        [A],
      ),
    );
    const path = `${A}/${m!.id}/1.jpg`;
    await as(db, A, async () => {
      await db.query(`insert into storage.objects (bucket_id, name) values ('memory-photos', $1)`, [
        path,
      ]);
      await db.query(`insert into public.memory_photos (memory_id, storage_path) values ($1, $2)`, [
        m!.id,
        path,
      ]);
    });
    const seen = (user: string | null) =>
      as(db, user, () =>
        rows(db, `select name from storage.objects where bucket_id = 'memory-photos'`),
      );

    assert.equal((await seen(A)).length, 1);
    assert.equal((await seen(B)).length, 0);
    await as(db, A, () =>
      db.query(`update public.memories set visibility = 'public' where id = $1`, [m!.id]),
    );
    assert.equal((await seen(B)).length, 1);
    assert.equal((await seen(null)).length, 1);
  });

  it("nobody can upload into someone else's folder", async () => {
    assert.ok(
      await as(db, B, () =>
        rejects(db, `insert into storage.objects (bucket_id, name) values ('memory-photos', $1)`, [
          `${A}/x/evil.jpg`,
        ]),
      ),
    );
  });
});

describe('blocking', () => {
  it("hides each person's public memories, profile and comments from the other", async () => {
    await as(db, B, () =>
      db.query(`insert into public.follows (follower_id, following_id) values ($1, $2)`, [B, A]),
    );
    assert.ok(
      (await as(db, B, () => rows(db, `select * from public.memories where user_id = $1`, [A])))
        .length > 0,
    );

    await as(db, A, () =>
      db.query(`insert into public.blocks (blocker_id, blocked_id) values ($1, $2)`, [A, B]),
    );

    assert.equal(
      (await as(db, B, () => rows(db, `select * from public.memories where user_id = $1`, [A])))
        .length,
      0,
    );
    assert.equal(
      (await as(db, B, () => rows(db, `select * from public.profiles where id = $1`, [A]))).length,
      0,
    );
    assert.equal(
      (await as(db, A, () => rows(db, `select * from public.profiles where id = $1`, [B]))).length,
      0,
    );
    assert.equal(
      (
        await as(db, B, () =>
          rows(db, `select * from storage.objects where bucket_id = 'memory-photos'`),
        )
      ).length,
      0,
    );
    // C (not involved) still sees A's public memory.
    assert.ok(
      (await as(db, C, () => rows(db, `select * from public.memories where user_id = $1`, [A])))
        .length > 0,
    );
  });

  it('also removes follows both ways and stops new ones', async () => {
    assert.equal(
      (await rows(db, `select * from public.follows where follower_id = $1`, [B])).length,
      0,
    );
    assert.ok(
      await as(db, B, () =>
        rejects(db, `insert into public.follows (follower_id, following_id) values ($1, $2)`, [
          B,
          A,
        ]),
      ),
    );
  });

  it('block lists stay private', async () => {
    assert.equal((await as(db, B, () => rows(db, `select * from public.blocks`))).length, 0);
  });
});

describe('reports', () => {
  it('anyone signed in can report; reports stay private to the reporter', async () => {
    await as(db, C, () =>
      db.query(
        `insert into public.reports (reporter_id, profile_id, reason) values ($1, $2, 'spam')`,
        [C, A],
      ),
    );
    assert.equal((await as(db, C, () => rows(db, `select * from public.reports`))).length, 1);
    assert.equal((await as(db, A, () => rows(db, `select * from public.reports`))).length, 0);
    assert.ok(
      await as(db, C, () =>
        rejects(
          db,
          `insert into public.reports (reporter_id, profile_id, reason) values ($1, $2, 'x')`,
          [A, B],
        ),
      ),
    );
  });

  it('a report must point at something', async () => {
    assert.ok(
      await as(db, C, () =>
        rejects(db, `insert into public.reports (reporter_id, reason) values ($1, 'x')`, [C]),
      ),
    );
  });
});

describe('profiles', () => {
  it('handles are stored lower-case and must be unique', async () => {
    await as(db, A, () =>
      db.query(`update public.profiles set handle = 'Ada.Lagos' where id = $1`, [A]),
    );
    const [p] = await rows<{ handle: string }>(
      db,
      `select handle from public.profiles where id = $1`,
      [A],
    );
    assert.equal(p!.handle, 'ada.lagos');
    assert.ok(
      await as(db, C, () =>
        rejects(db, `update public.profiles set handle = 'ADA.lagos' where id = $1`, [C]),
      ),
    );
  });

  it("you can't edit someone else's profile", async () => {
    const updated = await as(db, C, () =>
      rows(db, `update public.profiles set bio = 'hacked' where id = $1 returning id`, [A]),
    );
    assert.equal(updated.length, 0);
  });
});

describe('people on plans and things done', () => {
  let planId: string;

  it('the owner can invite people; an invited account can see the plan but not change it', async () => {
    const [p] = await as(db, B, () =>
      rows<{ id: string }>(
        db,
        `insert into public.plans (user_id, title) values ($1, 'Beach day') returning id`,
        [B],
      ),
    );
    planId = p!.id;
    await as(db, B, async () => {
      await db.query(`insert into public.plan_items (plan_id, activity_id) values ($1, 'walk')`, [
        planId,
      ]);
      await db.query(
        `insert into public.plan_people (plan_id, profile_id, name) values ($1, $2, '@c')`,
        [planId, C],
      );
      await db.query(`insert into public.plan_people (plan_id, name) values ($1, 'Tolu')`, [
        planId,
      ]);
    });

    assert.equal(
      (await as(db, C, () => rows(db, `select id from public.plans where id = $1`, [planId])))
        .length,
      1,
    );
    assert.equal(
      (
        await as(db, C, () =>
          rows(db, `select id from public.plan_items where plan_id = $1`, [planId]),
        )
      ).length,
      1,
    );
    assert.equal(
      (
        await as(db, C, () =>
          rows(db, `select name from public.plan_people where plan_id = $1`, [planId]),
        )
      ).length,
      2,
    );
    const changed = await as(db, C, () =>
      rows(db, `update public.plans set title = 'hijacked' where id = $1 returning id`, [planId]),
    );
    assert.equal(changed.length, 0);
    assert.ok(
      await as(db, C, () =>
        rejects(db, `insert into public.plan_people (plan_id, name) values ($1, 'gatecrasher')`, [
          planId,
        ]),
      ),
    );
  });

  it('people who were not invited cannot see the plan', async () => {
    assert.equal(
      (await as(db, A, () => rows(db, `select id from public.plans where id = $1`, [planId])))
        .length,
      0,
    );
    assert.equal((await as(db, A, () => rows(db, `select id from public.plan_people`))).length, 0);
  });

  it('things done are private to their owner', async () => {
    await as(db, B, () =>
      db.query(
        `insert into public.done_items (user_id, plan_id, title, people) values ($1, $2, 'Beach day', '{Tolu}')`,
        [B, planId],
      ),
    );
    assert.equal((await as(db, B, () => rows(db, `select * from public.done_items`))).length, 1);
    assert.equal((await as(db, C, () => rows(db, `select * from public.done_items`))).length, 0);
  });

  it('people tagged on a memory follow its privacy', async () => {
    const [m] = await as(db, B, () =>
      rows<{ id: string }>(
        db,
        `insert into public.memories (user_id, title) values ($1, 'Sunset') returning id`,
        [B],
      ),
    );
    await as(db, B, () =>
      db.query(`insert into public.memory_people (memory_id, name) values ($1, 'Tolu')`, [m!.id]),
    );
    assert.equal((await as(db, C, () => rows(db, `select * from public.memory_people`))).length, 0);
    await as(db, B, () =>
      db.query(`update public.memories set visibility = 'public' where id = $1`, [m!.id]),
    );
    assert.equal((await as(db, C, () => rows(db, `select * from public.memory_people`))).length, 1);
  });
});

describe('deleting an account', () => {
  it('removes every row that belonged to it', async () => {
    await db.query(`delete from auth.users where id = $1`, [A]);
    const tables = [
      ['profiles', 'id'],
      ['user_settings', 'user_id'],
      ['list_items', 'user_id'],
      ['saved_activities', 'user_id'],
      ['plans', 'user_id'],
      ['memories', 'user_id'],
      ['journal_entries', 'user_id'],
      ['blocks', 'blocker_id'],
      ['follows', 'following_id'],
    ] as const;
    for (const [table, column] of tables) {
      const left = await rows(db, `select 1 from public.${table} where ${column} = $1`, [A]);
      assert.equal(left.length, 0, `${table} still has rows for the deleted user`);
    }
    // Nothing left that pointed at the deleted user's memories or plans.
    assert.equal(
      (await rows(db, `select 1 from public.memory_photos where storage_path like $1`, [`${A}/%`]))
        .length,
      0,
    );
    assert.equal(
      (
        await rows(
          db,
          `select 1 from public.plan_items pi where not exists (select 1 from public.plans p where p.id = pi.plan_id)`,
        )
      ).length,
      0,
    );
  });

  it('keeps reports about a deleted account for moderators (without the link)', async () => {
    const [r] = await rows<{ profile_id: string | null }>(
      db,
      `select profile_id from public.reports`,
    );
    assert.equal(r!.profile_id, null);
  });
});
