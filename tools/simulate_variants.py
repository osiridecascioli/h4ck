#!/usr/bin/env python3 -I
"""
Compare balancing variants: lower costs vs higher rewards.
Goal: 60-70% upgrades buyable, most builds survive to finale (day 12+).
Playtest-friendly = forgiving, not punishing.
"""
import random

TIERS_BASE = {
    1: {"reward_min": 200, "reward_max": 500, "action_cost": 1},
    2: {"reward_min": 1500, "reward_max": 3000, "action_cost": 2},
    3: {"reward_min": 5000, "reward_max": 10000, "action_cost": 3},
}

TIERS_HIGH_REWARD = {
    1: {"reward_min": 300, "reward_max": 600, "action_cost": 1},
    2: {"reward_min": 2500, "reward_max": 5000, "action_cost": 2},
    3: {"reward_min": 8000, "reward_max": 15000, "action_cost": 3},
}

TIER_UNLOCK_DAY = {1: 1, 2: 5, 3: 8}
COMBO_MULTS = [1.0, 1.5, 2.0, 2.5, 3.0]
ERROR_RATE = {1: 0.05, 2: 0.15, 3: 0.25}
CAT_UNLOCK = {2: "CPU", 3: "RAM", 4: "Scripts", 5: "Scanner", 6: "VPN", 7: "Exploit", 8: "Overclock", 9: "Proxy"}

UPGRADES_NORMAL = {
    "cpu_v2": {"cat": "CPU", "cost": 1500}, "cpu_v3": {"cat": "CPU", "cost": 4000}, "cpu_v4": {"cat": "CPU", "cost": 8000},
    "ram_v2": {"cat": "RAM", "cost": 2000, "actions": 1}, "ram_v3": {"cat": "RAM", "cost": 5000, "actions": 1}, "ram_v4": {"cat": "RAM", "cost": 12000, "actions": 2},
    "script_v1": {"cat": "Scripts", "cost": 2500, "auto_hack": 1, "auto_pct": 0.5}, "script_v2": {"cat": "Scripts", "cost": 6000, "auto_pct": 1.0}, "script_v3": {"cat": "Scripts", "cost": 14000, "auto_hack": 1},
    "vpn_v1": {"cat": "VPN", "cost": 3000, "det_max": 2}, "vpn_v2": {"cat": "VPN", "cost": 8000, "det_max": 3}, "vpn_v3": {"cat": "VPN", "cost": 18000, "det_max": 5},
    "proxy_v1": {"cat": "Proxy", "cost": 5000, "det_mod": 0}, "proxy_v2": {"cat": "Proxy", "cost": 15000, "det_mod": -1},
    "exploit_v1": {"cat": "Exploit", "cost": 3500}, "exploit_v2": {"cat": "Exploit", "cost": 10000},
    "overclock_v1": {"cat": "Overclock", "cost": 4000, "combo_bonus": 0.5}, "overclock_v2": {"cat": "Overclock", "cost": 12000, "combo_cap": 4.0},
    "scanner_v1": {"cat": "Scanner", "cost": 2500, "targets": 1}, "scanner_v2": {"cat": "Scanner", "cost": 7000, "targets": 1}, "scanner_v3": {"cat": "Scanner", "cost": 16000, "targets": 1},
}

