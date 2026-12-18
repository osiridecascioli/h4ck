import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  resetRunLog, logHack, logPurchase, getStats,
} from '../src/v2/data/run-log.js';
import { getReport } from '../src/v2/data/run-log-report.js';
import { createStateV2 } from '../src/v2/state.js';
import { getJobType } from '../src/v2/jobs.js';

/** Minimal job-type stub for mail_t1. */
const MAIL_T1 = getJobType('mail_t1');

beforeEach(() => resetRunLog());

describe('getStats', () => {
  it('run vuota → earned=0, spent=0, hacks=0, crypto=0', () => {
    const state = createStateV2();
    const s = getStats(state);
    assert.equal(s.earned, 0);
    assert.equal(s.spent, 0);
    assert.equal(s.hacks, 0);
    assert.equal(s.crypto, 0);
  });

  it('hack con successo → contato in earned e hacks', () => {
    logHack(1, MAIL_T1, 'MAIL_01', true, 50);
    const state = createStateV2();
    state.money = 50;
    const s = getStats(state);
    assert.equal(s.earned, 50);
    assert.equal(s.hacks, 1);
  });

  it('hack fallito → non contato in earned', () => {
    logHack(1, MAIL_T1, 'MAIL_01', false, 0);
    const state = createStateV2();
    const s = getStats(state);
    assert.equal(s.earned, 0);
    assert.equal(s.hacks, 0);
  });

  it('purchase → contata in spent', () => {
    logPurchase(1, 'cpu_1', 200);
    const state = createStateV2();
    const s = getStats(state);
    assert.equal(s.spent, 200);
  });

  it('crypto = money + spent - earned (passive miner income)', () => {
    logHack(1, MAIL_T1, 'MAIL_01', true, 100);
    logPurchase(1, 'cpu_1', 50);
    const state = createStateV2();
    state.money = 200; // 100 from hack + 100 from miner
    const s = getStats(state);
    // earned=100, spent=50, money=200 → crypto = 200+50-100 = 150
    assert.equal(s.crypto, 150);
  });

  it('crypto mai negativo', () => {
    logHack(1, MAIL_T1, 'MAIL_01', true, 500);
    const state = createStateV2();
    state.money = 400; // less than earned (edge case)
    const s = getStats(state);
    assert.ok(s.crypto >= 0);
  });

  it('hack manual vs botnet separati in hackManual/hackBot', () => {
    logHack(1, MAIL_T1, 'MAIL_01', true, 50);        // manual
    logHack(1, MAIL_T1, 'MAIL_02', true, 60, true);   // botnet
    logHack(1, MAIL_T1, 'MAIL_03', true, 70, true);   // botnet
    const state = createStateV2();
    state.money = 180;
    const s = getStats(state);
    assert.equal(s.hackManual, 1);
    assert.equal(s.hackBot, 2);
    assert.equal(s.hacks, 3);
    assert.equal(s.earned, 180);
  });
});

describe('getReport', () => {
  it('contiene header HACK_RIG', () => {
    const state = createStateV2();
    const report = getReport(state);
    assert.ok(report.includes('HACK_RIG'), 'manca header HACK_RIG');
  });

  it('contiene conteggio hack con ✓ e ✗', () => {
    logHack(1, MAIL_T1, 'MAIL_01', true, 50);
    logHack(1, MAIL_T1, 'MAIL_02', false, 0);
    const state = createStateV2();
    const report = getReport(state);
    assert.ok(report.includes('1✓'), `manca 1✓ in: ${report}`);
    assert.ok(report.includes('1✗'), `manca 1✗ in: ${report}`);
  });

  it('contiene sezione Build con day e costo', () => {
    logPurchase(2, 'cpu_1', 200);
    const state = createStateV2();
    const report = getReport(state);
    assert.ok(report.includes('Build'), `manca Build in: ${report}`);
    assert.ok(report.includes('Day 2'), `manca Day 2 in: ${report}`);
    assert.ok(report.includes('$200'), `manca $200 in: ${report}`);
  });

  it('contiene sezione Hack log con nome job e reward', () => {
    logHack(1, MAIL_T1, 'MAIL_SERVER_42', true, 55);
    const state = createStateV2();
    const report = getReport(state);
    assert.ok(report.includes('Hack log'), `manca Hack log in: ${report}`);
    assert.ok(report.includes('MAIL_SERVER_42'), `manca nome job in: ${report}`);
    assert.ok(report.includes('$55'), `manca reward $55 in: ${report}`);
  });

  it('contiene giorni e wallet dallo state', () => {
    const state = createStateV2();
    state.day = 7;
    state.money = 1234;
    const report = getReport(state);
    assert.ok(report.includes('7'), `manca day 7 in: ${report}`);
    assert.ok(report.includes('1234'), `manca wallet 1234 in: ${report}`);
  });
});
