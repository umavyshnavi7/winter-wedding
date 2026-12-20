# HearthSeat

React (Vite) frontend + Python (FastAPI) backend for seating 400 guests at a winter wedding.

## Run locally
Backend (port 8000):

    cd backend && pip install -r requirements-local.txt && uvicorn main:app --reload --port 8000

Frontend (port 5173, proxies /api to the backend):

    cd frontend && npm install && npm run dev

Open http://localhost:5173

## Run on AWS
Architecture: **Amplify** hosts the React frontend, **API Gateway (HTTP API) + Lambda** serve the API, and a **Step Functions (Express)** workflow runs the late-RSVP replan:

    Browser -> Amplify (frontend/) -> API Gateway -> ApiFunction (Lambda)
                                                      |- /api/plan, /api/reset, /api/mode   answered directly
                                                      '- /api/late-rsvp -> Step Functions
                                                            SmallReshuffle (Lambda) -> fits? -> ReturnPlan
                                                                                    '-> FullRedraw (Lambda) -> ReturnPlan

The API is stateless: each request carries `{fair, seed}` and the plan is rebuilt from it (same input, same plan), so no database is needed.

1. Install the AWS CLI and AWS SAM CLI, then sign in (`aws configure`).
2. Deploy the backend from the repo root:

       sam build
       sam deploy --guided

   Copy the `ApiUrl` output (looks like `https://abc123.execute-api.eu-west-1.amazonaws.com`).
3. In the AWS console open **Amplify -> Create new app -> GitHub**, pick this repo and branch. Amplify reads `amplify.yml` (monorepo, app root `frontend`).
4. In Amplify **Environment variables** add `VITE_API_URL` = the `ApiUrl` value (no trailing slash), then redeploy.
5. Optional: redeploy the backend with `AllowedOrigin` set to your Amplify URL so only your site can call the API:

       sam deploy --parameter-overrides AllowedOrigin=https://main.xxxx.amplifyapp.com

## Flow
Home with the planner dashboard (couple holding hands, wedding planner, seating plan, late RSVP) -> Start a drill -> lobby -> the 3D seating animation (frontend/public/animation.html): every family wants the same warm tables, three plans are tried (two fail the rules, one works), guests are seated, then a late RSVP is absorbed with the smallest reshuffle. Every group waits at the door and sits at whichever table you click. Use Move a group to swap families between tables.

## Dinner
Click Dinner (only after everyone is seated). The dining room beside the hall has 21 tables (210 seats, half of the hall). Dinner runs in waves:
1. Guests from the draught tables sit and eat first.
2. Families from the warmest ordinary tables go to dinner next. As they leave, the draught guests take those warm hall seats (never the grandparents', wheelchair or uncle tables). After eating, those families take the draught tables in exchange.
3. The remaining warm groups follow in batches that fit the room. Grandparents are served where they sit.

Dining rules: wheelchair families sit at the wide middle-column tables with one extra place each, and the two uncles sit on opposite sides. Click a dining table for each group, or press Auto-seat dinner.

## API
GET /api/plan, POST /api/reset, POST /api/mode, POST /api/late-rsvp (the last three take `{"fair":false,"seed":1}`)

## Fair mode
POST /api/mode {"fair":true,"seed":1} seats ordinary families by a seeded lottery (fairest of 40 valid draws). The dashboard shows the warmth gap between big and small families.
# winter-wedding
