"""Local dev server (FastAPI). Same stateless API as the AWS Lambda version; late RSVP runs in-process instead of Step Functions."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import planner

app = FastAPI(title="HearthSeat API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class Mode(BaseModel):
    fair: bool = False
    seed: int = 1


@app.get("/api/plan")
def plan(): return planner.snapshot(planner.new_state())


@app.post("/api/reset")
@app.post("/api/mode")
def mode(body: Mode = Mode()): return planner.snapshot(planner.new_state(body.fair, body.seed))


@app.post("/api/late-rsvp")
def late_rsvp(body: Mode = Mode()):
    S = planner.new_state(body.fair, body.seed); planner.late_rsvp(S); return planner.snapshot(S)
