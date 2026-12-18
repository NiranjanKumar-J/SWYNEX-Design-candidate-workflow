const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("csv-parse/sync");
const Ajv2020 = require("ajv/dist/2020");

const ROOT = path.resolve(__dirname, "..");

const schema = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "application-schema.json"),
    "utf8"
  )
);

const ajv = new Ajv2020({ allErrors: true });
const validate = ajv.compile(schema);

const transitionRules = parse(
  fs.readFileSync(
    path.join(__dirname, "state-transition-matrix.csv"),
    "utf8"
  ),
  {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true
  }
);

// Load supplied application records
function loadApplications() {
  return parse(
    fs.readFileSync(
      path.join(ROOT, "input", "practice-data.csv"),
      "utf8"
    ),
    {
      columns: true,
      skip_empty_lines: true,
      bom: true
    }
  );
}

// Validate application records
function validateApplications(records) {
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error("Application input is empty.");
  }

  const ids = new Set();

  for (const record of records) {
    if (!validate(record)) {
      throw new Error(ajv.errorsText(validate.errors));
    }

    if (ids.has(record.application_id)) {
      throw new Error("Duplicate application ID.");
    }

    ids.add(record.application_id);
  }

  return records.length;
}

// Check transition permissions
function canTransition(actor, currentStatus, nextStatus) {
  const rule = transitionRules.find(
    (item) =>
      item.actor === actor &&
      item.current_status === currentStatus &&
      item.next_status === nextStatus
  );

  return Boolean(rule && rule.permission === "allow");
}

// Update application state
function updateApplicationStatus(application, nextStatus) {
  if (!validate(application)) {
    throw new Error("Invalid application record.");
  }

  const actor = application.reviewer_role;

  if (!canTransition(actor, application.status, nextStatus)) {
    throw new Error("Unauthorized state transition.");
  }

  const updated = {
    ...application,
    status: nextStatus
  };

  if (!validate(updated)) {
    throw new Error("Invalid resulting application.");
  }

  return updated;
}

module.exports = {
  loadApplications,
  validateApplications,
  canTransition,
  updateApplicationStatus
};
