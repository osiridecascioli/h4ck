#!/usr/bin/env python3 -I
"""HACK_RIG Phase 3 simulator — megacorp breach."""
import json
import pathlib
import sys

_cfg = json.loads((pathlib.Path(__file__).parent.parent / 'src/config/game-config-v2.json').read_text())
P3 = _cfg['phase3']

MACHINE_TYPES = P3['machineTypes']
SLOT_COSTS    = P3['slotCosts']       # index = slot number (0=free first slot)
MAX_MACHINES  = P3['maxMachines']
MINE_BASE     = P3['mineBase']
HACK_BASE     = P3['hackBase']
SCAN_RATE     = P3['scanRate']
SCAN_BONUS    = P3['scanBonus']
SCAN_CAP      = P3['scanCap']
MEGACORP_HP0  = P3['megacorp']['hp']
FORTIFY       = P3['megacorp']['fortify']

# v2 mechanics: scan required for hack, launder prevents repair
BASE_REPAIR   = P3.get('baseRepair', 0.30)     # 30% of dmg repaired/tick without launder
LAUNDER_REDUCTION = P3.get('launderReduction', 0.20)  # per machine on LAUNDER (× type mult)
START_MONEY   = P3['startingMoney']


def _mult(machine_type):
    """Return mult array [mine, launder, hack, scan] for a machine type."""
    return MACHINE_TYPES[machine_type]['mult']


def _slot_cost(n_owned):
    """Cost to buy the next slot (n_owned = current machine count)."""
    if n_owned >= MAX_MACHINES:
        return None
    return SLOT_COSTS[n_owned] if n_owned < len(SLOT_COSTS) else None


class SimPhase3:
    def __init__(self, name, build_plan):
        self.name = name
        self.build_plan = list(build_plan) if build_plan != 'auto' else 'auto'
        self.money        = START_MONEY
        self.machines     = [{'type': 'balanced', 'task': 'MINE'}]
        self.vulns        = 0.0
        self.megacorp_hp  = MEGACORP_HP0
        self.megacorp_dmg = 0.0
        self.day          = 0
        self.log          = []
        self.total_mined  = 0.0
        self.total_earned = 0.0
        self._plan_idx    = 0  # next action to try in build_plan

    # ------------------------------------------------------------------
    # Core sim
    # ------------------------------------------------------------------

    def sim_day(self):
        self.day += 1

        # 1. Fortify
        self.megacorp_hp += FORTIFY

        # 2. Mine
        mine_raw = sum(
            MINE_BASE * _mult(m['type'])[0]
            for m in self.machines if m['task'] == 'MINE'
        )
        income = mine_raw
        self.money += income
        self.total_mined  += mine_raw
        self.total_earned += income

        # 3. Scan
        scan_gain = sum(
            SCAN_RATE * _mult(m['type'])[3]
            for m in self.machines if m['task'] == 'SCAN'
        )
        self.vulns += scan_gain

        # 4. Hack — effectiveness scales with vulns (0% at 0 vulns → 100% at cap)
        hack_eff = min(self.vulns * SCAN_BONUS, 1.0)
        dmg = sum(
            HACK_BASE * _mult(m['type'])[2] * hack_eff
            for m in self.machines if m['task'] == 'HACK'
        )
        self.megacorp_dmg += dmg

        # 5. Launder — reduces MEGACORP repair rate
        launder_power = sum(
            LAUNDER_REDUCTION * _mult(m['type'])[1]
            for m in self.machines if m['task'] == 'LAUNDER'
        )
        repair_rate = BASE_REPAIR * max(0.0, 1.0 - launder_power)
        repair = self.megacorp_dmg * repair_rate
        self.megacorp_dmg = max(0.0, self.megacorp_dmg - repair)

        # 7. Buy / Assign actions
        actions_done = self._execute_actions()

        # 8. Log
        self.log.append({
            'day':     self.day,
            'income':  round(income),
            'hack_dmg': round(dmg),
            'machines': len(self.machines),
            'vulns':   round(self.vulns, 2),
            'hp':      round(self.megacorp_hp),
            'dmg':     round(self.megacorp_dmg),
            'actions': actions_done,
        })

    def _execute_actions(self):
        done = []
        if self.build_plan == 'auto':
            done += self._auto_actions()
            return done

        # Try pending plan actions in order; skip unaffordable, stop on first skip
        while self._plan_idx < len(self.build_plan):
            action = self.build_plan[self._plan_idx]
            result = self._try_action(action)
            if result is None:
                break  # can't do it yet — try again next day
            done.append(result)
            self._plan_idx += 1
        return done

    def _try_action(self, action):
        """Attempt one action. Returns description string on success, None if not ready."""
        kind = action[0]
        if kind == 'buy':
            mtype = action[1]
            cost = _slot_cost(len(self.machines))
            if cost is None or self.money < cost:
                return None
            self.money -= cost
            self.machines.append({'type': mtype, 'task': 'MINE'})
            return f"buy {mtype}(${cost:,})"
        if kind == 'assign':
            idx, task = action[1], action[2]
            if idx >= len(self.machines):
                return None
            self.machines[idx]['task'] = task
            return f"assign[{idx}]→{task}"
        return None

    def _auto_actions(self):
        """Greedy: alternate gpu_cluster/brute_node; first 2 on MINE, rest on HACK."""
        done = []
        cost = _slot_cost(len(self.machines))
        if cost is not None and self.money >= cost:
            mtype = 'gpu_cluster' if len(self.machines) % 2 == 0 else 'brute_node'
            self.money -= cost
            self.machines.append({'type': mtype, 'task': 'MINE'})
            done.append(f"buy {mtype}(${cost:,})")
            # Reassign: once we have >2 machines, put extras on HACK
            for i, m in enumerate(self.machines):
                if i >= 2 and m['task'] == 'MINE':
                    m['task'] = 'HACK'
                    done.append(f"assign[{i}]→HACK")
        return done

    # ------------------------------------------------------------------
    # Run + report
    # ------------------------------------------------------------------

    def run(self):
        while self.megacorp_dmg < self.megacorp_hp and self.day < 40:
            self.sim_day()
        return self

    def report(self):
        width = 78
        print(f"\n=== Build: {self.name} ===")
        print(f"{'Day':>3} {'Mch':>3} {'Mine$':>8} {'Hack':>6} {'Corp HP':>8} {'Corp Dmg':>9} {'Vulns':>6}  Actions")
        print('-' * width)
        for d in self.log:
            acts = ', '.join(d['actions']) if d['actions'] else ''
            print(
                f"{d['day']:>3} {d['machines']:>3} ${d['income']:>7,}"
                f" {d['hack_dmg']:>6} {d['hp']:>8,} {d['dmg']:>9,}"
                f" {d['vulns']:>6}  {acts}"
            )
        print('-' * width)
        breached = self.megacorp_dmg >= self.megacorp_hp
        status = f"BREACH on Day {self.day}" if breached else f"NO BREACH after {self.day} days"
        print(
            f"{status} | Earned: ${round(self.total_earned):,}"
            f" | Machines: {len(self.machines)} | Vulns: {self.vulns:.1f}"
        )


