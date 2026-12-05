#!/usr/bin/env python3 -I
"""
HACK_RIG build simulator.
Simulates different upgrade strategies over a full run.
"""

# --- Constants from design doc ---

TIERS = {
    1: {"reward_min": 200, "reward_max": 500, "action_cost": 1, "symbols": 4, "options": 3},
    2: {"reward_min": 1500, "reward_max": 3000, "action_cost": 2, "symbols": 5, "options": 4},
    3: {"reward_min": 5000, "reward_max": 10000, "action_cost": 3, "symbols": 5, "options": 4},
}

TIER_UNLOCK_DAY = {1: 1, 2: 5, 3: 8}

COMBO_MULTIPLIERS = [1.0, 1.5, 2.0, 2.5, 3.0]  # hack 1,2,3,4,5+

UPGRADES = {
    "cpu_v2":      {"cat": "CPU",      "cost": 1500},
    "cpu_v3":      {"cat": "CPU",      "cost": 4000},
    "cpu_v4":      {"cat": "CPU",      "cost": 8000},
    "ram_v2":      {"cat": "RAM",      "cost": 2000,  "actions": 1},
    "ram_v3":      {"cat": "RAM",      "cost": 5000,  "actions": 1},
    "ram_v4":      {"cat": "RAM",      "cost": 12000, "actions": 2},
    "script_v1":   {"cat": "Scripts",  "cost": 2500,  "auto_hack": 1, "auto_pct": 0.5},
    "script_v2":   {"cat": "Scripts",  "cost": 6000,  "auto_hack": 0, "auto_pct": 1.0},
    "script_v3":   {"cat": "Scripts",  "cost": 14000, "auto_hack": 1, "auto_pct": 0},
    "vpn_v1":      {"cat": "VPN",      "cost": 3000,  "det_max": 2},
    "vpn_v2":      {"cat": "VPN",      "cost": 8000,  "det_max": 3},
    "vpn_v3":      {"cat": "VPN",      "cost": 18000, "det_max": 5},
    "proxy_v1":    {"cat": "Proxy",    "cost": 5000,  "det_daily": 0},   # stops daily +1
    "proxy_v2":    {"cat": "Proxy",    "cost": 15000, "det_daily": -1},  # -1/day
    "exploit_v1":  {"cat": "Exploit",  "cost": 3500},
    "exploit_v2":  {"cat": "Exploit",  "cost": 10000},
    "overclock_v1":{"cat": "Overclock","cost": 4000,  "combo_bonus": 0.5},
    "overclock_v2":{"cat": "Overclock","cost": 12000, "combo_cap": 4.0},
    "scanner_v1":  {"cat": "Scanner",  "cost": 2500,  "targets": 1},
    "scanner_v2":  {"cat": "Scanner",  "cost": 7000,  "targets": 1},
    "scanner_v3":  {"cat": "Scanner",  "cost": 16000, "targets": 1},
}

TOTAL_UPGRADE_COST = sum(u["cost"] for u in UPGRADES.values())

# Error rate by tier (probability of wrong answer)
ERROR_RATE = {1: 0.05, 2: 0.15, 3: 0.25}

MAX_DAYS = 15
BASE_DETECTION_MAX = 5
BASE_ACTIONS = {1: 1, 2: 2}  # day 1: 1 action, day 2: 2, day 3+: 3
BASE_TARGETS = {1: 2, 2: 3}  # day 1: 2 targets, day 2: 3, day 3+: 4


def get_base_actions(day):
    return BASE_ACTIONS.get(day, 3)

def get_base_targets(day):
    return BASE_TARGETS.get(day, 4)

def avg_reward(tier):
    t = TIERS[tier]
    return (t["reward_min"] + t["reward_max"]) / 2

def get_combo_mult(hack_index, combo_bonus=0, combo_cap=3.0):
    idx = min(hack_index, len(COMBO_MULTIPLIERS) - 1)
    mult = COMBO_MULTIPLIERS[idx] + combo_bonus
    return min(mult, combo_cap)


