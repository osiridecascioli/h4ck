import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOB_TYPES, getJobType, buildJobPool, pickRandomJob, rollReward,
} from '../src/v2/jobs.js';

describe('JOB_TYPES', () => {
  it('contiene 6 tipi di job', () => {
    assert.equal(JOB_TYPES.length, 6);
  });

  it('ogni job ha id, variant, symbols, rewardMin/Max, prefix', () => {
    for (const j of JOB_TYPES) {
      assert.ok(j.id);
      assert.ok(['mail', 'web', 'dns'].includes(j.variant));
      assert.ok(j.symbols >= 1 && j.symbols <= 4);
      assert.ok(j.rewardMin > 0);
      assert.ok(j.rewardMax >= j.rewardMin);
      assert.ok(j.prefix);
    }
  });

  it('reward cresce con i simboli', () => {
    const sorted = [...JOB_TYPES].sort((a, b) => a.symbols - b.symbols);
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i].rewardMin >= sorted[i - 1].rewardMin,
        `${sorted[i].id} rewardMin < ${sorted[i - 1].id}`);
    }
  });
});

describe('rollReward', () => {
  it('restituisce valore nel range', () => {
    const j = getJobType('mail_t1');
    for (let i = 0; i < 50; i++) {
      const r = rollReward(j);
      assert.ok(r >= j.rewardMin && r <= j.rewardMax, `${r} fuori range`);
    }
  });

  it('è multiplo di 5', () => {
    const j = getJobType('web_3');
    for (let i = 0; i < 50; i++) {
      assert.equal(rollReward(j) % 5, 0);
    }
  });

  it('produce varianza (non sempre lo stesso)', () => {
    const j = getJobType('dns_4');
    const vals = new Set();
    for (let i = 0; i < 100; i++) vals.add(rollReward(j));
    assert.ok(vals.size > 1, 'sempre lo stesso reward');
  });
});

describe('buildJobPool', () => {
  it('day 1 → solo mail_t1', () => {
    const pool = buildJobPool(1, {});
    assert.equal(pool.length, 1);
    assert.equal(pool[0].id, 'mail_t1');
  });

  it('day 2 → mail_t1 + mail_t2', () => {
    const pool = buildJobPool(2, {});
    assert.equal(pool.length, 2);
    assert.ok(pool.some((j) => j.id === 'mail_t2'));
  });

  it('con webAccess → aggiunge web_2 e web_3', () => {
    const pool = buildJobPool(2, { webAccess: true });
    assert.equal(pool.length, 4);
    assert.ok(pool.some((j) => j.id === 'web_2'));
    assert.ok(pool.some((j) => j.id === 'web_3'));
  });

  it('con dnsAccess → aggiunge dns_3 e dns_4', () => {
    const pool = buildJobPool(2, { dnsAccess: true });
    assert.equal(pool.length, 4);
    assert.ok(pool.some((j) => j.id === 'dns_3'));
    assert.ok(pool.some((j) => j.id === 'dns_4'));
  });

  it('tutto sbloccato → 6 job', () => {
    const pool = buildJobPool(2, { webAccess: true, dnsAccess: true });
    assert.equal(pool.length, 6);
  });
});

describe('pickRandomJob', () => {
  it('restituisce un job con type e name', () => {
    const pool = buildJobPool(1, {});
    const job = pickRandomJob(pool);
    assert.ok(job.type);
    assert.ok(job.name);
    assert.ok(job.name.startsWith('MAIL_SERVER_'));
  });

  it('nome ha numero 2 cifre (01-99)', () => {
    const pool = buildJobPool(1, {});
    for (let i = 0; i < 20; i++) {
      const job = pickRandomJob(pool);
      const num = job.name.split('_').pop();
      assert.ok(num.length === 2, `expected 2 digits: ${num}`);
      assert.ok(parseInt(num) >= 1 && parseInt(num) <= 99);
    }
  });

  it('con pool variegato, estrae job diversi', () => {
    const pool = buildJobPool(2, { webAccess: true, dnsAccess: true });
    const ids = new Set();
    for (let i = 0; i < 100; i++) {
      ids.add(pickRandomJob(pool).type.id);
    }
    assert.ok(ids.size >= 3, `solo ${ids.size} tipi estratti su 6`);
  });

  it('evita ripetere lo stesso job type', () => {
    const pool = buildJobPool(2, {});
    let changed = false;
    let prevId = 'mail_t1';
    for (let i = 0; i < 50; i++) {
      const job = pickRandomJob(pool, prevId);
      if (job.type.id !== prevId) changed = true;
      prevId = job.type.id;
    }
    assert.ok(changed, 'mai cambiato job type');
  });
});
