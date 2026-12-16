#!/usr/bin/env python3 -I
"""Phase 3 parameter sweep — 3^6 combos × 5 builds → CSV."""
import csv
import importlib.util
import itertools
import pathlib
import sys

# ---------------------------------------------------------------------------
# Load simulate-phase3 module (hyphen in filename requires importlib)
# ---------------------------------------------------------------------------

_sim_path = pathlib.Path(__file__).parent / 'simulate-phase3.py'
_spec = importlib.util.spec_from_file_location('simulate_phase3', _sim_path)
sim_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sim_mod)

SimPhase3 = sim_mod.SimPhase3
BUILDS     = sim_mod.BUILDS

# ---------------------------------------------------------------------------
# Sweep config — edit these values to change the sweep
# ---------------------------------------------------------------------------

SWEEP = {
    'hackBase':     [40, 60, 80],
    'scanBonus':    [0.15, 0.25, 0.40],
    'mineBase':     [20000, 30000, 40000],
    'launderBonus': [0.30, 0.50, 0.75],
    'fortify':      [15, 25, 40],
    'megacorpHp':   [800, 1000, 1200],
}

# Map sweep key → module global name in simulate_phase3
_GLOBAL_MAP = {
    'hackBase':     'HACK_BASE',
    'scanBonus':    'SCAN_BONUS',
    'mineBase':     'MINE_BASE',
    'launderBonus': 'LAUNDER_BONUS',
    'fortify':      'FORTIFY',
    'megacorpHp':   'MEGACORP_HP0',
}

VALID_MAX_DAYS = 13   # builds over this → combination marked invalid
CSV_PATH = pathlib.Path(__file__).parent / 'sweep-results.csv'


# ---------------------------------------------------------------------------
# Core sweep
# ---------------------------------------------------------------------------

def _patch(params):
    """Patch simulate_phase3 module globals for the given param dict."""
    for key, val in params.items():
        setattr(sim_mod, _GLOBAL_MAP[key], val)


def _run_one(build_name, build_plan):
    """Run a single build; return (days, machines, vulns, breached)."""
    sim = SimPhase3(build_name, build_plan)
    sim.run()
    breached = sim.megacorp_dmg >= sim.megacorp_hp
    days = sim.day if breached else 999
    return days, len(sim.machines), round(sim.vulns, 2)


def run_sweep(sweep_config, builds):
    """
    Sweep all combinations of sweep_config params.
    Returns list of result dicts (one per build per combo).
    """
    keys   = list(sweep_config.keys())
    values = [sweep_config[k] for k in keys]
    combos = list(itertools.product(*values))
    total  = len(combos)

    results = []
    n_valid = 0

    for i, combo in enumerate(combos):
        if i % 100 == 0:
            print(f"  {i}/{total} combos...", end='\r', flush=True)

        params = dict(zip(keys, combo))
        _patch(params)

        # Run all builds for this combo
        combo_rows = []
        days_list  = []
        for name, plan in builds.items():
            days, machines, vulns = _run_one(name, plan)
            days_list.append(days)
            combo_rows.append({
                **params,
                'build_name': name,
                'days':       days,
                'machines':   machines,
                'vulns':      vulns,
            })

        # Valid = all builds breached within VALID_MAX_DAYS
        valid = all(d <= VALID_MAX_DAYS for d in days_list)
        actual = [d for d in days_list if d < 999]
        spread = (max(actual) - min(actual)) if valid and actual else ''

        if valid:
            n_valid += 1

        for row in combo_rows:
            row['valid']  = 'true' if valid else 'false'
            row['spread'] = spread

        results.extend(combo_rows)

    print(f"  {total}/{total} combos... done")
    return results, n_valid, total


def write_csv(results, path):
    """Write results list to CSV."""
    if not results:
        return
    fieldnames = [
        'hackBase', 'scanBonus', 'mineBase', 'launderBonus', 'fortify',
        'megacorpHp', 'build_name', 'days', 'machines', 'vulns', 'valid', 'spread',
    ]
    with open(path, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(results)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if __name__ == '__main__':
    build_names = list(BUILDS.keys())
    n_builds    = len(build_names)
    n_combos    = 1
    for v in SWEEP.values():
        n_combos *= len(v)
    total_runs = n_combos * n_builds

    print(f"Sweep: {n_combos} combos × {n_builds} builds = {total_runs} runs")

    results, n_valid, total_combos = run_sweep(SWEEP, BUILDS)
    write_csv(results, CSV_PATH)

    # Summary stats
    valid_rows    = [r for r in results if r['valid'] == 'true']
    invalid_rows  = [r for r in results if r['valid'] == 'false']
    fastest       = min(valid_rows, key=lambda r: r['days']) if valid_rows else None
    slowest_valid = max(valid_rows, key=lambda r: r['days']) if valid_rows else None

    print(f"\nSweep complete: {total_combos} combos × {n_builds} builds = {total_runs} runs")
    pct = round(n_valid / total_combos * 100) if total_combos else 0
    print(f"Valid combos (all builds ≤{VALID_MAX_DAYS}d): {n_valid}/{total_combos} ({pct}%)")

    if fastest:
        p = {k: fastest[k] for k in SWEEP}
        print(f"Fastest overall: {fastest['build_name']}, {fastest['days']} days "
              f"({', '.join(f'{k}={v}' for k,v in p.items())})")
    if slowest_valid:
        p = {k: slowest_valid[k] for k in SWEEP}
        print(f"Slowest valid:   {slowest_valid['build_name']}, {slowest_valid['days']} days "
              f"({', '.join(f'{k}={v}' for k,v in p.items())})")

    print(f"Results written to {CSV_PATH}")
    print(f"CSV rows: {len(results)}")