class RunSimulator:
    def __init__(self, name, buy_order):
        """
        buy_order: list of upgrade IDs in priority order.
        The sim buys them as soon as affordable.
        """
        self.name = name
        self.buy_order = list(buy_order)
        self.money = 0
        self.detection = 0
        self.detection_max = BASE_DETECTION_MAX
        self.det_daily_mod = 1  # +1 per day by default
        self.extra_actions = 0
        self.extra_targets = 0
        self.auto_hack_count = 0
        self.auto_hack_pct = 0.5
        self.combo_bonus = 0
        self.combo_cap = 3.0
        self.owned = set()
        self.total_earned = 0
        self.total_spent = 0
        self.day_log = []
        self.game_over = False
        self.game_over_day = None

    def apply_upgrade(self, uid):
        u = UPGRADES[uid]
        self.owned.add(uid)
        self.money -= u["cost"]
        self.total_spent += u["cost"]

        if "actions" in u:
            self.extra_actions += u["actions"]
        if "targets" in u:
            self.extra_targets += u["targets"]
        if "det_max" in u:
            self.detection_max += u["det_max"]
        if "det_daily" in u:
            self.det_daily_mod = u["det_daily"]
        if "auto_hack" in u:
            self.auto_hack_count += u["auto_hack"]
        if "auto_pct" in u and u["auto_pct"] > 0:
            self.auto_hack_pct = u["auto_pct"]
        if "combo_bonus" in u:
            self.combo_bonus += u["combo_bonus"]
        if "combo_cap" in u:
            self.combo_cap = u["combo_cap"]

    def try_buy(self):
        """Buy upgrades in priority order when affordable."""
        bought = []
        for uid in self.buy_order:
            if uid in self.owned:
                continue
            if self.money >= UPGRADES[uid]["cost"]:
                self.apply_upgrade(uid)
                bought.append(uid)
        return bought

    def available_tiers(self, day):
        return [t for t, d in TIER_UNLOCK_DAY.items() if day >= d]

    def simulate_day(self, day):
        if self.game_over:
            return

        actions = get_base_actions(day) + self.extra_actions
        num_targets = get_base_targets(day) + self.extra_targets
        tiers = self.available_tiers(day)

        # Auto-hack income (Scripts)
        auto_income = 0
        for _ in range(self.auto_hack_count):
            auto_income += avg_reward(1) * self.auto_hack_pct
        self.money += auto_income
        self.total_earned += auto_income

        # Build target pool
        targets = []
        for t in sorted(tiers, reverse=True):
            targets.append(t)
        while len(targets) < num_targets:
            targets.append(1)
        targets = targets[:num_targets]

        # Sort: player picks highest tier they can afford action-wise
        targets.sort(reverse=True)

        day_income = auto_income
        combo_count = 0
        actions_used = 0
        errors = 0

        for tier in targets:
            cost = TIERS[tier]["action_cost"]
            if actions - actions_used < cost:
                continue

            err_rate = ERROR_RATE[tier]
            import random
            random.seed(day * 1000 + actions_used)  # deterministic

            if random.random() < err_rate:
                # Error
                errors += 1
                self.detection += 1
                combo_count = 0
                actions_used += cost
                if self.detection >= self.detection_max:
                    self.game_over = True
                    self.game_over_day = day
                    break
            else:
                # Success
                mult = get_combo_mult(combo_count, self.combo_bonus, self.combo_cap)
                reward = avg_reward(tier) * mult
                self.money += reward
                self.total_earned += reward
                day_income += reward
                combo_count += 1
                actions_used += cost

        # End of day: detection +1 (modified by proxy)
        if not self.game_over:
            self.detection += self.det_daily_mod
            if self.detection >= self.detection_max:
                self.game_over = True
                self.game_over_day = day

        # Try to buy upgrades
        bought = self.try_buy()

        self.day_log.append({
            "day": day,
            "income": round(day_income),
            "money": round(self.money),
            "detection": f"{self.detection}/{self.detection_max}",
            "actions": actions,
            "targets": num_targets,
            "errors": errors,
            "bought": bought,
        })

    def run(self):
        for day in range(1, MAX_DAYS + 1):
            self.simulate_day(day)
            if self.game_over:
                break
        return self

    def report(self):
        print(f"\n{'='*60}")
        print(f"BUILD: {self.name}")
        print(f"{'='*60}")
        print(f"{'Day':>3} {'Income':>8} {'Money':>8} {'Det':>6} {'Act':>3} {'Tgt':>3} {'Err':>3} Bought")
        print(f"{'-'*60}")
        for d in self.day_log:
            bought_str = ", ".join(d["bought"]) if d["bought"] else ""
            print(f"{d['day']:>3} {d['income']:>8} {d['money']:>8} {d['detection']:>6} {d['actions']:>3} {d['targets']:>3} {d['errors']:>3} {bought_str}")
        print(f"{'-'*60}")
        status = f"GAME OVER day {self.game_over_day}" if self.game_over else f"SURVIVED {MAX_DAYS} days"
        print(f"Status: {status}")
        print(f"Total earned: ${round(self.total_earned):,}")
        print(f"Total spent:  ${round(self.total_spent):,}")
        print(f"Upgrades: {len(self.owned)}/{len(UPGRADES)} ({', '.join(sorted(self.owned))})")
        print(f"Upgrade cost total (all): ${TOTAL_UPGRADE_COST:,}")
        pct = round(self.total_spent / TOTAL_UPGRADE_COST * 100) if TOTAL_UPGRADE_COST else 0
        print(f"Bought: {pct}% of all upgrades")


