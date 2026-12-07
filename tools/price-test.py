#!/usr/bin/env python3 -I
"""Quick price comparison: v2, v2.5, v3 against realistic error rates."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from pathlib import Path
from simulate import Sim, BUILDS, UPGRADES, TOTAL_COST

CONFIG_PATH = Path(__file__).parent.parent / "src" / "config" / "game-config.json"

# Original v1 prices for reference
V1 = {
    "decoder_v2": 900, "decoder_v3": 2400, "decoder_v4": 4800,
    "ram_v2": 1200, "ram_v3": 3000, "ram_v4": 7200,
    "script_v1": 1500, "script_v2": 3600, "script_v3": 8400,
    "vpn_v1": 1200, "vpn_v2": 3200, "vpn_v3": 7200,
    "proxy_v1": 3000, "proxy_v2": 9000,
    "exploit_v1": 2100, "exploit_v2": 6000,
    "overclock_v1": 2400, "overclock_v2": 7200,
    "scanner_v1": 1500, "scanner_v2": 4200, "scanner_v3": 9600,
}

V2 = {
    "decoder_v2": 1200, "decoder_v3": 5000, "decoder_v4": 15000,
    "ram_v2": 1500, "ram_v3": 6000, "ram_v4": 18000,
    "script_v1": 2000, "script_v2": 8000, "script_v3": 20000,
    "vpn_v1": 1500, "vpn_v2": 7000, "vpn_v3": 18000,
    "proxy_v1": 4000, "proxy_v2": 20000,
    "exploit_v1": 3000, "exploit_v2": 14000,
    "overclock_v1": 3500, "overclock_v2": 16000,
    "scanner_v1": 1800, "scanner_v2": 8000, "scanner_v3": 22000,
}

def lerp_prices(a, b, t):
    """Interpola prezzi tra due set. t=0 → a, t=1 → b."""
    return {k: round(a[k] + (b[k] - a[k]) * t, -2) for k in a}

# v2.5 = v2 + 50% della distanza v2→v3 (dove v3 = 2x v2 dal v1)
# Più semplice: v2.5 = lerp(v1, v2, 1.5), v3 = lerp(v1, v2, 2.0)
VERSIONS = {
    "v1.75 (current)": lerp_prices(V1, V2, 0.75),
    "v2":              V2,
    "v2.5":            lerp_prices(V1, V2, 1.5),
    "v2.7":            lerp_prices(V1, V2, 1.7),
    "v2.8":            lerp_prices(V1, V2, 1.8),
    "v3":              lerp_prices(V1, V2, 2.0),
}

FOCUS_BUILDS = ["Lorenzo (actual)", "Federico (actual)", "LanT (actual)",
                "Balanced", "Rush VPN + Proxy (Safety)"]

def test_prices(label, prices):
    total = sum(prices.values())
    # Temporarily override UPGRADES costs
    old_costs = {}
    for uid, cost in prices.items():
        old_costs[uid] = UPGRADES[uid]["cost"]
        UPGRADES[uid]["cost"] = cost

    # Recalc total
    import simulate
    old_total = simulate.TOTAL_COST
    simulate.TOTAL_COST = total

    results = {}
    for name in FOCUS_BUILDS:
        if name not in BUILDS:
            continue
        s = Sim(name, BUILDS[name]).run()
        st = f"DEAD d{s.dead_day}" if s.dead else f"ALIVE d{15}"
        pct = round(s.spent / total * 100)
        results[name] = (st, round(s.earned), round(s.spent), pct)

    # Restore
    for uid, cost in old_costs.items():
        UPGRADES[uid]["cost"] = cost
    simulate.TOTAL_COST = old_total

    return total, results

print(f"{'':40} {'Lorenzo':>20} {'Federico':>20} {'LanT':>20} {'Balanced':>20} {'VPN+Proxy':>20}")
print(f"{'Version':<25} {'Total':>8}   ", end="")
for _ in range(5):
    print(f"{'%':>4} {'Status':>10}   ", end="")
print()
print("-" * 140)

for label, prices in VERSIONS.items():
    total, results = test_prices(label, prices)
    print(f"{label:<25} ${total:>7,}   ", end="")
    for name in FOCUS_BUILDS:
        if name in results:
            st, earned, spent, pct = results[name]
            print(f"{pct:>3}% {st:>10}   ", end="")
    print()
