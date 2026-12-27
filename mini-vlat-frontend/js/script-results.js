"use strict";

const API_BASE = "http://localhost:8000";
const conditions = ["A", "B", "C", "D"];
const byId = id => document.getElementById(id);

function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = String(value);
    return node;
}

function formatTime(value) {
    return value !== null && value !== undefined && Number.isFinite(Number(value))
        ? Number(value).toFixed(1) + " s" : "—";
}

function button(label, className, callback) {
    const node = element("button", className, label);
    node.type = "button";
    node.addEventListener("click", callback);
    return node;
}

function renderParticipant(entry) {
    const box = element("div", "participant-controls");
    const name = element("span", "participant-name", entry.participantNumber ?? "—");
    const input = element("input", "edit-input");
    input.type = "text";
    input.value = entry.participantNumber ?? "";
    input.setAttribute("aria-label", "Participant ID");
    const edit = button("Edit", "edit-btn", () => toggle(true));
    const cancel = button("Cancel", "cancel-btn", () => {
        input.value = entry.participantNumber ?? "";
        toggle(false);
    });
    const save = button("Save", "save-btn", async () => {
        const newName = input.value.trim();
        if (!newName) {
            alert("Enter a participant ID.");
            return;
        }
        input.disabled = save.disabled = cancel.disabled = true;
        try {
            const response = await fetch(
                `${API_BASE}/participant/${encodeURIComponent(entry._id)}?participantNumber=${encodeURIComponent(newName)}`,
                { method: "PATCH" }
            );
            if (!response.ok) throw new Error("Update failed.");
            entry.participantNumber = newName;
            name.textContent = newName;
            toggle(false);
        } catch {
            alert("The participant ID could not be saved.");
        } finally {
            input.disabled = save.disabled = cancel.disabled = false;
        }
    });
    function toggle(editing) {
        name.hidden = edit.hidden = editing;
        input.hidden = save.hidden = cancel.hidden = !editing;
        if (editing) input.focus();
    }
    input.addEventListener("keydown", event => {
        if (event.key === "Enter") save.click();
        if (event.key === "Escape") cancel.click();
    });
    box.append(name, edit, input, save, cancel);
    toggle(false);
    return box;
}

function renderResponses(answers) {
    const container = element("div");
    const details = element("div", "answer-box");
    details.hidden = true;
    const list = element("ul", "answer-list");
    for (const answer of answers) {
        const correctness = answer.is_correct === true ? "Correct"
            : answer.is_correct === false ? "Incorrect" : "Not graded";
        list.append(element("li", "", `${answer.question_id ?? "Question"} · ${formatTime(answer.time_taken)} · ${correctness}`));
    }
    details.append(list);
    const toggle = button(answers.length ? `View ${answers.length} responses ▾` : "No responses",
        "answers-btn", () => {
            details.hidden = !details.hidden;
            toggle.setAttribute("aria-expanded", String(!details.hidden));
            toggle.textContent = (details.hidden ? "View" : "Hide") + ` ${answers.length} responses ` + (details.hidden ? "▾" : "▴");
        });
    toggle.setAttribute("aria-expanded", "false");
    toggle.disabled = !answers.length;
    container.append(toggle, details);
    return container;
}

function renderRow(entry, condition) {
    const row = element("tr");
    const participant = element("td");
    participant.append(renderParticipant(entry));
    const score = element("td");
    score.append(element("span", "score-badge", entry.score ?? "—"));
    const responses = element("td");
    responses.append(renderResponses(Array.isArray(entry.answers) ? entry.answers : []));
    const feedback = element("td");
    feedback.append(button("View feedback", "feedback-btn", () => {
        window.location.href = `feedback-view.html?test_id=${encodeURIComponent(entry._id)}&test_type=${encodeURIComponent(condition)}`;
    }));
    row.append(participant, element("td", "", formatTime(entry.total_time)), score, responses, feedback);
    return row;
}

function emptyRow(tbody, message) {
    const row = element("tr");
    const cell = element("td", "empty-row", message);
    cell.colSpan = 5;
    row.append(cell);
    tbody.replaceChildren(row);
}

async function loadResults(condition) {
    const tbody = document.querySelector(`#table${condition} tbody`);
    const count = byId(`count${condition}`);
    try {
        const response = await fetch(`${API_BASE}/results/${condition}`);
        if (!response.ok) throw new Error("Request failed");
        const entries = await response.json();
        if (!Array.isArray(entries)) throw new Error("Unexpected data");
        count.textContent = `${entries.length} ${entries.length === 1 ? "session" : "sessions"}`;
        if (!entries.length) emptyRow(tbody, "No saved sessions for this condition.");
        else tbody.replaceChildren(...entries.map(entry => renderRow(entry, condition)));
        return entries;
    } catch {
        count.textContent = "Unavailable";
        emptyRow(tbody, "Unable to load sessions. Check the backend connection.");
        return null;
    }
}

async function refreshResults() {
    byId("totalSessions").textContent = "—";
    byId("finishedSessions").textContent = "—";
    byId("resultsStatus").textContent = "Loading saved test sessions…";
    const results = await Promise.all(conditions.map(loadResults));
    if (results.every(Array.isArray)) {
        const entries = results.flat();
        byId("totalSessions").textContent = entries.length;
        byId("finishedSessions").textContent = entries.filter(entry =>
            entry.score !== null && entry.score !== undefined &&
            entry.total_time !== null && entry.total_time !== undefined
        ).length;
        byId("resultsStatus").textContent = "";
    } else {
        byId("resultsStatus").textContent = "Some results could not be loaded. Summary totals are unavailable.";
    }
}

byId("deleteForm").addEventListener("submit", async event => {
    event.preventDefault();
    const input = byId("deleteInput");
    const participant = input.value.trim();
    if (!participant) return;
    if (["undefined", "null", "None"].includes(participant)) {
        alert("This is a reserved backend cleanup value, not an exact participant ID.");
        return;
    }
    if (!confirm(`Delete all saved test sessions and feedback for participant "${participant}"? This cannot be undone.`)) return;
    const submit = event.currentTarget.querySelector("button[type=submit]");
    submit.disabled = true;
    try {
        const response = await fetch(`${API_BASE}/delete/${encodeURIComponent(participant)}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Delete failed");
        input.value = "";
        await refreshResults();
        const status = byId("resultsStatus");
        status.textContent = `Deletion request completed for participant "${participant}".${status.textContent ? " " + status.textContent : ""}`;
    } catch {
        alert("The participant could not be deleted. Check the participant ID and backend connection.");
    } finally {
        submit.disabled = false;
    }
});

refreshResults();
