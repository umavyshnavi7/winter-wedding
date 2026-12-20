"""HearthSeat planner: pure, stateless seating logic shared by the local FastAPI server and the AWS Lambda functions.
Every request carries {fair, seed}; the same input always rebuilds the same plan, so no database is needed."""
import math, random

CAP = 10
used = lambda t: sum(p["units"] for p in t["parties"])


def build(fair=False, seed=1, late=False):
    tables = []
    for r in range(7):
        for c in range(6):
            x, z = [-20, -12.5, -5, 5, 12.5, 20][c], -18 + r * 6
            cold = math.hypot(x + 27, z - 12) < 17          # near the draughty door and window
            tables.append(dict(id=len(tables) + 1, x=x, z=z, cold=cold, aisle=abs(x) == 5,
                               warm=1 - (z + 18) / 48 - (0.6 if cold else 0), parties=[]))
    parties = []

    def party(name, size, **o):
        p = {**dict(name=name, size=size, wheel=0, grand=0, uncle=None, late=0, table=None), **o}
        p["units"] = size + p["wheel"]; parties.append(p); return p

    for i in range(1, 7): party(f"Grandparents {i}", 2, grand=1)
    for i in range(1, 9): party(f"Wheelchair family {i}", 4, wheel=1)
    party("Uncle Ravi's group", 4, uncle="R"); party("Uncle Mohan's group", 4, uncle="M")
    n = 0
    for _ in range(12):
        for s in (8, 6, 5, 4, 3, 2): n += 1; party(f"Family {n}", s)
    for s in (6, 4, 2): n += 1; party(f"Family {n}", s)
    if late: party("Late family", 6, wheel=1, late=1)
    by_warm = sorted(tables, key=lambda t: -t["warm"])

    def seat(p, ok=lambda t: True):
        t = next((t for t in by_warm if used(t) + p["units"] <= CAP and ok(t)), None)
        if t: t["parties"].append(p); p["table"] = t["id"]

    G = [p for p in parties if p["grand"]]; W = [p for p in parties if p["wheel"]]; U = [p for p in parties if p["uncle"]]
    for p in G: seat(p, lambda t: not t["cold"])
    for p in W: seat(p, lambda t: t["aisle"] and not t["cold"])
    seat(U[0], lambda t: t["x"] < 0 and not t["cold"])
    seat(U[1], lambda t: t["x"] > 0 and not t["cold"] and t["id"] != U[0]["table"])
    ordinary = [p for p in parties if not (p["grand"] or p["wheel"] or p["uncle"])]

    def try_order(order):
        load, out = {t["id"]: used(t) for t in tables}, []
        for p in order:
            t = next((t for t in by_warm if load[t["id"]] + p["units"] <= CAP), None)
            if not t: return None
            load[t["id"]] += p["units"]; out.append((p, t))
        return out

    best = None
    if fair:  # seeded lottery: every ordinary family has the same chance; keep the fairest of 40 valid draws
        lo, hi = min(t["warm"] for t in tables), max(t["warm"] for t in tables)

        def gap(pl):
            sc = lambda t: (t["warm"] - lo) / (hi - lo)
            b, sm = [sc(t) for p, t in pl if p["size"] >= 5], [sc(t) for p, t in pl if p["size"] < 5]
            return abs(sum(b) / len(b) - sum(sm) / len(sm))

        found = 0
        for k in range(600):
            order = ordinary[:]; random.Random(seed * 1000 + k).shuffle(order)
            pl = try_order(order)
            if pl:
                g = gap(pl); found += 1
                if best is None or g < best[0]: best = (g, pl)
                if found >= 40: break
    plan = best[1] if best else try_order(sorted(ordinary, key=lambda p: -p["size"]))  # fallback: largest first
    for p, t in plan: t["parties"].append(p); p["table"] = t["id"]
    return tables, parties, by_warm


def new_state(fair=False, seed=1):
    tables, parties, by_warm = build(fair, seed)
    return dict(tables=tables, parties=parties, by_warm=by_warm, note="", highlight=[], late=False, fair=fair, seed=seed)


