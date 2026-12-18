# Recruitment Portal — Candidate Workflow Management

**SWYNEX Technologies | Full Stack Developer Internship**

**Task 01: Design Candidate Workflow**

---

## Project Overview

This project is a functional full-stack recruitment portal
prototype developed as part of Task 01 of the SWYNEX
Technologies Full Stack Developer Internship.

The project demonstrates candidate and recruiter workflows,
application state transitions, simulated role-based access
control, application schema validation, and frontend-backend
communication using 24 supplied fictional application records.

## Application Preview

![Recruitment Portal Dashboard](evidence/dashboard-preview.png)

---

## Objectives

- Design candidate and recruiter workflows.
- Define application states and transition permissions.
- Create a structured application schema.
- Validate supplied CSV and JSON data.
- Implement reusable backend business logic.
- Develop an interactive web-based prototype.
- Perform automated validation and functional testing.
- Document assumptions, decisions and limitations.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Responsive user interface |
| JavaScript | Frontend functionality and business logic |
| Node.js | Backend HTTP server |
| AJV | JSON Schema validation |
| csv-parse | CSV input processing |
| csv-stringify | CSV output generation |
| Mermaid | Workflow visualization |
| Git and GitHub | Version control and submission |

## Key Features

- Dynamic application statistics
- Candidate application listing
- Application ID search
- Application status filtering
- Reviewer-role filtering
- Authorized application status updates
- Read-only viewer restrictions
- Closed application protection
- Demo reset functionality
- Automated data validation
- Responsive desktop and mobile interface
- Sandstone and Terracotta visual theme

---

## System Architecture

```mermaid
flowchart TD
    A[HTML CSS JavaScript Frontend]
    B[Node.js HTTP Server]
    C[Workflow Engine]
    D[Application JSON Schema]
    E[State Transition Matrix]
    F[Supplied Fictional Dataset]

    A <-->|HTTP API| B
    B --> C
    C --> D
    C --> E
    C --> F
```

The frontend communicates with the Node.js backend
through REST-style HTTP endpoints.

The workflow engine handles application validation
and state transition permissions independently
of the frontend interface.

---

## Candidate Workflow

The proposed candidate workflow includes registration,
profile completion, job browsing, application submission,
application tracking and recruitment decisions.

```mermaid
flowchart TD
    A([Start]) --> B[Candidate Registration]
    B --> C[Complete Candidate Profile]
    C --> D[Browse Available Jobs]
    D --> E[Select Job]
    E --> F[Fill Application Form]
    F --> G{Valid Input}
    G -->|No| F
    G -->|Yes| H[Submit Application]
    H --> I[Pending Review]
    I --> J[Recruiter Review]
    J --> K{Recruitment Decision}
    K -->|Shortlisted| L[Interview Process]
    K -->|Rejected| M[Application Closed]
    L --> N[Final Decision]
    N --> M
```

Detailed workflow:
[Candidate Workflow](workflow/candidate-workflow.md)

Candidate registration, job browsing, application creation
and interview scheduling are conceptual stages documented
for future development. They are not implemented in the
current demonstration.

## Recruiter Workflow

Recruiters review candidate applications and perform
authorized state transitions.

Viewers have read-only access and cannot modify
application status.

```mermaid
flowchart TD
    A[View Application] --> B{Assigned Reviewer Role}
    B -->|Viewer| C[Read Only Access]
    B -->|Recruiter| D{Current Status}
    D -->|Pending| E[Open Review]
    D -->|Pending| F[Close Application]
    D -->|Open| F
    D -->|Closed| G[No Further Transition]
    E --> F
```

Detailed workflow:
[Recruiter Workflow](workflow/recruiter-workflow.md)

---

## Application Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> open: Recruiter
    pending --> closed: Recruiter
    open --> closed: Recruiter
    closed --> [*]
