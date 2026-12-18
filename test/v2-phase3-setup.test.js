import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStateV2 } from '../src/v2/state.js';
import { enterPhase3 } from '../src/v2/phase3-setup.js';

describe('enterPhase3', () => {
  it('setta phase a phase3 e money a startingMoney', () => {
    const state = createStateV2();
    enterPhase3(state);
    assert.equal(state.phase, 'phase3');
    assert.equal(state.money, 45000);
    assert.equal(state.day, 14);
  });

  it('maxima tutti gli upgrade fase 2', () => {
    const state = createStateV2();
    enterPhase3(state);
    const u = state.upgrades;
    assert.equal(u.cpu, 3);
    assert.equal(u.ram, 3);
    assert.equal(u.decoder, 3);
    assert.equal(u.pipeline, 2);
    assert.equal(u.cryptominer, 3);
    assert.equal(u.botnet, 1);
    assert.equal(u.vpn, 2);
    assert.equal(u.overclock, 2);
    assert.equal(u.webAccess, true);
    assert.equal(u.dnsAccess, true);
    assert.equal(u.rack_server, true);
  });

  it('inizializza fleet con node-01 balanced in MINE', () => {
    const state = createStateV2();
    enterPhase3(state);
    assert.equal(state.phase3.machines.length, 1);
    const m = state.phase3.machines[0];
    assert.equal(m.id, 'node-01');
    assert.equal(m.type, 'balanced');
    assert.equal(m.task, 'MINE');
    assert.equal(m.tier, 0);
  });

  it('inizializza megacorp con hp=3000 e breached=false', () => {
    const state = createStateV2();
    enterPhase3(state);
    const mc = state.phase3.megacorp;
    assert.equal(mc.hp, 3000);
    assert.equal(mc.damage, 0);
    assert.equal(mc.breached, false);
  });

  it('sblocca tutte le icone desktop', () => {
    const state = createStateV2();
    enterPhase3(state);
    for (const [key, val] of Object.entries(state.icons)) {
      assert.equal(val, true, `icons.${key} deve essere true`);
    }
  });

  it('idempotente — chiamata 2 volte non duplica machines', () => {
    const state = createStateV2();
    enterPhase3(state);
    enterPhase3(state);
    assert.equal(state.phase3.machines.length, 1);
  });
});
