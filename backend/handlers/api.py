"""Lambda behind API Gateway (HTTP API). Plan/reset/mode are answered directly; late RSVP runs the Step Functions workflow."""
import json, os
import boto3
import planner

sfn = boto3.client("stepfunctions")
HEAD = {"Content-Type": "application/json"}


def reply(code, body): return {"statusCode": code, "headers": HEAD, "body": body if isinstance(body, str) else json.dumps(body)}


def handler(event, context):
    http = event["requestContext"]["http"]; method, path = http["method"], event["rawPath"]
    try: body = json.loads(event.get("body") or "{}")
    except ValueError: return reply(400, {"error": "Body must be JSON"})
    fair, seed = bool(body.get("fair", False)), int(body.get("seed", 1))

    if method == "GET" and path.endswith("/api/plan"):
        return reply(200, planner.snapshot(planner.new_state()))
    if method == "POST" and (path.endswith("/api/reset") or path.endswith("/api/mode")):
        return reply(200, planner.snapshot(planner.new_state(fair, seed)))
    if method == "POST" and path.endswith("/api/late-rsvp"):
        run = sfn.start_sync_execution(stateMachineArn=os.environ["STATE_MACHINE_ARN"], input=json.dumps({"fair": fair, "seed": seed}))
        if run["status"] != "SUCCEEDED": return reply(502, {"error": "Replan workflow failed", "status": run["status"], "cause": run.get("cause", "")})
        return reply(200, run["output"])
    return reply(404, {"error": "Not found"})
