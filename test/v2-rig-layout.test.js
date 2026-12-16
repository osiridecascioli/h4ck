import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeLayout, TOOLBAR_IDS } from '../src/v2/data/rig-layout.js';

const PAD = 12;
const CW = 124;
const RH = 66;

describe('computeLayout', () => {
  it('input vuoto → layout vuoto', () => {
    assert.deepEqual(computeLayout([]), {});
  });

  it('nodo singolo → posizionato a PAD,PAD', () => {
    const layout = computeLayout(['cpu_1']);
    assert.deepEqual(layout.cpu_1, { x: PAD, y: PAD });
  });

  it('due nodi stessa colonna → stessa X, Y crescente', () => {
    const layout = computeLayout(['cpu_1', 'cpu_2']);
    assert.equal(layout.cpu_1.x, layout.cpu_2.x);
    assert.equal(layout.cpu_1.y, PAD);
    assert.equal(layout.cpu_2.y, PAD + RH);
  });

  it('due nodi colonne diverse → X diversa, stessa Y', () => {
    const layout = computeLayout(['cpu_1', 'ram_1']);
    assert.notEqual(layout.cpu_1.x, layout.ram_1.x);
    assert.equal(layout.cpu_1.y, layout.ram_1.y);
  });

  it('colonne vuote compattate: cpu + decoder senza ram → decoder a colonna 1', () => {
    const layout = computeLayout(['cpu_1', 'decoder_1']);
    // cpu_1 → usedCol index 0, decoder_1 → usedCol index 1 (compact)
    assert.equal(layout.cpu_1.x, PAD + 0 * CW);
    assert.equal(layout.decoder_1.x, PAD + 1 * CW);
  });

  it('miner e botnet condividono colonna 3 → stessa X, Y crescente', () => {
    const layout = computeLayout(['miner_1', 'botnet']);
    assert.equal(layout.miner_1.x, layout.botnet.x);
    assert.ok(layout.botnet.y > layout.miner_1.y);
  });

  it('layout completo con 1 nodo per colonna → 8 X distinte', () => {
    const onePerCol = ['cpu_1', 'ram_1', 'decoder_1', 'miner_1', 'pipeline_1', 'vpn_1', 'oc_1', 'rack_server'];
    const layout = computeLayout(onePerCol);
    const xs = onePerCol.map((id) => layout[id].x);
    assert.equal(new Set(xs).size, 8);
  });

  it('TOOLBAR_IDS contiene web e dns', () => {
    assert.ok(TOOLBAR_IDS.includes('web'));
    assert.ok(TOOLBAR_IDS.includes('dns'));
  });
});
