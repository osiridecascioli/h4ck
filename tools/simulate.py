#!/usr/bin/env python3 -I
"""
HACK_RIG build simulator — reads all values from game-config.json.
"""
import json
import random
from pathlib import Path

CONFIG_PATH = Path(__file__).parent.parent / "src" / "config" / "game-config.json"

def load_config():
    with open(CONFIG_PATH) as f:
        return json.load(f)

CFG = load_config()

# --- Derived from config ---
TIERS = {
    int(k): {"reward_min": v["rewardMin"], "reward_max": v["rewardMax"],
             "action_cost": v["actionCost"]}
    for k, v in CFG["tiers"].items()
}
TIER_UNLOCK_DAY = {int(k): int(v) for k, v in CFG["tierUnlockDay"].items()}
COMBO_MULTS = CFG["combo"]["multipliers"]
GROWTH = {int(k): v for k, v in CFG["detection"]["growth"].items()}
BASE_DET_MAX = CFG["detection"]["maxBase"]
MAX_DAYS = CFG["days"]["maxDays"]
ACTIONS_MAP = CFG["days"]["actionsPerDay"]
TARGETS_MAP = CFG["days"]["jobsPerDay"]

CAT_UNLOCK = {int(v): k.upper() for k, v in CFG["categoryUnlockDay"].items()}

UPGRADES = {}
for uid, u in CFG["upgrades"].items():
    entry = {"cat": u["cat"].upper(), "cost": u["cost"]}
    if "actions" in u:        entry["actions"] = u["actions"]
    if "extraTargets" in u:   entry["targets"] = u["extraTargets"]
    if "detMaxBonus" in u:    entry["det_max"] = u["detMaxBonus"]
    if "detDailyMod" in u:    entry["det_mod"] = u["detDailyMod"]
    if "autoHack" in u:       entry["auto_hack"] = u["autoHack"]
    if "autoRewardPct" in u:  entry["auto_pct"] = u["autoRewardPct"]
    if "comboBonus" in u:     entry["combo_bonus"] = u["comboBonus"]
    if "comboCap" in u:       entry["combo_cap"] = u["comboCap"]
    if "reduceOptions" in u:  entry["reduce_opts"] = u["reduceOptions"]
    if "revealWrong" in u:    entry["reveal_wrong"] = u["revealWrong"]
    UPGRADES[uid] = entry

TOTAL_COST = sum(u["cost"] for u in UPGRADES.values())
# Error rate realistico da playtest: ~1-2 errori su ~40 hack per run.
# T1 leggermente più alto (distrazione), T2/T3 più bassi (concentrazione).
ERROR_RATE = {1: 0.04, 2: 0.03, 3: 0.02}


def base_actions(day):
    return ACTIONS_MAP.get(str(day), ACTIONS_MAP["default"])

def base_targets(day):
    return TARGETS_MAP.get(str(day), TARGETS_MAP["default"])

def avg_reward(tier):
    t = TIERS[tier]
    return (t["reward_min"] + t["reward_max"]) / 2

def detection_growth(day):
    return GROWTH.get(day, 0)

def unlocked_cats(day):
    return {cat for d, cat in CAT_UNLOCK.items() if day >= d}


class Sim:
    def __init__(self, name, buy_order):
        self.name = name
        self.buy_order = list(buy_order)
        self.money = 0
        self.det = 0
        self.det_max = BASE_DET_MAX
        self.det_mod = 1
        self.extra_actions = 0
        self.extra_targets = 0
        self.auto_hacks = 0
        self.auto_pct = 0.5
        self.combo_bonus = 0
        self.combo_cap = COMBO_MULTS[-1]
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

    def sim_day(self, day):
        if self.dead:
            return
        actions = base_actions(day) + self.extra_actions
        n_targets = base_targets(day) + self.extra_targets
        tiers = [t for t, d in TIER_UNLOCK_DAY.items() if day >= d]

        auto_inc = 0
        for _ in range(self.auto_hacks):
            auto_inc += avg_reward(1) * self.auto_pct
        self.money += auto_inc
        self.earned += auto_inc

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
                self.det += tier
                combo = 0
                used += cost
                if self.det >= self.det_max:
                    self.dead = True
                    self.dead_day = day
                    break
            else:
                idx = min(combo, len(COMBO_MULTS) - 1)
                mult = COMBO_MULTS[idx] + self.combo_bonus
                rew = avg_reward(tier) * mult
                self.money += rew
                self.earned += rew
                inc += rew
                combo += 1
                used += cost

        base_g = detection_growth(day)
        if not self.dead and base_g > 0:
            # proxy_v1: det_mod=0 → blocks, proxy_v2: det_mod=-1 → base-1
            if self.det_mod == 0:
                delta = 0
            elif self.det_mod < 0:
                delta = base_g + self.det_mod
            else:
                delta = base_g
            self.det = max(0, self.det + delta)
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
            self.sim_day(d)
            if self.dead:
                break
        return self

    def report(self):
        print(f"\n{'='*70}")
        print(f"BUILD: {self.name}")
        print(f"{'='*70}")
        hdr = f"{'Day':>3} {'Income':>8} {'Money':>8} {'Det':>6}"
        hdr += f" {'Act':>3} {'Tgt':>3} {'Err':>3} Bought"
        print(hdr)
        print(f"{'-'*70}")
        for d in self.log:
            b = ", ".join(d["bought"]) if d["bought"] else ""
            print(f"{d['day']:>3} {d['inc']:>8} {d['money']:>8}"
                  f" {d['det']:>6} {d['act']:>3} {d['tgt']:>3}"
                  f" {d['err']:>3} {b}")
        print(f"{'-'*70}")
        st = (f"DEAD day {self.dead_day}" if self.dead
              else f"ALIVE day {MAX_DAYS}")
        pct = round(self.spent / TOTAL_COST * 100) if TOTAL_COST else 0
        print(f"Status: {st} | Earned: ${round(self.earned):,}"
              f" | Spent: ${round(self.spent):,}"
              f" | Upgrades: {len(self.owned)}/{len(UPGRADES)} ({pct}%)")