# Variant A: costs halved
UPGRADES_CHEAP = {k: {**v, "cost": v["cost"] // 2} for k, v in UPGRADES_NORMAL.items()}

BASE_DET_MAX = 5
MAX_DAYS = 15

def base_actions(day): return {1: 1, 2: 2}.get(day, 3)
def base_targets(day): return {1: 2, 2: 3}.get(day, 4)
def avg_reward(tier, tiers): t = tiers[tier]; return (t["reward_min"] + t["reward_max"]) / 2
def det_grows_2days(day): return day >= 3 and day % 2 == 1
def det_grows_3days(day): return day >= 3 and day % 3 == 0
def unlocked_cats(day): return {cat for d, cat in CAT_UNLOCK.items() if day >= d}


class Sim:
    def __init__(self, name, buy_order, upgrades, tiers, det_every_2=True, det_max_7=False):
        self.name = name
        self.buy_order = list(buy_order)
        self.upgrades = upgrades
        self.tiers = tiers
        self.det_fn = det_grows_2days if det_every_2 else det_grows_3days
        self.money = 0; self.det = 0; self.det_max = 7 if det_max_7 else BASE_DET_MAX; self.det_mod = 1
        self.extra_actions = 0; self.extra_targets = 0
        self.auto_hacks = 0; self.auto_pct = 0.5
        self.combo_bonus = 0; self.combo_cap = 3.0
        self.owned = set(); self.earned = 0; self.spent = 0
        self.dead = False; self.dead_day = None; self.log = []

    def apply(self, uid):
        u = self.upgrades[uid]; self.owned.add(uid); self.money -= u["cost"]; self.spent += u["cost"]
        self.extra_actions += u.get("actions", 0); self.extra_targets += u.get("targets", 0)
        self.det_max += u.get("det_max", 0)
        if "det_mod" in u: self.det_mod = u["det_mod"]
        self.auto_hacks += u.get("auto_hack", 0)
        if u.get("auto_pct", 0) > 0: self.auto_pct = u["auto_pct"]
        self.combo_bonus += u.get("combo_bonus", 0)
        if "combo_cap" in u: self.combo_cap = u["combo_cap"]

    def try_buy(self, day):
        cats = unlocked_cats(day); bought = []
        for uid in self.buy_order:
            if uid in self.owned: continue
            u = self.upgrades[uid]
            if u["cat"] not in cats: continue
            if self.money >= u["cost"]: self.apply(uid); bought.append(uid)
        return bought

    def sim_day(self, day):
        if self.dead: return
        actions = base_actions(day) + self.extra_actions
        n_tgt = base_targets(day) + self.extra_targets
        avail = [t for t, d in TIER_UNLOCK_DAY.items() if day >= d]
        auto_inc = sum(avg_reward(1, self.tiers) * self.auto_pct for _ in range(self.auto_hacks))
        self.money += auto_inc; self.earned += auto_inc
        pool = list(sorted(avail, reverse=True))
        while len(pool) < n_tgt: pool.append(1)
        pool = sorted(pool[:n_tgt], reverse=True)
        inc = auto_inc; combo = 0; used = 0; errs = 0; random.seed(day * 1000)
        for tier in pool:
            cost = self.tiers[tier]["action_cost"]
            if actions - used < cost: continue
            if random.random() < ERROR_RATE[tier]:
                errs += 1; self.det += 1; combo = 0; used += cost
                if self.det >= self.det_max: self.dead = True; self.dead_day = day; break
            else:
                idx = min(combo, len(COMBO_MULTS) - 1)
                mult = min(COMBO_MULTS[idx] + self.combo_bonus, self.combo_cap)
                rew = avg_reward(tier, self.tiers) * mult
                self.money += rew; self.earned += rew; inc += rew; combo += 1; used += cost
        if not self.dead and self.det_fn(day):
            self.det += self.det_mod; self.det = max(0, self.det)
            if self.det >= self.det_max: self.dead = True; self.dead_day = day
        bought = self.try_buy(day)
        self.log.append({"day": day, "inc": round(inc), "money": round(self.money),
            "det": f"{self.det}/{self.det_max}", "act": actions, "tgt": n_tgt, "err": errs, "bought": bought})

    def run(self):
        for d in range(1, MAX_DAYS + 1): self.sim_day(d)
        return self

    @property
    def total_cost(self): return sum(u["cost"] for u in self.upgrades.values())
    @property
    def pct(self): return round(self.spent / self.total_cost * 100) if self.total_cost else 0


BUILDS = {
    "Balanced": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","exploit_v1","overclock_v1","proxy_v1","ram_v3","vpn_v2","script_v2","scanner_v2"],
    "Rush RAM + Scanner": ["cpu_v2","ram_v2","scanner_v1","ram_v3","scanner_v2","vpn_v1","ram_v4","scanner_v3","overclock_v1","vpn_v2","overclock_v2"],
    "Rush Scripts (Auto)": ["cpu_v2","ram_v2","script_v1","script_v2","vpn_v1","script_v3","scanner_v1","ram_v3","vpn_v2","proxy_v1"],
    "Safety": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","vpn_v2","proxy_v1","vpn_v3","proxy_v2","ram_v3"],
    "DPS": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","exploit_v1","overclock_v1","exploit_v2","overclock_v2","vpn_v2"],
    "No VPN (YOLO)": ["cpu_v2","ram_v2","script_v1","scanner_v1","exploit_v1","overclock_v1","ram_v3","overclock_v2","ram_v4","scanner_v2","exploit_v2"],
}

# Variant C: costs -40% AND rewards +40% (generous playtest mode)
UPGRADES_PLAYTEST = {k: {**v, "cost": int(v["cost"] * 0.6)} for k, v in UPGRADES_NORMAL.items()}
TIERS_PLAYTEST = {
    1: {"reward_min": 300, "reward_max": 700, "action_cost": 1},
    2: {"reward_min": 2000, "reward_max": 4000, "action_cost": 2},
    3: {"reward_min": 7000, "reward_max": 12000, "action_cost": 3},
}

VARIANTS = [
    ("CURRENT (baseline)", UPGRADES_NORMAL, TIERS_BASE, True, False),
    ("VARIANT A: costs halved", UPGRADES_CHEAP, TIERS_BASE, True, False),
    ("VARIANT B: rewards +60%", UPGRADES_NORMAL, TIERS_HIGH_REWARD, True, False),
    ("VARIANT C: costs -40% + rewards +40%", UPGRADES_PLAYTEST, TIERS_PLAYTEST, True, False),
    ("VARIANT D: C + det every 3 days", UPGRADES_PLAYTEST, TIERS_PLAYTEST, False, False),
    ("VARIANT E: C + det every 3 days + base max 7", UPGRADES_PLAYTEST, TIERS_PLAYTEST, False, True),
]

if __name__ == "__main__":
    for vname, upgrades, tiers, det2, det7 in VARIANTS:
        total = sum(u["cost"] for u in upgrades.values())
        print(f"\n{'#'*70}")
        print(f"# {vname}")
        print(f"# Total upgrade cost: ${total:,}")
        print(f"{'#'*70}")
        print(f"{'Build':<25} {'Status':<12} {'Earned':>10} {'Spent':>10} {'%bought':>8} {'Det end':>8}")
        print(f"{'-'*70}")
        for bname, order in BUILDS.items():
            s = Sim(bname, order, upgrades, tiers, det2, det7).run()
            st = f"DEAD d{s.dead_day}" if s.dead else f"ALIVE d{MAX_DAYS}"
            det = s.log[-1]["det"] if s.log else "?"
            print(f"{bname:<25} {st:<12} ${round(s.earned):>9,} ${round(s.spent):>9,} {s.pct:>7}% {det:>8}")

        alive = sum(1 for b in BUILDS for s in [Sim(b, BUILDS[b], upgrades, tiers, det2, det7).run()] if not s.dead)
        avg_pct = sum(Sim(b, BUILDS[b], upgrades, tiers, det2, det7).run().pct for b in BUILDS) / len(BUILDS)
        print(f"\nSurvival: {alive}/{len(BUILDS)} builds alive | Avg upgrades bought: {avg_pct:.0f}%")
