"""Step Functions task 1: try to seat the late family with the smallest reshuffle."""
import planner


def handler(event, context):
    S = planner.new_state(bool(event["fair"]), int(event["seed"]))
    ok = planner.small_reshuffle(S)
    return {"ok": ok, "fair": S["fair"], "seed": S["seed"], "snapshot": planner.snapshot(S) if ok else None}