def snapshot(S):
    T, P = S["tables"], S["parties"]; tab = {t["id"]: t for t in T}
    G = [p for p in P if p["grand"] and not p["late"]]; W = [p for p in P if p["wheel"]]; U = [p for p in P if p["uncle"]]
    seated = sum(p["size"] for p in P if p["table"])
    checks = [
        dict(rule="Grandparents away from the draught", ok=all(p["table"] and not tab[p["table"]]["cold"] for p in G), detail=f"{len(G)} parties at warm tables"),
        dict(rule="Wheelchair space", ok=all(p["table"] and tab[p["table"]]["aisle"] and not tab[p["table"]]["cold"] for p in W), detail=f"{len(W)} families on aisle tables, one extra place each"),
        dict(rule="Two uncles apart", ok=bool(U[0]["table"] and U[1]["table"] and tab[U[0]["table"]]["x"] < 0 < tab[U[1]["table"]]["x"]),
             detail=f"Ravi at table {U[0]['table']}, Mohan at table {U[1]['table']}, opposite sides"),
        dict(rule="Everyone seated", ok=seated == sum(p["size"] for p in P), detail=f"{seated} guests placed"),
    ]
    lo, hi = min(t["warm"] for t in T), max(t["warm"] for t in T)
    score = lambda p: round(100 * (tab[p["table"]]["warm"] - lo) / (hi - lo))
    ordn = [p for p in P if not (p["grand"] or p["wheel"] or p["uncle"] or p["late"]) and p["table"]]
    avg = lambda xs: round(sum(xs) / len(xs)) if xs else 0
    big, small = [score(p) for p in ordn if p["size"] >= 5], [score(p) for p in ordn if p["size"] < 5]
    cold = min(ordn, key=score)
    fairness = dict(avg=avg([score(p) for p in ordn]), avg_big=avg(big), avg_small=avg(small), gap=abs(avg(big) - avg(small)),
                    coldest=dict(name=cold["name"], score=score(cold)))
    tables = [dict({k: v for k, v in t.items()}, used=used(t), parties=[dict({k: p[k] for k in ("name", "size", "wheel", "grand", "uncle", "late")}, score=score(p)) for p in t["parties"]]) for t in T]
    return dict(mode=dict(fair=S["fair"], seed=S["seed"]), fairness=fairness, tables=tables, checks=checks, note=S["note"], highlight=S["highlight"], late=S["late"],
                summary=dict(seated=seated, tables_used=sum(1 for t in T if t["parties"]), draughty=sum(t["cold"] for t in T),
                             rules_met=sum(c["ok"] for c in checks), rules_total=len(checks)))


def small_reshuffle(S):
    """Seat a late family of 6 (+1 wheelchair place) on an aisle table by moving as few guests as possible. Returns False if no small reshuffle fits."""
    T, by_warm = S["tables"], S["by_warm"]
    lp = dict(name="Late family", size=6, wheel=1, grand=0, uncle=None, late=1, table=None, units=7)
    best = None
    for t in (t for t in T if t["aisle"] and not t["cold"]):
        need, moves, extra = lp["units"] - (CAP - used(t)), [], {}
        for p in sorted((p for p in t["parties"] if not (p["grand"] or p["wheel"] or p["uncle"])), key=lambda p: (p.get("moves", 0), -p["size"]) if S["fair"] else -p["size"]):
            if need <= 0: break
            d = next((d for d in by_warm if d is not t and used(d) + extra.get(d["id"], 0) + p["units"] <= CAP), None)
            if d: moves.append((p, d)); extra[d["id"]] = extra.get(d["id"], 0) + p["units"]; need -= p["units"]
        cost = sum(m[0]["size"] for m in moves)
        if need <= 0 and (best is None or cost < best[2]): best = (t, moves, cost)
    if not best: return False
    t, moves, cost = best; hl = {t["id"]}
    for p, d in moves:
        t["parties"].remove(p); d["parties"].append(p); p["table"] = d["id"]; p["moves"] = p.get("moves", 0) + 1; hl.add(d["id"])
    t["parties"].append(lp); lp["table"] = t["id"]; S["parties"].append(lp)
    S.update(late=True, highlight=sorted(hl), note=f"Late family of 6 now at table {t['id']}. Moved {cost} guests from {len(moves)} {'family' if len(moves)==1 else 'families'}.")
    return True


def full_redraw(S):
    """No small reshuffle works: redraw the whole plan with the late family included (same lottery seed)."""
    S["tables"], S["parties"], S["by_warm"] = build(S["fair"], S["seed"], late=True)
    lf = next(p for p in S["parties"] if p["late"])
    S.update(late=True, highlight=[lf["table"]], note=f"Late family of 6 now at table {lf['table']}. No small reshuffle fit, so the plan was redrawn with the same lottery seed.")


def late_rsvp(S):
    if not S["late"] and not small_reshuffle(S): full_redraw(S)