BUILDS = {
    "Balanced": [
        "decoder_v2", "scanner_v1", "ram_v2", "vpn_v1",
        "script_v1", "exploit_v1", "overclock_v1", "proxy_v1",
        "scanner_v2", "ram_v3", "vpn_v2", "script_v2",
    ],
    "Rush RAM + Scanner": [
        "decoder_v2", "scanner_v1", "ram_v2", "ram_v3",
        "vpn_v1", "scanner_v2", "ram_v4", "scanner_v3",
        "overclock_v1", "vpn_v2", "overclock_v2",
    ],
    "Rush Scripts (Auto)": [
        "decoder_v2", "scanner_v1", "ram_v2", "vpn_v1",
        "script_v1", "script_v2", "script_v3",
        "scanner_v2", "ram_v3", "proxy_v1",
    ],
    "Rush VPN + Proxy (Safety)": [
        "decoder_v2", "scanner_v1", "ram_v2", "vpn_v1",
        "vpn_v2", "vpn_v3", "proxy_v1", "proxy_v2",
        "ram_v3", "scanner_v2",
    ],
    "Rush Overclock (DPS)": [
        "decoder_v2", "scanner_v1", "ram_v2", "vpn_v1",
        "script_v1", "exploit_v1", "overclock_v1",
        "overclock_v2", "ram_v3", "vpn_v2",
    ],
    "No VPN (YOLO)": [
        "decoder_v2", "scanner_v1", "ram_v2", "ram_v3",
        "script_v1", "exploit_v1", "overclock_v1",
        "overclock_v2", "ram_v4", "scanner_v2",
    ],
    "Lorenzo (actual)": [
        "scanner_v1", "decoder_v2", "ram_v2", "ram_v3",
        "ram_v4", "vpn_v1", "scanner_v2", "decoder_v3",
        "script_v1", "exploit_v1", "decoder_v4",
        "scanner_v3", "exploit_v2", "proxy_v1", "overclock_v1",
        "proxy_v2", "script_v2", "script_v3", "overclock_v2",
        "vpn_v2", "vpn_v3",
    ],
    "Federico (actual)": [
        "scanner_v1", "decoder_v2", "ram_v2", "vpn_v1",
        "exploit_v2", "exploit_v1", "ram_v3", "vpn_v2",
        "overclock_v1", "proxy_v1", "overclock_v2",
        "ram_v4", "proxy_v2", "vpn_v3", "script_v1", "script_v2",
        "script_v3", "scanner_v2", "scanner_v3", "decoder_v3", "decoder_v4",
    ],
    "LanT (actual)": [
        "decoder_v2", "ram_v2", "vpn_v1", "scanner_v1",
        "ram_v3", "script_v1", "script_v2", "scanner_v2",
        "exploit_v1", "script_v3", "vpn_v2", "ram_v4",
        "overclock_v1", "proxy_v1", "vpn_v3", "proxy_v2",
        "exploit_v2", "overclock_v2", "scanner_v3", "decoder_v3", "decoder_v4",
    ],
    "Tester4 (actual)": [
        "ram_v2", "scanner_v1", "vpn_v1", "script_v2",
        "ram_v3", "script_v3", "exploit_v2", "vpn_v3",
        "decoder_v4", "script_v1", "decoder_v2",
    ],
}

if __name__ == "__main__":
    print("HACK_RIG Build Simulator v3 (reads game-config.json)")
    print(f"Detection growth: {dict(sorted(GROWTH.items()))}")
    print(f"Categories: 1 new per day (day 2-9)")
    print(f"Max days: {MAX_DAYS}, Base det max: {BASE_DET_MAX},"
          f" Total upgrade cost: ${TOTAL_COST:,}")

    for name, order in BUILDS.items():
        Sim(name, order).run().report()

    print(f"\n{'='*70}")
    print("SUMMARY")
    print(f"{'='*70}")
    print(f"{'Build':<35} {'Status':<15} {'Earned':>10}"
          f" {'Spent':>10} {'%':>4}")
    print(f"{'-'*70}")
    for name, order in BUILDS.items():
        s = Sim(name, order).run()
        st = f"DEAD d{s.dead_day}" if s.dead else f"ALIVE d{MAX_DAYS}"
        pct = round(s.spent / TOTAL_COST * 100)
        print(f"{name:<35} {st:<15} ${round(s.earned):>9,}"
              f" ${round(s.spent):>9,} {pct:>3}%")