# ------------------------------------------------------------------
# Build definitions
# ------------------------------------------------------------------

BUILDS = {
    "Balanced 5-node": [
        ('buy', 'gpu_cluster'),
        ('buy', 'proxy_chain'),
        ('assign', 0, 'SCAN'),
        ('buy', 'sniffer'),
        ('buy', 'brute_node'),
        ('assign', 0, 'HACK'),
        ('assign', 3, 'HACK'),
    ],
    "Rush Attack (3 nodes)": [
        ('buy', 'brute_node'),
        ('assign', 1, 'HACK'),
        ('buy', 'sniffer'),
        ('assign', 2, 'SCAN'),
        ('assign', 2, 'HACK'),
    ],
    "Mine Heavy": [
        ('buy', 'gpu_cluster'),
        ('buy', 'proxy_chain'),
        ('buy', 'gpu_cluster'),
        ('buy', 'brute_node'),
        ('assign', 0, 'SCAN'),
        ('assign', 0, 'HACK'),
        ('assign', 1, 'HACK'),
        ('assign', 3, 'HACK'),
    ],
    "Scan First": [
        ('buy', 'sniffer'),
        ('assign', 1, 'SCAN'),
        ('buy', 'sniffer'),
        ('assign', 2, 'SCAN'),
        ('buy', 'brute_node'),
        ('assign', 3, 'HACK'),
        ('assign', 1, 'HACK'),
        ('assign', 2, 'HACK'),
    ],
    "Greedy": "auto",
}


def print_comparison(sims):
    width = 76
    print(f"\n{'=' * width}")
    print("BUILD COMPARISON")
    print(f"{'=' * width}")
    print(f"{'Build':<26} {'Days':>5} {'Mch':>4} {'Vulns':>6} {'Corp HP':>8} {'Mine$':>8}  Status")
    print('-' * width)
    for s in sims:
        breached = s.megacorp_dmg >= s.megacorp_hp
        status = f"BREACH d{s.day}" if breached else f"NO BREACH"
        print(
            f"{s.name:<26} {s.day:>5} {len(s.machines):>4}"
            f" {s.vulns:>6.1f} {round(s.megacorp_hp):>8,}"
            f" ${round(s.total_earned):>7,}  {status}"
        )


if __name__ == '__main__':
    names = sys.argv[1:] if len(sys.argv) > 1 else list(BUILDS.keys())
    results = []
    for name in names:
        if name not in BUILDS:
            print(f"Unknown build: {name}")
            continue
        sim = SimPhase3(name, BUILDS[name])
        sim.run()
        sim.report()
        results.append(sim)
        print()
    if len(results) > 1:
        print_comparison(results)
