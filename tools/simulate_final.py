#!/usr/bin/env python3 -I
"""
Final balancing sim: det odd days >=3, base max 7, VPN cheaper, realistic error rates.
"""
import random

TIERS = {
    1: {"reward_min": 300, "reward_max": 700, "action_cost": 1},
    2: {"reward_min": 2000, "reward_max": 4000, "action_cost": 2},
    3: {"reward_min": 7000, "reward_max": 12000, "action_cost": 3},
}

# Costs -40%, VPN extra cheap (60% off instead of 40%)
UPGRADES = {
    "cpu_v2": {"cat": "CPU", "cost": 900}, "cpu_v3": {"cat": "CPU", "cost": 2400}, "cpu_v4": {"cat": "CPU", "cost": 4800},
    "ram_v2": {"cat": "RAM", "cost": 1200, "actions": 1}, "ram_v3": {"cat": "RAM", "cost": 3000, "actions": 1}, "ram_v4": {"cat": "RAM", "cost": 7200, "actions": 2},
    "script_v1": {"cat": "Scripts", "cost": 1500, "auto_hack": 1, "auto_pct": 0.5}, "script_v2": {"cat": "Scripts", "cost": 3600, "auto_pct": 1.0}, "script_v3": {"cat": "Scripts", "cost": 8400, "auto_hack": 1},
    "vpn_v1": {"cat": "VPN", "cost": 1200, "det_max": 2},   # was 3000 -> 60% off
    "vpn_v2": {"cat": "VPN", "cost": 3200, "det_max": 3},   # was 8000 -> 60% off
    "vpn_v3": {"cat": "VPN", "cost": 7200, "det_max": 5},   # was 18000 -> 60% off
    "proxy_v1": {"cat": "Proxy", "cost": 3000, "det_mod": 0}, "proxy_v2": {"cat": "Proxy", "cost": 9000, "det_mod": -1},
    "exploit_v1": {"cat": "Exploit", "cost": 2100}, "exploit_v2": {"cat": "Exploit", "cost": 6000},
    "overclock_v1": {"cat": "Overclock", "cost": 2400, "combo_bonus": 0.5}, "overclock_v2": {"cat": "Overclock", "cost": 7200, "combo_cap": 4.0},
    "scanner_v1": {"cat": "Scanner", "cost": 1500, "targets": 1}, "scanner_v2": {"cat": "Scanner", "cost": 4200, "targets": 1}, "scanner_v3": {"cat": "Scanner", "cost": 9600, "targets": 1},
}

TIER_UNLOCK = {1: 1, 2: 5, 3: 8}
COMBO = [1.0, 1.5, 2.0, 2.5, 3.0]
CAT_UNLOCK = {2: "CPU", 3: "RAM", 4: "Scripts", 5: "Scanner", 6: "VPN", 7: "Exploit", 8: "Overclock", 9: "Proxy"}
DET_MAX = 7; MAX_DAYS = 15

def det_grows(d): return d >= 3 and d % 2 == 1  # odd days >= 3

SKILL_LEVELS = {
    "Realistic (5/10/20%)":  {1: 0.05, 2: 0.10, 3: 0.20},
    "Careful (3/8/15%)":     {1: 0.03, 2: 0.08, 3: 0.15},
    "Sloppy (8/18/30%)":     {1: 0.08, 2: 0.18, 3: 0.30},
}

BUILDS = {
    "Balanced": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","exploit_v1","overclock_v1","proxy_v1","ram_v3","vpn_v2","script_v2","scanner_v2"],
    "Rush RAM": ["cpu_v2","ram_v2","scanner_v1","ram_v3","scanner_v2","vpn_v1","ram_v4","scanner_v3","overclock_v1","vpn_v2","overclock_v2"],
    "Scripts": ["cpu_v2","ram_v2","script_v1","script_v2","vpn_v1","script_v3","scanner_v1","ram_v3","vpn_v2","proxy_v1"],
    "Safety": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","vpn_v2","proxy_v1","vpn_v3","proxy_v2","ram_v3"],
    "DPS": ["cpu_v2","ram_v2","script_v1","scanner_v1","vpn_v1","exploit_v1","overclock_v1","exploit_v2","overclock_v2","vpn_v2"],
    "YOLO": ["cpu_v2","ram_v2","script_v1","scanner_v1","exploit_v1","overclock_v1","ram_v3","overclock_v2","ram_v4","scanner_v2","exploit_v2"],
}

