// The generated seed must apply cleanly on top of the migrations, be idempotent, and be
// readable by guests through RLS. Run with `npm run test:db`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { before, describe, it } from 'node:test';

import { as, createTestDb, rows, type Db } from './db.mts';

const seed = readFileSync(join(import.meta.dirname, '..', 'seed.sql'), 'utf8');
let db: Db;

before(async () => {
  db = await createTestDb();
  await db.exec(seed);
});

describe('seed.sql', () => {
  it('can be applied twice without errors (safe to re-run)', async () => {
    await db.exec(seed);
  });

  it('gives guests the published content', async () => {
    const counts = await as(db, null, () =>
      rows<{
        activities: number;
        challenges: number;
        ideas: number;
        collections: number;
        items: number;
      }>(
        db,
        `select
           (select count(*)::int from public.activities) as activities,
           (select count(*)::int from public.challenges) as challenges,
           (select count(*)::int from public.idea_posts) as ideas,
           (select count(*)::int from public.collections) as collections,
           (select count(*)::int from public.collection_items) as items`,
      ),
    );
    assert.deepEqual(counts[0], {
      activities: 25,
      challenges: 6,
      ideas: 12,
      collections: 7,
      items: 28,
    });
  });

  it('points every image at the public-media seed folder', async () => {
    const bad = await rows(
      db,
      `select id from public.activities where image_path is null or image_path not like 'seed/%.jpg'`,
    );
    assert.equal(bad.length, 0);
  });
});
