# Mini-VLAT Research Platform

An interactive research platform for investigating visualization literacy, visual attention, and the effects of time pressure and immediate feedback on task performance.

[![Live Demo](https://img.shields.io/badge/Live-Demo-492335)](https://melissaposluoglu.github.io/mini-vlat-tests/)

The public demo uses four original illustrative tasks per condition and browser-local session storage. The full research platform is available via Docker Compose.

![Python](https://img.shields.io/badge/Python-3.11-3776AB)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)


## Overview

Mini-VLAT Research Platform is a full-stack web application developed in the context of an academic eye-tracking research project at the University of Stuttgart.

The platform implements four experimental variants of the Mini Visualization Literacy Assessment Test (Mini-VLAT), enabling comparisons between different timing and feedback conditions.

It provides an interactive assessment interface, persistent session storage, participant management, and structured post-assessment questionnaires.

## Key Features

- Four experimental assessment conditions
- Twelve visualization literacy tasks per assessment
- Timed and untimed test execution
- Immediate correctness feedback in selected conditions
- Question-level response time tracking
- Automated score calculation
- Persistent session and questionnaire storage
- Research results dashboard
- Participant management
- Containerized deployment
- Automated API smoke tests
- Custom research-oriented interface

## Experimental Conditions

| Condition | Time Limit | Immediate Feedback |
|-----------|------------|--------------------|
| Test A | Yes | No |
| Test B | Yes | Yes |
| Test C | No | Yes |
| Test D | No | No |

All four conditions use the same underlying set of visualization literacy tasks.

This experimental structure supports investigation of the relationship between time pressure, feedback, and visualization comprehension.

## System Architecture

```mermaid
flowchart LR
    U[Participant or Researcher] --> F[Frontend - Nginx]
    F --> A[FastAPI REST API]
    A --> M[(MongoDB)]
    S[API Smoke Tests] --> A

    subgraph Docker Compose
        F
        A
        M
    end
```

The application separates presentation, application logic, and persistent data storage into independently containerized services.

## Assessment Workflow

```mermaid
flowchart TD
    A[Select Test Condition] --> B[Initialize Session]
    B --> C[Complete Visualization Tasks]
    C --> D[Store Responses and Response Times]
    D --> E[Calculate Final Score]
    E --> F[Complete Feedback Questionnaire]
    F --> G[Review Research Results]
```

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | HTML5, CSS3, JavaScript |
| Web Server | Nginx |
| Backend | Python 3.11, FastAPI, Uvicorn |
| Data Validation | Pydantic |
| Database | MongoDB |
| Deployment | Docker, Docker Compose |
| Testing | Python API smoke tests |
| Version Control | Git, GitHub |

## Repository Structure

```text
mini-vlat-tests/
|-- .github/
|   `-- workflows/
|       `-- pages-demo.yml
|-- demo/
|   |-- charts/
|   |-- core-questions.js
|   |-- demo-api.js
|   |-- demo.css
|   `-- README.md
|-- docs/
|   |-- images/
|   `-- api.md
|-- mini-vlat-backend/
|   |-- backend/
|   |   |-- main.py
|   |   |-- models.py
|   |   `-- database.py
|   |-- Dockerfile
|   `-- requirements.txt
|-- mini-vlat-frontend/
|   |-- css/
|   |-- html/
|   |-- images/
|   |-- js/
|   `-- index.html
|-- scripts/
|   |-- build_demo.py
|   |-- demo_smoke_test.cjs
|   `-- smoke_test.py
|-- docker-compose.yml
`-- README.md
```

## Getting Started

### Prerequisites

- Git
- Docker with Docker Compose
- Modern web browser
- Python 3.11 for local smoke tests

### Installation

Clone the repository:

```bash
git clone https://github.com/MelissaPosluoglu/mini-vlat-tests.git
cd mini-vlat-tests
```

Start the application:

```bash
docker compose up -d --build
```

### Local Services

| Service | Address |
|---------|---------|
| Research Platform | http://localhost:8090 |
| REST API | http://localhost:8000 |
| Interactive API Documentation | http://localhost:8000/docs |

Stop the application:

```bash
docker compose down
```

MongoDB data persists in a Docker volume.

## API Documentation

The FastAPI backend exposes endpoints for session initialization, answer storage, score calculation, participant management, and questionnaire handling.

See the [API documentation](docs/api.md) for the endpoint overview.

Interactive OpenAPI documentation is available at:

http://localhost:8000/docs

## Testing

Run the automated API smoke tests against the running local application:

```bash
python scripts/smoke_test.py
```

The smoke tests verify:

- Session creation
- Answer storage
- Score and completion time calculation
- Results retrieval
- Feedback storage and retrieval
- Synthetic test data cleanup

## Research Context

The platform was developed to support investigation of:

- Visualization literacy
- Visual attention and gaze patterns
- Time pressure in visual decision-making
- Cognitive workload
- Immediate feedback and strategy adaptation

The companion repository contains the eye-tracking analysis and statistical evaluation:

[Eye-Tracking & Visualization Literacy](https://github.com/MelissaPosluoglu/eye-tracking-visualization-literacy)

## Research Reference

Pandey, S., & Ottley, A. (2023).

Mini-VLAT: A Short and Effective Measure of Visualization Literacy.

Computer Graphics Forum.

https://doi.org/10.1111/cgf.14809

## Research Integrity and Limitations

This repository presents a portfolio-oriented revision of the original academic group project.

The redesigned interface has not been independently validated as equivalent to the original experimental interface. Changes in presentation may influence visual attention and gaze behavior.

The application records assessment responses and timing information. Dedicated eye-tracking hardware and external analysis workflows are required for gaze data collection and evaluation.

The current deployment is intended for local research demonstrations using synthetic participant data. Public deployment requires additional access controls and data protection measures.

## Acknowledgments

Developed in the context of an academic research project at the University of Stuttgart.

The original Mini-VLAT assessment and its scientific foundations are credited to the respective researchers. Contributions to the original group project are preserved in the repository history.

## Application Preview

![Application screenshot](docs/images/homepage.png)

![Application screenshot](docs/images/timed-assessment.png)

![Application screenshot](docs/images/instant-feedback.png)

![Application screenshot](docs/images/results-dashboard.png)

![Application screenshot](docs/images/feedback-questionnaire.png)
