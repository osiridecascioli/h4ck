#!/usr/bin/env python3 -I
"""
HACK_RIG build simulator — updated to current design doc.
Detection +1 every 2 days (odd days >= 3), grace period days 1-2.
1 upgrade category unlocked per day (day 2-9).
"""
import random

TIERS = {
    1: {"reward_min": 200, "reward_max": 500, "action_cost": 1},
    2: {"reward_min": 1500, "reward_max": 3000, "action_cost": 2},
    3: {"reward_min": 5000, "reward_max": 10000, "action_cost": 3},
}
TIER_UNLOCK_DAY = {1: 1, 2: 5, 3: 8}
COMBO_MULTS = [1.0, 1.5, 2.0, 2.5, 3.0]
ERROR_RATE = {1: 0.05, 2: 0.15, 3: 0.25}

# Category unlock: day -> category name
CAT_UNLOCK = {2: "CPU", 3: "RAM", 4: "Scripts", 5: "Scanner", 6: "VPN", 7: "Exploit", 8: "Overclock", 9: "Proxy"}

UPGRADES = {
    "cpu_v2":      {"cat": "CPU",      "cost": 1500},
    "cpu_v3":      {"cat": "CPU",      "cost": 4000},
    "cpu_v4":      {"cat": "CPU",      "cost": 8000},
    "ram_v2":      {"cat": "RAM",      "cost": 2000,  "actions": 1},
    "ram_v3":      {"cat": "RAM",      "cost": 5000,  "actions": 1},
    "ram_v4":      {"cat": "RAM",      "cost": 12000, "actions": 2},
    "script_v1":   {"cat": "Scripts",  "cost": 2500,  "auto_hack": 1, "auto_pct": 0.5},
    "script_v2":   {"cat": "Scripts",  "cost": 6000,  "auto_pct": 1.0},
    "script_v3":   {"cat": "Scripts",  "cost": 14000, "auto_hack": 1},
    "vpn_v1":      {"cat": "VPN",      "cost": 3000,  "det_max": 2},
    "vpn_v2":      {"cat": "VPN",      "cost": 8000,  "det_max": 3},
    "vpn_v3":      {"cat": "VPN",      "cost": 18000, "det_max": 5},
    "proxy_v1":    {"cat": "Proxy",    "cost": 5000,  "det_mod": 0},
    "proxy_v2":    {"cat": "Proxy",    "cost": 15000, "det_mod": -1},
    "exploit_v1":  {"cat": "Exploit",  "cost": 3500},
    "exploit_v2":  {"cat": "Exploit",  "cost": 10000},
    "overclock_v1":{"cat": "Overclock","cost": 4000,  "combo_bonus": 0.5},
    "overclock_v2":{"cat": "Overclock","cost": 12000, "combo_cap": 4.0},
    "scanner_v1":  {"cat": "Scanner",  "cost": 2500,  "targets": 1},
    "scanner_v2":  {"cat": "Scanner",  "cost": 7000,  "targets": 1},
    "scanner_v3":  {"cat": "Scanner",  "cost": 16000, "targets": 1},
}
TOTAL_COST = sum(u["cost"] for u in UPGRADES.values())

BASE_DET_MAX = 5
MAX_DAYS = 15

def base_actions(day):
    return {1: 1, 2: 2}.get(day, 3)

def base_targets(day):
    return {1: 2, 2: 3}.get(day, 4)

def avg_reward(tier):
    t = TIERS[tier]
    return (t["reward_min"] + t["reward_max"]) / 2

def detection_grows(day):
    """Detection +1 on odd days >= 3."""
    return day >= 3 and day % 2 == 1

def unlocked_cats(day):
    """Returns set of category names unlocked by this day."""
    return {cat for d, cat in CAT_UNLOCK.items() if day >= d}