```

| Application State | Proposed Meaning |
|---|---|
| pending | Application submitted and awaiting review |
| open | Application review in progress |
| closed | Recruitment decision finalized |

The supplied closed status does not distinguish
between candidate selection and rejection.

The three supplied statuses are preserved without
introducing unsupported values into the dataset.

## State Transition Permissions

| Actor | Current State | Next State | Permission |
|---|---|---|---|
| Candidate | None | Pending | Allowed in design |
| Recruiter | Pending | Open | Allowed |
| Recruiter | Pending | Closed | Allowed |
| Recruiter | Open | Closed | Allowed |
| Viewer | Pending | Open | Denied |
| Viewer | Open | Closed | Denied |
| Candidate | Pending | Closed | Denied |
| Candidate | Pending | Open | Denied |
| Recruiter | Closed | Open | Denied |
| Recruiter | Closed | Pending | Denied |

Unspecified transitions are denied by default.

Candidate submission is included in the proposed
workflow design but is not implemented in the
current interactive prototype.

Complete permission rules:
[State Transition Matrix](workflow/state-transition-matrix.csv)

---

## Application Schema

The application schema defines the structure and
accepted values of supplied fictional records.

| Field | Data Type | Description |
|---|---|---|
| application_id | String | Unique synthetic application identifier |
| role | String | Original fictional role value |
| status | String | Application lifecycle status |
| submitted_date | String | Original submission date value |
| reviewer_role | String | Assigned reviewer role |

### Allowed Role Values

- owner
- agent
- requester

### Allowed Status Values

- pending
- open
- closed

### Allowed Reviewer Role Values

- recruiter
- viewer

### Validation Rules

- All five fields are required.
- Application identifiers must be unique.
- Role values must match the accepted values.
- Application states must match the accepted values.
- Reviewer roles must match the accepted values.
- Additional application fields are rejected by the schema.
- Duplicate application IDs are checked by the workflow engine.
- Unauthorized state transitions are rejected.

Schema file:
[Application Schema](workflow/application-schema.json)

---

## Dataset

This project uses fictional practice data supplied
by SWYNEX Technologies for the internship assignment.

### Input Files

| File | Purpose |
|---|---|
| data-dictionary.csv | Field definitions |
| practice-data.csv | Supplied application records |
| mock-input.json | JSON representation of application records |
| validation-template.csv | Required validation test structure |

### Dataset Summary

- Total records: 24
- Unique application identifiers: 24
- Original input fields: 5
- Synthetic date placeholders: 24

### Initial Application Distribution

| Application Status | Count |
|---|---:|
| Pending | 10 |
| Open | 9 |
| Closed | 5 |
| Total | 24 |

Original input records are preserved without modification.

## Original-to-Output Workflow

```mermaid
flowchart TD
    A[Original Practice CSV] --> C[Workflow Engine]
    B[Supplied Mock JSON] --> C
    D[Application Schema] --> C
    E[Transition Permission Matrix] --> C
    C --> F[Data Validation]
    F --> G[Processed Applications CSV]
    F --> H[Validation Results and Evidence]
    C --> I[Interactive Web Demonstration]
