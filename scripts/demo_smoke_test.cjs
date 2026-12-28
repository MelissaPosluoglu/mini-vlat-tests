"use strict";
const assert = require("node:assert/strict");
const values = new Map();
globalThis.sessionStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
};
require("../demo/demo-api.js");
async function request(path, method = "GET", body) {
    const response = await demoFetch("https://demo.invalid" + path, {
        method, body: body ? JSON.stringify(body) : undefined
    });
    assert.ok(response.ok, await response.clone().text());
    return response.json();
}
(async () => {
    for (const type of "ABCD") {
        const {test_id} = await request("/start", "POST", {test_type: type, participantNumber: "discarded"});
        for (const id of ["treemap", "histogram", "100stacked", "map"])
            await request("/answer", "POST", {test_id, question_id: id, selected_answer: "Yes", correct_answer: "Yes", is_correct: true, time_taken: 2});
        const result = await request("/finish", "POST", {test_id});
        assert.equal(result.score, 4);
        assert.equal(result.total_time, 8);
        const rows = await request("/results/" + type);
        assert.equal(rows.length, 1);
        assert.match(rows[0].participantNumber, /^demo-/);
        await request("/feedback", "POST", {test_id, age: 99, open_feedback: "discarded", field_of_study: "discarded", difficulty: 3});
        const {feedback} = await request("/feedback/test/" + test_id);
        assert.equal(feedback.age, 30);
        assert.equal(feedback.difficulty, 3);
        assert.notEqual(feedback.open_feedback, "discarded");
        assert.notEqual(feedback.field_of_study, "discarded");
        await request("/participant/" + test_id + "?participantNumber=demo-example", "PATCH");
        await request("/delete/demo-example", "DELETE");
        assert.equal((await request("/results/" + type)).length, 0);
    }
    console.log("PASS: Demo sessions, responses, scores, feedback, rename and deletion across A-D.");
})().catch(err => {console.error(err); process.exit(1);});
