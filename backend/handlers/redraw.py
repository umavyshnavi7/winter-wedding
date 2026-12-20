"""Step Functions task 2 (only when no small reshuffle fits): redraw the whole plan with the late family included."""
import planner


def handler(event, context):
    S = planner.new_state(bool(event["fair"]), int(event["seed"]))
    planner.full_redraw(S)
    return {"ok": True, "snapshot": planner.snapshot(S)}