def base_actions(d): return {1:1,2:2}.get(d,3)
def base_targets(d): return {1:2,2:3}.get(d,4)
def avg_rew(t): return (TIERS[t]["reward_min"]+TIERS[t]["reward_max"])/2
def cats(d): return {c for dd,c in CAT_UNLOCK.items() if d>=dd}

def run(buy_order, err_rates, runs=500):
    tc = sum(u["cost"] for u in UPGRADES.values())
    alive_n=0; t_earned=0; t_spent=0; t_det=0
    for seed in range(runs):
        money=0;det=0;det_max=DET_MAX;det_mod=1;ea=0;et=0;ah=0;ap=0.5;cb=0;cc=3.0
        owned=set();earned=0;spent=0;dead=False;final_det="?"
        random.seed(seed*31337)
        for day in range(1,MAX_DAYS+1):
            if dead: break
            acts=base_actions(day)+ea;ntgt=base_targets(day)+et
            avail=[t for t,dd in TIER_UNLOCK.items() if day>=dd]
            for _ in range(ah): ai=avg_rew(1)*ap;money+=ai;earned+=ai
            pool=list(sorted(avail,reverse=True))
            while len(pool)<ntgt:pool.append(1)
            pool=sorted(pool[:ntgt],reverse=True)
            combo=0;used=0
            for tier in pool:
                cost=TIERS[tier]["action_cost"]
                if acts-used<cost:continue
                if random.random()<err_rates[tier]:
                    det+=1;combo=0;used+=cost
                    if det>=det_max:dead=True;break
                else:
                    idx=min(combo,len(COMBO)-1);mult=min(COMBO[idx]+cb,cc)
                    r=avg_rew(tier)*mult;money+=r;earned+=r;combo+=1;used+=cost
            if not dead and det_grows(day):
                det+=det_mod;det=max(0,det)
                if det>=det_max:dead=True
            uc=cats(day)
            for uid in buy_order:
                if uid in owned:continue
                u=UPGRADES[uid]
                if u["cat"] not in uc:continue
                if money>=u["cost"]:
                    owned.add(uid);money-=u["cost"];spent+=u["cost"]
                    ea+=u.get("actions",0);et+=u.get("targets",0);det_max+=u.get("det_max",0)
                    if "det_mod" in u:det_mod=u["det_mod"]
                    ah+=u.get("auto_hack",0)
                    if u.get("auto_pct",0)>0:ap=u["auto_pct"]
                    cb+=u.get("combo_bonus",0)
                    if "combo_cap" in u:cc=u["combo_cap"]
            final_det=f"{det}/{det_max}"
        if not dead:alive_n+=1
        t_earned+=earned;t_spent+=spent
    n=runs
    return alive_n/n*100, t_earned/n, t_spent/n, round(t_spent/n/tc*100)

if __name__=="__main__":
    tc=sum(u["cost"] for u in UPGRADES.values())
    print(f"HACK_RIG — Final Balancing (det odd days >=3, base max {DET_MAX}, VPN cheap)")
    print(f"Total upgrade cost: ${tc:,} | 500 runs per combo\n")

    for skill_name, rates in SKILL_LEVELS.items():
        print(f"{'='*60}")
        print(f"  {skill_name}")
        print(f"{'='*60}")
        print(f"{'Build':<15} {'Win%':>6} {'Earned':>10} {'Spent':>10} {'%up':>5}")
        print(f"{'-'*50}")
        for bname, order in BUILDS.items():
            surv, earned, spent, pct = run(order, rates)
            print(f"{bname:<15} {surv:>5.0f}% ${earned:>9,.0f} ${spent:>9,.0f} {pct:>4}%")
        avg_surv = sum(run(o,rates)[0] for o in BUILDS.values())/len(BUILDS)
        avg_pct = sum(run(o,rates)[3] for o in BUILDS.values())/len(BUILDS)
        print(f"\n  Avg survival: {avg_surv:.0f}% | Avg bought: {avg_pct:.0f}%\n")