```

### Data Processing Decisions

- Original input files remain unchanged.
- CSV records are compared with supplied JSON records.
- Application fields and accepted values are validated.
- Duplicate application identifiers are rejected.
- Synthetic date placeholders are explicitly identified.
- Authorized state transitions are demonstrated.
- Derived results are saved in separate output files.

### Generated Output Fields

| Field | Description |
|---|---|
| date_quality | Identifies synthetic placeholders or unverified date formats |
| can_update_status | Specifies whether an authorized transition exists |
| validation_status | Records successful schema validation |

The can_update_status field is represented using
explicit true and false values.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | Retrieve application records |
| GET | /api/stats | Retrieve dashboard statistics |
| PATCH | /api/applications/:id/status | Update application status |
| POST | /api/reset | Restore original demonstration records |

### Example Statistics Response

```json
{
    "total": 24,
    "pending": 10,
    "open": 9,
    "closed": 5
}
```

### Example Status Update Request

```http
PATCH /api/applications/APPLICATION-0001/status
Content-Type: application/json
```

```json
{
    "status": "open"
}
```

### HTTP Response Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 400 | Invalid application status or malformed JSON |
| 403 | Unauthorized state transition |
| 404 | Application or route not found |
| 500 | Internal server error |

These endpoints are designed for local demonstration
and do not implement production authentication.

---

## Project Structure

```text
SWYNEX-Task-01/
├── demo/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── evidence/
│   ├── api-applications.png
│   ├── api-statistics.png
│   ├── dashboard-preview.png
│   ├── mobile-responsive.png
│   ├── server-startup.png
│   ├── status-update.png
│   ├── validation-log.txt
│   ├── validation-screenshot.png
│   └── viewer-restriction.png
│
├── input/
│   ├── data-dictionary.csv
│   ├── mock-input.json
│   ├── practice-data.csv
│   └── validation-template.csv
│
├── output/
│   └── processed-applications.csv
│
├── validation/
│   ├── validate_workflow.js
│   └── validation-results.csv
│
├── workflow/
│   ├── application-schema.json
│   ├── candidate-workflow.md
│   ├── recruiter-workflow.md
│   ├── state-transition-matrix.csv
│   └── workflow-engine.js
│
├── .gitignore
├── package-lock.json
├── package.json
├── README.md
└── server.js
```

---

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Modern web browser
- Git (optional for cloning the repository)

### Step 1: Install Dependencies

Open a terminal inside the project root directory.

```bash
npm ci
```

This command installs the project dependencies using
the versions defined in package-lock.json.

### Step 2: Start the Application

```bash
npm start
```

Alternatively:

```bash
node server.js
```

### Step 3: Open the Recruitment Portal

Open the following address in a web browser:

http://localhost:3000

The application runs locally on port 3000.

### Step 4: Run Automated Validation

Open a separate terminal in the project directory.

```bash
npm test
```

Alternatively:

```bash
node validation/validate_workflow.js
```

The validation script generates the following files:

- output/processed-applications.csv
- validation/validation-results.csv
- evidence/validation-log.txt

---

## Demonstration Procedure

1. Start the application using npm start.
2. Open the recruitment portal in a browser.
3. Verify that all 24 supplied applications are loaded.
4. Search for APPLICATION-0001.
5. Click Manage.
6. Change the application status from Pending to Open.
7. Verify that the application status and statistics update.
8. Search for APPLICATION-0002.
9. Verify that the viewer has read-only access.
10. Verify that closed applications cannot be reopened.
11. Test status and reviewer filters.
12. Click Reset Demo to restore the original records.

## Authorized Status Update

![Status Update Demonstration](evidence/status-update.png)

## Viewer Access Restriction

![Viewer Restriction](evidence/viewer-restriction.png)

## Responsive Interface

![Mobile Responsive Design](evidence/mobile-responsive.png)

---

## Automated Validation

The automated validation script implements the
three test cases defined in the supplied validation template.

| Test ID | Test Case | Expected Result |
|---|---|---|
| T01 | Normal input | 24 matching valid records |
| T02 | Missing or empty input | Empty input rejected |
| T03 | Constraint violation | Viewer denied, recruiter permitted, closed state protected |

### Verified Test Results

| Test ID | Observed Result | Status |
|---|---|---|
| T01 | 24 valid records; CSV and JSON match | PASS |
| T02 | Empty application input rejected | PASS |
| T03 | Viewer denied; recruiter permitted; closed state protected | PASS |

### Validation Summary

- Total required validation cases: 3
- Passed: 3
- Failed: 0

These results were observed during project testing.
Running npm test regenerates the latest validation
results and evidence.

[Validation Results](validation/validation-results.csv)

[Validation Log](evidence/validation-log.txt)

![Automated Validation Results](evidence/validation-screenshot.png)

---

## Additional API Verification

The following API checks were performed during
an independent review of the submitted project files.

| Test | Result |
|---|---|
| Initial dashboard statistics | PASS |
| Retrieve 24 application records | PASS |
| Serve frontend static assets | PASS |
| Recruiter status transition | PASS |
| Dynamic statistics update | PASS |
| Viewer transition rejected | PASS |
| Closed application transition rejected | PASS |
| Invalid status rejected | PASS |
| Unknown application ID rejected | PASS |
| Reset restores original dataset | PASS |

These additional checks supplement the three required
validation cases. They are not separate test cases
inside the supplied validation template.

---

## Demonstration Evidence

### Backend Server Startup

![Server Startup](evidence/server-startup.png)

### Statistics API

![Statistics API Response](evidence/api-statistics.png)

### Applications API

![Applications API Response](evidence/api-applications.png)

---

## Design Decisions and Assumptions

1. The supplied pending, open and closed values are
   interpreted as application lifecycle states.

2. Recruiters can perform authorized application
   status transitions.

3. Viewers have read-only access and cannot modify
   application status.

4. Closed applications cannot be reopened under
   the proposed workflow rules.

5. The supplied owner, agent and requester values
   are preserved as fictional role labels without
   assigning undocumented access privileges.

6. The candidate actor represents a conceptual
   workflow participant rather than a supplied
   role value.

7. The submitted_date field contains synthetic
   placeholders rather than valid ISO date-time values.

8. Original date values are preserved and classified
   without inventing or replacing submission dates.

9. Business logic is separated from the HTTP server
   for maintainability and future reuse.

10. Application state is stored temporarily in
    server memory during the demonstration.

11. The Sandstone and Terracotta theme provides an
    original, responsive interface implemented using CSS.

12. The backend enforces simulated transition rules
    using assigned reviewer-role values.

---

## Limitations

- This is a simulated recruitment portal prototype.
- Real user authentication is not implemented.
- Reviewer permissions use supplied reviewer-role
  values rather than authenticated user identities.
- Permanent database storage is not implemented.
- Application changes are lost when the server restarts.
- Candidate registration and application creation
  remain conceptual workflow stages.
- Interview scheduling is not implemented.
- Strict ISO date-time validation is not implemented.
- The application is intended for local demonstration,
  not production recruitment operations.

## Data Usage and Licensing

Only supplied fictional practice data is used
for the recruitment portal demonstration.

Third-party npm dependencies are used under their
respective open-source licenses.

No real candidate information, passwords, API keys
or confidential customer records are required.

Supplied assignment inputs remain subject to the
original provider's applicable usage permissions.

---

## Future Enhancements

- Candidate registration and login
- Secure authentication and authorization
- Express.js REST API development
- MongoDB database integration
- React-based candidate and recruiter dashboards
- Application creation and management
- Interview scheduling
- Application history and audit logs
- Integration testing
- Application deployment

## Learning Outcomes

Through this task, I developed practical understanding of:

- Software workflow design
- Application state management
- JSON Schema validation
- Simulated role-based permissions
- Backend business logic development
- HTTP API implementation
- Frontend-backend integration
- Responsive frontend design
- Automated validation and testing
- Technical documentation

---

## Conclusion

Task 01 demonstrates candidate and recruiter workflow
design through documented application states, state
transition permissions, schema validation, reusable
backend logic and an interactive frontend prototype.

The project preserves the original fictional dataset
and provides reproducible validation results,
working output files and demonstration evidence.

---

## Author

**Niranjan Kumar J**

B.E. Computer Science and Engineering

Full Stack Developer Intern

## Acknowledgment

**SWYNEX Technologies**

Full Stack Developer Internship

Project: Recruitment Portal (Simulated)

Task 01: Design Candidate Workflow
