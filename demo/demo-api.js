/* Browser-only simulation. No research server, personal data or network requests. */
(function () {
    "use strict";
    const prefix = "mini-vlat-portfolio-demo:";
    const storage = {
        getItem(key) { return sessionStorage.getItem(prefix + key); },
        setItem(key, value) { sessionStorage.setItem(prefix + key, String(value)); },
        removeItem(key) { sessionStorage.removeItem(prefix + key); }
    };
    globalThis.demoStorage = storage;
    const validTypes = ["A", "B", "C", "D"];
    const read = () => JSON.parse(storage.getItem("sessions") || "[]");
    const write = data => storage.setItem("sessions", JSON.stringify(data));
    const reply = (data, status = 200) => new Response(JSON.stringify(data), {
        status, headers: {"Content-Type": "application/json"}
    });
    const error = (message, status = 400) => reply({detail: message}, status);
    const scaleKeys = ["difficulty","mental_load","stress","temporal_demand","physical_demand","confidence","task_understanding","diagram_quality","strategy_change","eye_tracking_issue","distraction","fatigue","visualization_experience","viz_test_experience"];
    globalThis.demoFetch = async function (input, options = {}) {
        try {
            const url = new URL(input);
            if (url.origin !== "https://demo.invalid") return error("Not a demo endpoint", 404);
            const method = (options.method || "GET").toUpperCase();
            const p = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
            const rows = read();
            const body = options.body ? JSON.parse(options.body) : {};
            const session = rows.find(row => row._id === body.test_id);
            if (method === "POST" && p[0] === "start") {
                if (!validTypes.includes(body.test_type)) return error("Unknown condition");
                const n = Number(storage.getItem("counter") || 0) + 1;
                storage.setItem("counter", n);
                const id = "demo-session-" + n;
                rows.push({_id:id, participantNumber:"demo-" + n, test_type:body.test_type, answers:[], total_time:null, score:null, feedback:null});
                write(rows);
                return reply({test_id:id});
            }
            if (method === "POST" && p[0] === "answer" && session) {
                if (!["treemap","histogram","100stacked","map"].includes(body.question_id)) return error("Unknown question");
                const answer = {question_id:body.question_id, selected_answer:String(body.selected_answer), correct_answer:String(body.correct_answer), is_correct:body.is_correct === true, time_taken:Math.max(0, Number(body.time_taken) || 0)};
                session.answers = session.answers.filter(a => a.question_id !== answer.question_id);
                session.answers.push(answer);
                write(rows);
                return reply({status:"ok"});
            }
            if (method === "POST" && p[0] === "finish" && session) {
                session.score = session.answers.filter(a => a.is_correct).length;
                session.total_time = session.answers.reduce((sum,a) => sum + a.time_taken, 0);
                write(rows);
                return reply({status:"finished", score:session.score,total_time:session.total_time});
            }
            if (method === "GET" && p[0] === "results" && validTypes.includes(p[1])) {
                return reply(rows.filter(r => r.test_type === p[1]).map(({feedback,...row}) => row));
            }
            if (method === "POST" && p[0] === "feedback" && session) {
                // Keep only example data and ratings. Never persist free text or entered demographics.
                const ratings = Object.fromEntries(scaleKeys.map(k => [k, Number.isInteger(body[k]) && body[k] >= 1 && body[k] <= 5 ? body[k] : null]));
                session.feedback = { ...ratings, test_type:session.test_type, participantNumber:session.participantNumber, age:30, gender:"no_answer", field_of_study:"Demo example", vision_issue:"no", vision_type:null, vision_aid:"none", test_time:"morning", open_feedback:"Synthetic demonstration only."};
                write(rows);
                return reply({status:"saved"});
            }
            if (method === "GET" && p[0] === "feedback" && p[1] === "test") {
                return reply({feedback:rows.find(r => r._id === p[2])?.feedback || null});
            }
            if (method === "GET" && p[0] === "feedback") {
                return reply({feedback:rows.filter(r => r.participantNumber === p[1] && r.feedback).map(r => r.feedback)});
            }
            if (method === "PATCH" && p[0] === "participant") {
                const row = rows.find(r => r._id === p[1]);
                if (!row) return error("Session not found", 404);
                const alias = url.searchParams.get("participantNumber") || "";
                if (!/^demo-[a-zA-Z0-9-]{1,24}$/.test(alias)) return error("Use a fictional ID starting with demo-.");
                row.participantNumber = alias;
                if (row.feedback) row.feedback.participantNumber = alias;
                write(rows);
                return reply({status:"updated",participantNumber:alias});
            }
            if (method === "DELETE" && p[0] === "delete") {
                write(rows.filter(r => r.participantNumber !== p[1]));
                return reply({status:"deleted"});
            }
            return error("Demo endpoint or session not found", 404);
        } catch { return error("Demo request failed."); }
    };
    if (typeof document !== "undefined") {
        const home = new URL("../index.html", document.currentScript.src).href;
        document.addEventListener("DOMContentLoaded", () => {
            const notice = document.createElement("aside");
            notice.className = "demo-notice";
            const msg = document.createElement("span");
            msg.textContent = "PORTFOLIO DEMO · Original illustrative tasks. Fictional data only. Results stay in this browser tab.";
            const link = document.createElement("a");
            link.href = home;
            link.textContent = "Demo home";
            const clear = document.createElement("button");
            clear.type = "button";
            clear.textContent = "Reset demo";
            clear.addEventListener("click", () => {
                if (!confirm("Clear all demo sessions in this tab?")) return;
                for(let i=sessionStorage.length-1;i>=0;i--) {
                    const key = sessionStorage.key(i);
                    if (key && key.startsWith(prefix)) sessionStorage.removeItem(key);
                }
                location.href = home;
            });
            notice.append(msg,link,clear);
            document.body.prepend(notice);
            if (document.getElementById("feedbackForm")) {
                const hint = document.createElement("p");
                hint.textContent = "Use fictional responses only. Entered demographics and free text are replaced with example values when saved.";
                hint.style.fontWeight = "bold";
                const form = document.getElementById("feedbackForm");
                form.prepend(hint);
                for(const [id,value] of [["age","30"],["gender","no_answer"],["field_of_study","Demo example"],["open_feedback","Synthetic demonstration only."]]) {
                    const field = document.getElementById(id);
                    field.value = value;
                    if (id === "gender") field.disabled = true;
                    else field.readOnly = true;
                }
            }
        });
    }
})();
