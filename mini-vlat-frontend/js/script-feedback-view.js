"use strict";

const API_BASE = "http://localhost:8000";
const params = new URLSearchParams(location.search);
const testId = params.get("test_id");
const validTypes = ["A", "B", "C", "D"];
let testType = validTypes.includes(params.get("test_type")) ? params.get("test_type") : "A";

const groups = [
    ["Demographic information", [["Age", "age"], ["Gender", "gender"], ["Field of study / profession", "field_of_study"]]],
    ["Difficulty & cognitive load", [["Overall difficulty", "difficulty"], ["Mental workload", "mental_load"], ["Stress level", "stress"], ["Time pressure", "temporal_demand"], ["Physical demand", "physical_demand"]]],
    ["Understanding & confidence", [["Task understanding", "task_understanding"], ["Chart design", "diagram_quality"], ["Confidence", "confidence"], ["Strategy change", "strategy_change"]]],
    ["Vision", [["Visual impairment", "vision_issue"], ["Type of impairment", "vision_type"], ["Visual aid", "vision_aid"]]],
    ["Test environment", [["Eye-tracking issues", "eye_tracking_issue"], ["Distraction", "distraction"], ["Fatigue", "fatigue"], ["Time of day", "test_time"]]],
    ["Prior experience", [["Visualization experience", "visualization_experience"], ["Previous test experience", "viz_test_experience"]]],
    ["Open feedback", [["Comments", "open_feedback"]]]
];

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
}

const content = document.getElementById("feedback-content");
const title = document.getElementById("feedback-title");
const subtitle = document.getElementById("feedback-subtitle");
const action = document.getElementById("edit-feedback");

function enableAction(label) {
    action.textContent = label;
    action.href = `feedback.html?test_id=${encodeURIComponent(testId)}&test_type=${encodeURIComponent(testType)}`;
    action.hidden = false;
}

function showMissing() {
    subtitle.textContent = `Test ${testType} · Study questionnaire`;
    content.replaceChildren(el("p", "feedback-message", "No feedback has been submitted for this session."));
    enableAction("Complete feedback");
}

function renderFeedback(data) {
    if (validTypes.includes(data.test_type)) testType = data.test_type;
    title.textContent = `Feedback for participant ${data.participantNumber ?? "—"}`;
    subtitle.textContent = `Test ${testType} · Study questionnaire responses`;
    const grid = el("div", "feedback-grid");
    for (const [heading, fields] of groups) {
        const panel = el("section", "feedback-panel");
        panel.append(el("h2", "", heading));
        const values = el("dl");
        for (const [label, key] of fields) {
            const value = data[key];
            values.append(el("dt", "", label), el("dd", "", value === null || value === undefined || value === "" ? "—" : value));
        }
        panel.append(values);
        grid.append(panel);
    }
    content.replaceChildren(grid);
    enableAction("Edit feedback");
}

async function loadFeedback() {
    if (!testId) {
        content.replaceChildren(el("p", "feedback-message", "No test session was selected. Return to the results page."));
        return;
    }
    try {
        const response = await fetch(`${API_BASE}/feedback/test/${encodeURIComponent(testId)}`);
        if (response.status === 404) return showMissing();
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        if (!data.feedback) return showMissing();
        renderFeedback(data.feedback);
    } catch {
        content.replaceChildren(el("p", "feedback-message", "Feedback could not be loaded. Check the backend connection."));
    }
}
loadFeedback();
