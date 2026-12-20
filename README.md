# HearthSeat

React frontend + Python (FastAPI) backend for seating 400 guests at a winter wedding.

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

# Shaadi Seating Solver 🎉

## Automated Wedding Guest Seating Management System

### 1. Project Overview

Shaadi Seating Solver is an automated wedding seating management application designed to organize seating arrangements for approximately 400 guests at a winter wedding.

The system uses predefined seating rules and algorithms to allocate guests to suitable tables while considering accessibility, family conflicts, seating preferences, and last-minute RSVP changes.

### 2. Problem Statement

Arranging seating for 400 wedding guests is challenging because:

- Grandparents need seats away from cold drafts.
- Wheelchair users require accessible seating and sufficient movement space.
- Two specific family members must be seated at separate tables.
- Guests prefer warm and comfortable tables.
- Last-minute RSVP changes can disturb existing seating arrangements.

Manual seating arrangements are time-consuming and difficult to maintain.

### 3. Proposed Solution

Shaadi Seating Solver automates the seating arrangement process using predefined constraints and algorithms.

The application will:

1. Collect guest details and preferences.
2. Automatically allocate guests to suitable tables.
3. Prioritize elderly guests.
4. Reserve accessible spaces for wheelchair users.
5. Keep specified guests at separate tables.
6. Update seating arrangements when RSVP changes occur.
7. Display the final seating chart.

### 4. Key Features

- Automated guest allocation.
- Table capacity management.
- Elderly guest seating priority.
- Wheelchair accessibility.
- Family conflict management.
- Last-minute RSVP updates.
- Interactive seating chart.
- Seating arrangement validation.

### 5. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Frontend development server and build tool |
| Python | Backend programming |
| FastAPI | Backend API development |
| AWS Amplify | Frontend hosting and deployment |
| AWS Lambda | Executes backend seating functions |
| AWS Step Functions | Coordinates the seating workflow |
| Database | Stores guest and seating information |

### 6. System Architecture

```text
       ORGANIZER
           |
           v
      REACT + VITE
        FRONTEND
           |
           v
        FASTAPI
        BACKEND
           |
           v
    AWS STEP FUNCTIONS
           |
           v
       AWS LAMBDA
           |
           v
    SEATING ALGORITHM
           |
           v
    RULE VALIDATION
           |
           v
    OPTIMIZED SEATING
           |
           v
      REACT DISPLAY
```

### 7. AWS Services

**AWS Amplify**
- Hosts the React frontend.
- Deploys the application.

**AWS Lambda**
- Executes seating allocation logic.
- Processes guest information.
- Validates seating restrictions.
- Handles seating updates.

**AWS Step Functions**
- Coordinates backend operations.
- Manages the seating allocation workflow.
- Handles validation and reallocation.

### 8. Application Workflow

1. Organizer opens the application.
2. Guest information is entered through the React interface.
3. React sends guest details to the FastAPI backend.
4. FastAPI validates the incoming information.
5. Seating allocation workflow is triggered.
6. Lambda executes the seating algorithm.
7. The system checks seating restrictions and table capacity.
8. The updated seating plan is returned.
9. React displays the final seating chart.
10. When an RSVP changes, the system updates the seating arrangement.

### 9. Project Structure

```text
shaadi-seating-solver/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── GuestForm.jsx
│   │   │   ├── SeatingChart.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── seating_algorithm.py
│   ├── models.py
│   ├── validation.py
│   └── requirements.txt
│
├── README.md
└── .gitignore
```

### 10. Seating Constraints

| Constraint | Description |
|---|---|
| Guest capacity | Do not exceed table capacity |
| Grandparents | Place away from draughts |
| Wheelchair users | Provide accessible seating and pathways |
| Family conflicts | Keep specified guests at separate tables |
| Preferences | Consider warm and comfortable tables |
| RSVP changes | Update the seating arrangement |

### 11. Future Enhancements

- Drag-and-drop seating management.
- PDF seating chart generation.
- Email-based RSVP tracking.
- Real-time seating updates.
- Advanced constraint optimization.

### 12. Expected Outcome

A user-friendly and automated wedding seating application that efficiently manages 400 guests, respects seating restrictions, provides accessibility, and adjusts arrangements when last-minute RSVP changes occur.

### 13. Project Category

Cloud Computing | Web Application | Serverless Automation

**Frontend:** React + Vite

**Backend:** Python + FastAPI

**Cloud:** AWS Amplify + AWS Lambda + AWS Step Functions
