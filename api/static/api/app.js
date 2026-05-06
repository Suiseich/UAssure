const endpoints = {
    attendanceView: "/api/attendance/view/",
    attendanceMark: "/api/attendance/mark/",
    gradeInput: "/api/grades/input/",
    gradePublish: (id) => `/api/grades/publish/${id}/`,
    gradeDelete: (id) => `/api/grades/delete/${id}/`,
    gradeUnpublished: "/api/grades/unpublished/",
    gradeView: "/api/grades/view/",
};

const attendanceRows = document.querySelector("#attendanceRows");
const gradeRows = document.querySelector("#gradeRows");
const unpublishedGradeRows = document.querySelector("#unpublishedGradeRows");
const toast = document.querySelector("#toast");
const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

function showToast(message, isError = false) {
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function getPayload(form) {
    return Object.fromEntries(new FormData(form).entries());
}

async function apiRequest(url, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...options.headers,
    };

    if (csrfToken && options.method && options.method !== "GET") {
        headers["X-CSRFToken"] = csrfToken;
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(body.detail || body.message || "Request failed");
    }

    return body;
}

function renderAttendance(records) {
    if (!attendanceRows) {
        return;
    }

    if (!records.length) {
        attendanceRows.innerHTML = `<tr><td colspan="4">No attendance records yet.</td></tr>`;
        return;
    }

    attendanceRows.innerHTML = records
        .slice()
        .reverse()
        .map((record) => `
            <tr>
                <td>${record.id}</td>
                <td>${record.student_id}</td>
                <td>${record.session_id}</td>
                <td><span class="badge ${record.status}">${record.status}</span></td>
            </tr>
        `)
        .join("");
}

function renderGrades(records) {
    if (!gradeRows) {
        return;
    }

    if (!records.length) {
        gradeRows.innerHTML = `<tr><td colspan="4">No published grades yet.</td></tr>`;
        return;
    }

    gradeRows.innerHTML = records
        .slice()
        .reverse()
        .map((record) => `
            <tr>
                <td>${record.id}</td>
                <td>${record.student_id}</td>
                <td>${record.course_id}</td>
                <td>${Number(record.score).toFixed(2)}</td>
            </tr>
        `)
        .join("");
}

function renderUnpublishedGrades(records) {
    if (!unpublishedGradeRows) {
        return;
    }

    if (!records.length) {
        unpublishedGradeRows.innerHTML = `<tr><td colspan="5">No grades waiting to be published.</td></tr>`;
        return;
    }

    unpublishedGradeRows.innerHTML = records
        .slice()
        .reverse()
        .map((record) => `
            <tr>
                <td>${record.id}</td>
                <td>${record.student_id}</td>
                <td>${record.course_id}</td>
                <td>${Number(record.score).toFixed(2)}</td>
                <td>
                    <div class="row-actions">
                    <button class="table-action publish" type="button" data-publish-id="${record.id}">
                        Publish
                    </button>
                        <button class="table-action remove" type="button" data-delete-id="${record.id}">
                            Remove
                        </button>
                    </div>
                </td>
            </tr>
        `)
        .join("");
}

async function refreshDashboard() {
    try {
        const requests = [];

        if (attendanceRows) {
            requests.push(apiRequest(endpoints.attendanceView).then(renderAttendance));
        }

        if (gradeRows) {
            requests.push(apiRequest(endpoints.gradeView).then(renderGrades));
        }

        if (unpublishedGradeRows) {
            requests.push(apiRequest(endpoints.gradeUnpublished).then(renderUnpublishedGrades));
        }

        await Promise.all(requests);
    } catch (error) {
        showToast(error.message, true);
    }
}

async function publishGrade(gradeId) {
    await apiRequest(endpoints.gradePublish(gradeId), { method: "POST" });
    showToast("Grade published.");
    refreshDashboard();
}

async function deleteUnpublishedGrade(gradeId) {
    await apiRequest(endpoints.gradeDelete(gradeId), { method: "DELETE" });
    showToast("Unpublished grade removed.");
    refreshDashboard();
}

const attendanceForm = document.querySelector("#attendanceForm");
if (attendanceForm) {
    attendanceForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;

        try {
            await apiRequest(endpoints.attendanceMark, {
                method: "POST",
                body: JSON.stringify(getPayload(form)),
            });

            form.reset();
            showToast("Attendance recorded.");
            refreshDashboard();
        } catch (error) {
            showToast(error.message, true);
        }
    });
}

const gradeForm = document.querySelector("#gradeForm");
if (gradeForm) {
    gradeForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;

        try {
            const result = await apiRequest(endpoints.gradeInput, {
                method: "POST",
                body: JSON.stringify(getPayload(form)),
            });

            form.reset();
            showToast(`Grade added. Publish grade ID ${result.id} when ready.`);
            refreshDashboard();
        } catch (error) {
            showToast(error.message, true);
        }
    });
}

const publishForm = document.querySelector("#publishForm");
if (publishForm) {
    publishForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { gradeId } = getPayload(form);

        try {
            await publishGrade(gradeId);
            form.reset();
        } catch (error) {
            showToast(error.message, true);
        }
    });
}

if (unpublishedGradeRows) {
    unpublishedGradeRows.addEventListener("click", async (event) => {
        const publishButton = event.target.closest("[data-publish-id]");
        const deleteButton = event.target.closest("[data-delete-id]");

        if (!publishButton && !deleteButton) {
            return;
        }

        try {
            if (publishButton) {
                await publishGrade(publishButton.dataset.publishId);
                return;
            }

            const shouldDelete = window.confirm("Remove this unpublished grade?");

            if (shouldDelete) {
                await deleteUnpublishedGrade(deleteButton.dataset.deleteId);
            }
        } catch (error) {
            showToast(error.message, true);
        }
    });
}

document.querySelectorAll("[data-tab-target]").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll("[data-tab-target]").forEach((item) => {
            item.classList.remove("active");
            item.setAttribute("aria-selected", "false");
        });

        document.querySelectorAll(".tab-panel").forEach((panel) => {
            panel.classList.remove("active");
            panel.hidden = true;
        });

        const panel = document.querySelector(`#${tab.dataset.tabTarget}`);
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        if (panel) {
            panel.hidden = false;
            panel.classList.add("active");
        }
    });
});

const refreshBtn = document.querySelector("#refreshBtn");
if (refreshBtn) {
    refreshBtn.addEventListener("click", refreshDashboard);
}

refreshDashboard();
