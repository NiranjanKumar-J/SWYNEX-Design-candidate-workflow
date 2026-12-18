# Candidate Workflow Design

## Project Details

- Company: SWYNEX Technologies
- Role: Full Stack Developer Intern
- Project: Recruitment Portal (Simulated)
- Task: 01 - Design Candidate Workflow

## Objective

To design a structured candidate application workflow
with defined application states, role-based permissions,
and validation rules.

## Scope

- Candidate application workflow
- Recruiter review workflow
- Application state transitions
- Role-based access permissions
- Input data validation

## Data Source

Only the supplied fictional practice data and mock
input files will be used for this task.


## Proposed Candidate Workflow

```mermaid
flowchart TD
    A([Start]) --> B[Candidate Login or Registration]
    B --> C[Complete Candidate Profile]
    C --> D[Browse Available Jobs]
    D --> E[Select Job]
    E --> F[Fill Application Form]
    F --> G{Input Valid?}
    G -->|No| F
    G -->|Yes| H[Submit Application]
    H --> I[Pending Review]
    I --> J[Recruiter Reviews Application]
    J --> K{Recruiter Decision}
    K -->|Shortlist| L[Interview Process]
    K -->|Reject| M[Application Rejected]
    L --> N{Final Decision}
    N -->|Accept| O[Candidate Selected]
    N -->|Reject| M
    O --> P([Application Closed])
    M --> P
```

## Design Assumptions

- Candidates can submit and view their own applications.
- Recruiters can review applications and update decisions.
- Viewers have read-only access.
- Invalid applications must be corrected before submission.
- Detailed recruitment stages are proposed design states.
- Original supplied status values will remain unchanged.
- No real candidate information will be used.
