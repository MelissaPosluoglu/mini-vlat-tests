"""Smoke test for the local Mini-VLAT API."""

import json
from urllib.request import Request, urlopen
from uuid import uuid4

BASE_URL = "http://localhost:8000"


def request(method, endpoint, payload=None):
    data = (
        json.dumps(payload).encode("utf-8")
        if payload is not None
        else None
    )

    req = Request(
        BASE_URL + endpoint,
        data=data,
        headers={"Content-Type": "application/json"},
        method=method,
    )

    with urlopen(req, timeout=15) as response:
        return json.load(response)


def main():
    participant = f"smoke-test-{uuid4().hex}"
    test_id = None

    try:
        session = request("POST", "/start", {
            "participantNumber": participant,
            "test_type": "A",
        })

        test_id = session["test_id"]
        print("[PASS] Session creation")

        answer = request("POST", "/answer", {
            "test_id": test_id,
            "question_id": "smoke-test",
            "selected_answer": "demo",
            "correct_answer": "demo",
            "is_correct": True,
            "time_taken": 5.0,
        })

        assert answer["status"] == "ok"
        print("[PASS] Answer storage")

        result = request("POST", "/finish", {
            "test_id": test_id,
        })

        assert result["status"] == "finished"
        assert result["score"] == 1
        assert result["total_time"] == 5.0
        print("[PASS] Score and completion time")

        results = request("GET", "/results/A")

        assert any(
            row["_id"] == test_id for row in results
        )
        print("[PASS] Results retrieval")

        feedback = request("POST", "/feedback", {
            "test_id": test_id,
            "test_type": "A",
            "difficulty": 3,
            "mental_load": 3,
            "stress": 2,
            "confidence": 4,
            "strategy_change": 2,
        })

        assert feedback["status"] == "saved"

        saved = request(
            "GET", f"/feedback/test/{test_id}"
        )

        assert saved["status"] == "ok"
        print("[PASS] Feedback storage and retrieval")

    finally:
        if test_id is not None:
            request("DELETE", f"/delete/{participant}")
            print("[PASS] Synthetic test data removed")

    print("\nAll smoke tests passed.")


if __name__ == "__main__":
    main()