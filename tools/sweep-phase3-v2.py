#!/usr/bin/env python3 -I
"""Phase 3 brute-force strategy sweep."""
import csv
import itertools
import json
import pathlib
import sys
import time

# --- Config (modificare per run successive) ---
FLEET_TYPES         = ['gpu_cluster', 'proxy_chain', 'brute_node', 'sniffer']
SCAN_START_RANGE    = range(1, 26, 2)   # 13 values
SCAN_DURATION_RANGE = range(2, 16, 2)   # 7 values
NODE01_START_TASKS  = ['MINE', 'SCAN', 'HACK']
SLOT_COSTS          = [0, 30000, 60000, 120000, 200000]
MAX_TICKS           = 35
MAX_VIABLE_TICKS    = 25

# --- Load data ---
_base = pathlib.Path(__file__).parent.parent
_cfg  = json.loads((_base / 'src/config/game-config-v2.json').read_text())
MACHINE_TYPES = _cfg['phase3']['machineTypes']
KNOB_SETS     = json.loads((_base / 'tools/sweep-knobs.json').read_text())

# Pre-resolve mults as tuples: {name: (mine, launder, hack, scan)}
MULTS = {k: tuple(v['mult']) for k, v in MACHINE_TYPES.items()}


def sim_run(fleet_mults, buy_order, node01_task, scan_start, scan_dur, knobs):
    """
    Simulate one phase-3 run. Pure numeric, no I/O.
    Returns: (days, machines_bought, vulns)
    """
    hack_base   = knobs['hackBase']
    scan_bonus  = knobs['scanBonus']
    mine_base   = knobs['mineBase']
    launder_bon = knobs['launderBonus']
    fortify     = knobs['fortify']
    hp          = knobs['megacorpHp']

    MINE = 0; LAUNDER = 1; HACK = 2; SCAN = 3
    PROXY_SIG   = MULTS['proxy_chain']
    SNIFFER_SIG = MULTS['sniffer']
    scan_end    = scan_start + scan_dur

    n01_task = {'MINE': MINE, 'SCAN': SCAN, 'HACK': HACK}[node01_task]
    # machines: [mult, task, is_proxy, is_sniffer]
    machines     = [[MULTS['balanced'], n01_task, False, False]]
    money        = 45000
    dmg          = 0.0
    vulns        = 0.0
    next_buy_idx = 0

    def _task_for(m, is_proxy, is_sniffer, tick):
        if is_proxy:
            return LAUNDER
        if tick < scan_start:
            return MINE
        if is_sniffer:
            return SCAN if tick < scan_end else HACK
        return HACK

    for tick in range(1, MAX_TICKS + 1):
        # 1. Fortify
        hp += fortify

        # 2. Update tasks (existing purchased machines, skip node-01)
        for mach in machines[1:]:
            mach[1] = _task_for(mach[0], mach[2], mach[3], tick)

        # 3. Income/Scan/Hack
        mine_raw = launder_sum = 0.0
        for mach in machines:
            mx, t = mach[0], mach[1]
            if t == MINE:
                mine_raw    += mine_base * mx[0]
            elif t == LAUNDER:
                launder_sum += launder_bon * mx[1]
        money += mine_raw * min(1.0 + launder_sum, 3.0)

        for mach in machines:
            if mach[1] == SCAN:
                vulns += mach[0][3]

        hack_mult = min(1.0 + vulns * scan_bonus, 3.0)
        for mach in machines:
            if mach[1] == HACK:
                dmg += hack_base * mach[0][2] * hack_mult

        # 4. Buy (while affordable, allows multi-buy same tick)
        while next_buy_idx < 4 and money >= SLOT_COSTS[next_buy_idx + 1]:
            m = fleet_mults[buy_order[next_buy_idx]]
            ip = (m == PROXY_SIG)
            is_ = (m == SNIFFER_SIG)
            machines.append([m, _task_for(m, ip, is_, tick + 1), ip, is_])
            money -= SLOT_COSTS[next_buy_idx + 1]
            next_buy_idx += 1

        # 5. Breach check
        if dmg >= hp:
            return (tick, next_buy_idx, round(vulns, 2))

    return (999, next_buy_idx, round(vulns, 2))


