# REST API Documentation

## Overview

The backend uses FastAPI to manage assessment sessions, responses, scores, participants, and feedback questionnaires.

Local base URL:

```text
http://localhost:8000
```

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/start` | Initialize a test session |
| POST | `/answer` | Store or update an answer |
| POST | `/finish` | Finalize a session and calculate its score |
| GET | `/results/{test_type}` | Retrieve sessions for a test condition |
| POST | `/feedback` | Store or update questionnaire responses |
| GET | `/feedback/test/{test_id}` | Retrieve feedback for a specific session |
| GET | `/feedback/{participant_number}` | Retrieve participant feedback |
| PATCH | `/participant/{test_id}` | Update a participant identifier |
| DELETE | `/delete/{participant_number}` | Delete participant sessions and feedback |

## Session Lifecycle

1. Initialize a session using the selected test condition.
2. Store responses and response times.
3. Finalize the session.
4. Calculate the score and total response time.
5. Associate questionnaire feedback with the session ID.

## Data Model

Assessment sessions contain:

- Participant identifier
- Test condition
- Question identifiers
- Selected answers
- Correctness information
- Response times
- Total completion time
- Final score

Questionnaire feedback is stored separately and associated with the corresponding test session.

## Interactive Documentation

- Swagger UI: http://localhost:8000/docs
- OpenAPI schema: http://localhost:8000/openapi.json

## Security and Deployment Limitations

The existing API is designed for a controlled local environment.

Participant management endpoints require additional authorization before public deployment. The API also receives correctness information from the client, so scores must not be treated as tamper-resistant.

Use exclusively synthetic data in public demonstrations. Keep research data separate from demo infrastructure.