# --- BUILDS ---

BUILDS = {
    "Balanced": [
        "ram_v2", "cpu_v2", "vpn_v1", "scanner_v1",
        "script_v1", "ram_v3", "overclock_v1", "vpn_v2",
        "proxy_v1", "ram_v4", "script_v2", "scanner_v2",
    ],
    "Rush RAM + Scanner": [
        "ram_v2", "ram_v3", "scanner_v1", "scanner_v2",
        "vpn_v1", "ram_v4", "scanner_v3", "overclock_v1",
        "overclock_v2", "vpn_v2", "proxy_v1",
    ],
    "Rush Scripts (Automation)": [
        "script_v1", "script_v2", "script_v3", "vpn_v1",
        "ram_v2", "scanner_v1", "proxy_v1", "vpn_v2",
        "ram_v3", "overclock_v1",
    ],
    "Rush VPN + Proxy (Safety)": [
        "vpn_v1", "vpn_v2", "proxy_v1", "vpn_v3",
        "proxy_v2", "ram_v2", "cpu_v2", "scanner_v1",
        "script_v1", "ram_v3",
    ],
    "Rush Exploit + Overclock (DPS)": [
        "exploit_v1", "overclock_v1", "exploit_v2", "overclock_v2",
        "vpn_v1", "ram_v2", "scanner_v1", "vpn_v2",
        "proxy_v1", "ram_v3",
    ],
    "No VPN (YOLO)": [
        "ram_v2", "ram_v3", "overclock_v1", "scanner_v1",
        "overclock_v2", "ram_v4", "scanner_v2", "script_v1",
        "exploit_v1", "exploit_v2",
    ],
}


if __name__ == "__main__":
    print(f"HACK_RIG Build Simulator")
    print(f"Max days: {MAX_DAYS}, Base detection max: {BASE_DETECTION_MAX}")
    print(f"Total upgrade cost (all): ${TOTAL_UPGRADE_COST:,}")

    for name, order in BUILDS.items():
        sim = RunSimulator(name, order)
        sim.run()
        sim.report()

    # Summary
    print(f"\n{'='*60}")
    print("SUMMARY")
    print(f"{'='*60}")
    print(f"{'Build':<30} {'Status':<20} {'Earned':>10} {'Spent':>10} {'%':>4}")
    print(f"{'-'*60}")
    for name, order in BUILDS.items():
        sim = RunSimulator(name, order)
        sim.run()
        status = f"DEAD d{sim.game_over_day}" if sim.game_over else f"ALIVE d{MAX_DAYS}"
        pct = round(sim.total_spent / TOTAL_UPGRADE_COST * 100)
        print(f"{name:<30} {status:<20} ${round(sim.total_earned):>9,} ${round(sim.total_spent):>9,} {pct:>3}%")