def generate_strategies():
    """
    Returns list of (fleet_mults, buy_order, fleet_str, order_str).
    256 fleets × up to 24 permutations each ≈ 3000 unique strategies.
    """
    strategies = []
    for fleet in itertools.product(FLEET_TYPES, repeat=4):
        mults = [MULTS[t] for t in fleet]
        for perm in set(itertools.permutations(range(4))):
            ordered_mults = [mults[i] for i in perm]
            ordered_types = [fleet[i] for i in perm]
            fleet_str = '+'.join(ordered_types)
            order_str = ','.join(str(i) for i in perm)
            strategies.append((ordered_mults, ordered_types, fleet_str, order_str))
    return strategies


HEADER = [
    'knob_id', 'hackBase', 'scanBonus', 'mineBase', 'launderBonus',
    'fortify', 'megacorpHp', 'fleet', 'buy_order', 'node01_task',
    'scan_start', 'scan_duration', 'days', 'machines', 'vulns', 'viable',
]

BATCH_SIZE = 100_000


def run_sweep(knob_sets, csv_path):
    """Loop over all combinations; write CSV in batches of BATCH_SIZE rows."""
    strategies  = generate_strategies()
    scan_starts = list(SCAN_START_RANGE)
    scan_durs   = list(SCAN_DURATION_RANGE)
    total = (len(knob_sets) * len(strategies)
             * len(NODE01_START_TASKS) * len(scan_starts) * len(scan_durs))
    print(f"Total runs: {total:,}")

    fastest = (999, '')
    slowest_viable = (0, '')
    viable_count = 0
    done = 0
    t0 = time.time()
    batch = []

    with open(csv_path, 'w', newline='') as fh:
        writer = csv.writer(fh)
        writer.writerow(HEADER)

        for knobs in knob_sets:
            kid = knobs.get('id', '?')
            for (fleet_mults, _types, fleet_str, order_str) in strategies:
                for n01 in NODE01_START_TASKS:
                    for ss in scan_starts:
                        for sd in scan_durs:
                            days, machines, vulns = sim_run(
                                fleet_mults, list(range(4)), n01, ss, sd, knobs
                            )
                            viable = days <= MAX_VIABLE_TICKS
                            batch.append([
                                kid,
                                knobs['hackBase'], knobs['scanBonus'],
                                knobs['mineBase'], knobs['launderBonus'],
                                knobs['fortify'], knobs['megacorpHp'],
                                fleet_str, order_str, n01,
                                ss, sd, days, machines, vulns,
                                'true' if viable else 'false',
                            ])
                            done += 1
                            if viable:
                                viable_count += 1
                                if days < fastest[0]:
                                    fastest = (days, fleet_str)
                                if days > slowest_viable[0]:
                                    slowest_viable = (days, fleet_str)

                            if len(batch) >= BATCH_SIZE:
                                writer.writerows(batch)
                                batch.clear()
                                elapsed = time.time() - t0
                                eta = elapsed / done * (total - done)
                                pct = done / total * 100
                                print(f"[{done:>8,} / {total:,}] "
                                      f"{pct:.1f}% — {elapsed:.0f}s — ETA {eta:.0f}s")

        if batch:
            writer.writerows(batch)

    elapsed = time.time() - t0
    print(f"\nDone: {done:,} runs in {elapsed:.1f}s")
    print(f"Viable (≤{MAX_VIABLE_TICKS} days): {viable_count:,} "
          f"({viable_count/done*100:.1f}%)")
    print(f"Fastest:        day {fastest[0]} — {fastest[1]}")
    print(f"Slowest viable: day {slowest_viable[0]} — {slowest_viable[1]}")
    print(f"CSV: {csv_path}")


if __name__ == '__main__':
    quick = '--quick' in sys.argv
    ks = KNOB_SETS[:1] if quick else KNOB_SETS
    run_sweep(ks, 'tools/sweep-v2-results.csv')