class Sim:
    def __init__(self, name, buy_order):
        self.name = name
        self.buy_order = list(buy_order)
        self.money = 0
        self.det = 0
        self.det_max = BASE_DET_MAX
        self.det_mod = 1  # default: +1 on detection days
        self.extra_actions = 0
        self.extra_targets = 0
        self.auto_hacks = 0
        self.auto_pct = 0.5
        self.combo_bonus = 0
        self.combo_cap = 3.0
        self.owned = set()
        self.earned = 0
        self.spent = 0
        self.log = []
        self.dead = False
        self.dead_day = None

    def apply(self, uid):
        u = UPGRADES[uid]
        self.owned.add(uid)
        self.money -= u["cost"]
        self.spent += u["cost"]
        self.extra_actions += u.get("actions", 0)
        self.extra_targets += u.get("targets", 0)
        self.det_max += u.get("det_max", 0)
        if "det_mod" in u:
            self.det_mod = u["det_mod"]
        self.auto_hacks += u.get("auto_hack", 0)
        if u.get("auto_pct", 0) > 0:
            self.auto_pct = u["auto_pct"]
        self.combo_bonus += u.get("combo_bonus", 0)
        if "combo_cap" in u:
            self.combo_cap = u["combo_cap"]

    def try_buy(self, day):
        cats = unlocked_cats(day)
        bought = []
        for uid in self.buy_order:
            if uid in self.owned:
                continue
            u = UPGRADES[uid]
            if u["cat"] not in cats:
                continue
            if self.money >= u["cost"]:
                self.apply(uid)
                bought.append(uid)
        return bought

    def day(self, day):
        if self.dead:
            return
        actions = base_actions(day) + self.extra_actions
        n_targets = base_targets(day) + self.extra_targets
        tiers = [t for t, d in TIER_UNLOCK_DAY.items() if day >= d]

        # Auto-hack
        auto_inc = 0
        for _ in range(self.auto_hacks):
            auto_inc += avg_reward(1) * self.auto_pct
        self.money += auto_inc
        self.earned += auto_inc

        # Build pool
        pool = []
        for t in sorted(tiers, reverse=True):
            pool.append(t)
        while len(pool) < n_targets:
            pool.append(1)
        pool = pool[:n_targets]
        pool.sort(reverse=True)

        inc = auto_inc
        combo = 0
        used = 0
        errs = 0
        random.seed(day * 1000)

        for tier in pool:
            cost = TIERS[tier]["action_cost"]
            if actions - used < cost:
                continue
            if random.random() < ERROR_RATE[tier]:
                errs += 1
                self.det += 1
                combo = 0
                used += cost
                if self.det >= self.det_max:
                    self.dead = True
                    self.dead_day = day
                    break
            else:
                idx = min(combo, len(COMBO_MULTS) - 1)
                mult = min(COMBO_MULTS[idx] + self.combo_bonus, self.combo_cap)
                rew = avg_reward(tier) * mult
                self.money += rew
                self.earned += rew
                inc += rew
                combo += 1
                used += cost

        # Detection growth: every 2 days (odd >= 3), modified by proxy
        if not self.dead and detection_grows(day):
            self.det += self.det_mod
            self.det = max(0, self.det)
            if self.det >= self.det_max:
                self.dead = True
                self.dead_day = day

        bought = self.try_buy(day)

        self.log.append({
            "day": day, "inc": round(inc), "money": round(self.money),
            "det": f"{self.det}/{self.det_max}", "act": actions,
            "tgt": n_targets, "err": errs, "bought": bought,
        })

    def run(self):
        for d in range(1, MAX_DAYS + 1):
            self.day(d)
            if self.dead:
                break
        return self

    def report(self):
        print(f"\n{'='*70}")
        print(f"BUILD: {self.name}")
        print(f"{'='*70}")
        print(f"{'Day':>3} {'Income':>8} {'Money':>8} {'Det':>6} {'Act':>3} {'Tgt':>3} {'Err':>3} Bought")
        print(f"{'-'*70}")
        for d in self.log:
            b = ", ".join(d["bought"]) if d["bought"] else ""
            print(f"{d['day']:>3} {d['inc']:>8} {d['money']:>8} {d['det']:>6} {d['act']:>3} {d['tgt']:>3} {d['err']:>3} {b}")
        print(f"{'-'*70}")
        st = f"DEAD day {self.dead_day}" if self.dead else f"ALIVE day {MAX_DAYS}"
        pct = round(self.spent / TOTAL_COST * 100) if TOTAL_COST else 0
        print(f"Status: {st} | Earned: ${round(self.earned):,} | Spent: ${round(self.spent):,} | Upgrades: {len(self.owned)}/{len(UPGRADES)} ({pct}%)")


BUILDS = {
    "Balanced": [
        "cpu_v2", "ram_v2", "script_v1", "scanner_v1", "vpn_v1",
        "exploit_v1", "overclock_v1", "proxy_v1",
        "ram_v3", "vpn_v2", "script_v2", "scanner_v2",
    ],
    "Rush RAM + Scanner": [
        "cpu_v2", "ram_v2", "scanner_v1", "ram_v3",
        "scanner_v2", "vpn_v1", "ram_v4", "scanner_v3",
        "overclock_v1", "vpn_v2", "overclock_v2",
    ],
    "Rush Scripts (Auto)": [
        "cpu_v2", "ram_v2", "script_v1", "script_v2",
        "vpn_v1", "script_v3", "scanner_v1", "ram_v3",
        "vpn_v2", "proxy_v1",
    ],
    "Rush VPN + Proxy (Safety)": [
        "cpu_v2", "ram_v2", "script_v1", "scanner_v1",
        "vpn_v1", "vpn_v2", "proxy_v1", "vpn_v3",
        "proxy_v2", "ram_v3",
    ],
    "Rush Exploit + Overclock (DPS)": [
        "cpu_v2", "ram_v2", "script_v1", "scanner_v1",
        "vpn_v1", "exploit_v1", "overclock_v1",
        "exploit_v2", "overclock_v2", "vpn_v2",
    ],
    "No VPN (YOLO)": [
        "cpu_v2", "ram_v2", "script_v1", "scanner_v1",
        "exploit_v1", "overclock_v1", "ram_v3",
        "overclock_v2", "ram_v4", "scanner_v2", "exploit_v2",
    ],
}

if __name__ == "__main__":
    print(f"HACK_RIG Build Simulator v2")
    print(f"Detection: +1 every 2 days (odd >= 3), grace days 1-2")
    print(f"Categories: 1 new per day (day 2-9)")
    print(f"Max days: {MAX_DAYS}, Base det max: {BASE_DET_MAX}, Total upgrade cost: ${TOTAL_COST:,}")

    for name, order in BUILDS.items():
        Sim(name, order).run().report()

    print(f"\n{'='*70}")
    print("SUMMARY")
    print(f"{'='*70}")
    print(f"{'Build':<35} {'Status':<15} {'Earned':>10} {'Spent':>10} {'%':>4}")
    print(f"{'-'*70}")
    for name, order in BUILDS.items():
        s = Sim(name, order).run()
        st = f"DEAD d{s.dead_day}" if s.dead else f"ALIVE d{MAX_DAYS}"
        pct = round(s.spent / TOTAL_COST * 100)
        print(f"{name:<35} {st:<15} ${round(s.earned):>9,} ${round(s.spent):>9,} {pct:>3}%")
