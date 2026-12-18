const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parse } = require("csv-parse/sync");
const { stringify } = require("csv-stringify/sync");

const {
    loadApplications,
    validateApplications,
    canTransition,
    updateApplicationStatus
} = require("../workflow/workflow-engine");

const ROOT = path.resolve(__dirname, "..");

const INPUT = path.join(ROOT, "input");
const OUTPUT = path.join(ROOT, "output");
const EVIDENCE = path.join(ROOT, "evidence");

fs.mkdirSync(OUTPUT, { recursive: true });
fs.mkdirSync(EVIDENCE, { recursive: true });

const results = [];
const logs = [];


function runTest(id, name, expected, testFunction) {
    let observed;
    let status;

    try {
        observed = testFunction();
        status = "PASS";

    } catch (error) {
        observed = error.message;
        status = "FAIL";
    }

    results.push({
        test_id: id,
        test_case: name,
        expected: expected,
        observed: observed,
        pass_fail: status,
        evidence: "evidence/validation-log.txt"
    });

    const message = `${id}: ${status} - ${observed}`;

    logs.push(message);
    console.log(message);
}


runTest(
    "T01",
    "Normal input",
    "24 valid matching application records",
    () => {
        const records = loadApplications();

        const mockRecords = JSON.parse(
            fs.readFileSync(
                path.join(INPUT, "mock-input.json"),
                "utf8"
            )
        );

        const count = validateApplications(records);

        assert.equal(count, 24);
        assert.deepEqual(records, mockRecords);

        return `${count} valid records. CSV and JSON match.`;
    }
);


runTest(
    "T02",
    "Missing or empty input",
    "Empty application input must be rejected",
    () => {
        assert.throws(
            () => validateApplications([]),
            /empty/i
        );

        return "Empty application input rejected.";
    }
);


runTest(
    "T03",
    "Constraint violation",
    "Viewer denied and recruiter permitted",
    () => {
        const records = loadApplications();

        const viewer = records.find(
            (record) =>
                record.reviewer_role === "viewer" &&
                record.status === "pending"
        );

        const recruiter = records.find(
            (record) =>
                record.reviewer_role === "recruiter" &&
                record.status === "pending"
        );

        assert.ok(viewer);
        assert.ok(recruiter);

        assert.throws(
            () => updateApplicationStatus(viewer, "open"),
            /unauthorized/i
        );

        const updated = updateApplicationStatus(
            recruiter,
            "open"
        );

        assert.equal(updated.status, "open");

        assert.equal(recruiter.status, "pending");

        assert.equal(
            canTransition("recruiter", "closed", "open"),
            false
        );

        return "Viewer denied; recruiter permitted; closed state protected.";
    }
);



const template = parse(
    fs.readFileSync(
        path.join(INPUT, "validation-template.csv"),
        "utf8"
    ),
    {
        columns: true,
        skip_empty_lines: true,
        bom: true
    }
);


const finalResults = template.map((row) => {
    const result = results.find(
        (item) => item.test_id === row.test_id
    );

    return { ...row, ...result };
});



fs.writeFileSync(
    path.join(__dirname, "validation-results.csv"),
    stringify(finalResults, { header: true }),
    "utf8"
);



if (results[0].pass_fail === "PASS") {

    const records = loadApplications();

    const processed = records.map((record) => ({

        ...record,

        date_quality: /^Submitted Date \d+$/i.test(
            record.submitted_date.trim()
        )
            ? "synthetic_placeholder"
            : "unverified_date_format",

        can_update_status: ["pending", "open", "closed"]
            .some((target) =>
                canTransition(
                    record.reviewer_role,
                    record.status,
                    target
                )
            ),

        validation_status: "schema_valid"

    }));

    fs.writeFileSync(
        path.join(OUTPUT, "processed-applications.csv"),
        stringify(processed, {
    header: true,
    cast: {
        boolean: (value) => String(value)
    }
}),
        "utf8"
    );

    const placeholderCount = processed.filter(
        (record) =>
            record.date_quality === "synthetic_placeholder"
    ).length;

    logs.push(`Processed records: ${processed.length}`);

    logs.push(
        `Synthetic date placeholders: ${placeholderCount}`
    );

    logs.push("Original input records preserved.");
}


const passed = results.filter(
    (result) => result.pass_fail === "PASS"
).length;

const failed = results.length - passed;

logs.push(`Tests passed: ${passed}/${results.length}`);
logs.push(`Tests failed: ${failed}`);

fs.writeFileSync(
    path.join(EVIDENCE, "validation-log.txt"),
    logs.join("\n"),
    "utf8"
);


console.log("\n-------------------------------------");
console.log("VALIDATION SUMMARY");
console.log("-------------------------------------");

console.log(`Tests passed: ${passed}/${results.length}`);
console.log(`Tests failed: ${failed}`);

console.log("Validation evidence generated.");
console.log("-------------------------------------");

if (failed > 0) {
    process.exitCode = 1;
}
