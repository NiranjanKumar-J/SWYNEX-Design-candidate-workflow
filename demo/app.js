let applications = [];
let selectedApplication = null;
let toastTimer;

const applicationTable =
    document.getElementById("applicationTable");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");

const roleFilter =
    document.getElementById("roleFilter");

const statusModal =
    document.getElementById("statusModal");

const statusForm =
    document.getElementById("statusForm");

const resetBtn =
    document.getElementById("resetBtn");

const newStatus =
    document.getElementById("newStatus");

const submitBtn =
    statusForm.querySelector('button[type="submit"]');


async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Request failed."
        );
    }

    return data;
}


async function loadDashboard() {
    try {
        const [records, stats] = await Promise.all([
            apiRequest("/api/applications"),
            apiRequest("/api/stats")
        ]);

        applications = records;

        document.getElementById("totalCount")
            .textContent = stats.total;

        document.getElementById("pendingCount")
            .textContent = stats.pending;

        document.getElementById("openCount")
            .textContent = stats.open;

        document.getElementById("closedCount")
            .textContent = stats.closed;

        renderApplications();

        return true;

    } catch (error) {
        applicationTable.replaceChildren();

        showEmptyState("Unable to load applications.");

        document.getElementById("recordCount")
            .textContent = "Data unavailable";

        showToast(error.message, "error");

        return false;
    }
}


function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
}


function showEmptyState(message) {
    const row = document.createElement("tr");
    const cell = createCell(message);

    cell.colSpan = 6;
    cell.className = "empty-state";

    row.appendChild(cell);
    applicationTable.appendChild(row);
}


function renderApplications() {
    const search = searchInput.value
        .trim()
        .toLowerCase();

    const status = statusFilter.value;
    const role = roleFilter.value;

    const filtered = applications.filter((app) => {
        const matchesSearch = app.application_id
            .toLowerCase()
            .includes(search);

        const matchesStatus =
            status === "all" || app.status === status;

        const matchesRole =
            role === "all" || app.reviewer_role === role;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesRole
        );
    });

    document.getElementById("recordCount")
        .textContent =
        `Showing ${filtered.length} of ` +
        `${applications.length} applications`;

    applicationTable.replaceChildren();

    if (filtered.length === 0) {
        showEmptyState("No matching applications found.");
        return;
    }

    filtered.forEach((app) => {
        const row = document.createElement("tr");

        row.appendChild(
            createCell(app.application_id)
        );

        row.appendChild(
            createCell(app.role)
        );

        row.appendChild(
            createCell(app.submitted_date)
        );

        const reviewerCell = document.createElement("td");
        const reviewerBadge = document.createElement("span");

        reviewerBadge.className =
            `role-badge ${app.reviewer_role}`;

        reviewerBadge.textContent = app.reviewer_role;

        reviewerCell.appendChild(reviewerBadge);
        row.appendChild(reviewerCell);

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            `status-badge ${app.status}`;

        statusBadge.textContent = app.status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        if (app.reviewer_role === "viewer") {
            const label = document.createElement("span");

            label.className = "read-only";
            label.textContent = "Read Only";

            actionCell.appendChild(label);

        } else if (app.status === "closed") {
            const label = document.createElement("span");

            label.className = "locked";
            label.textContent = "Locked";

            actionCell.appendChild(label);

        } else {
            const button = document.createElement("button");

            button.className = "action-btn";
            button.type = "button";
            button.textContent = "Manage";

            button.addEventListener("click", () => {
                openStatusModal(app);
            });

            actionCell.appendChild(button);
        }

        row.appendChild(actionCell);
        applicationTable.appendChild(row);
    });
}


function openStatusModal(application) {
    selectedApplication = application;

    document.getElementById("selectedId")
        .value = application.application_id;

    document.getElementById("currentStatus")
        .value = application.status;

    document.getElementById("selectedReviewer")
        .value = application.reviewer_role;

    newStatus.replaceChildren();

    const allowedStatuses =
        application.status === "pending"
            ? ["open", "closed"]
            : application.status === "open"
                ? ["closed"]
                : [];

    allowedStatuses.forEach((status) => {
        const option = document.createElement("option");

        option.value = status;
        option.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);

        newStatus.appendChild(option);
    });

    if (
        application.reviewer_role !== "recruiter" ||
        allowedStatuses.length === 0
    ) {
        showToast("Status update not permitted.", "error");
        selectedApplication = null;
        return;
    }

    statusModal.showModal();
}


function closeStatusModal() {
    statusModal.close();
    selectedApplication = null;
}


statusForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!selectedApplication) return;

    const applicationId =
        selectedApplication.application_id;

    submitBtn.disabled = true;
    resetBtn.disabled = true;

    try {
        const result = await apiRequest(
            `/api/applications/` +
            `${encodeURIComponent(applicationId)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus.value
                })
            }
        );

        closeStatusModal();

        const refreshed = await loadDashboard();

        if (refreshed) {
            showToast(result.message, "success");
        }

    } catch (error) {
        showToast(error.message, "error");

    } finally {
        submitBtn.disabled = false;
        resetBtn.disabled = false;
    }
});


resetBtn.addEventListener("click", async () => {
    const confirmed = window.confirm(
        "Reset all applications to their original states?"
    );

    if (!confirmed) return;

    resetBtn.disabled = true;

    try {
        const result = await apiRequest("/api/reset", {
            method: "POST"
        });

        searchInput.value = "";
        statusFilter.value = "all";
        roleFilter.value = "all";

        const refreshed = await loadDashboard();

        if (refreshed) {
            showToast(result.message, "success");
        }

    } catch (error) {
        showToast(error.message, "error");

    } finally {
        resetBtn.disabled = false;
    }
});


function showToast(message, type = "success") {
    const toast = document.getElementById("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 4000);
}


searchInput.addEventListener(
    "input",
    renderApplications
);

statusFilter.addEventListener(
    "change",
    renderApplications
);

roleFilter.addEventListener(
    "change",
    renderApplications
);


document.getElementById("closeModal")
    .addEventListener("click", closeStatusModal);

document.getElementById("cancelBtn")
    .addEventListener("click", closeStatusModal);

statusModal.addEventListener("close", () => {
    selectedApplication = null;
});


loadDashboard();
