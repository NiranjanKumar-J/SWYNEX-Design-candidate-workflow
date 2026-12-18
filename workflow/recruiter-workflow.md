# Recruiter Workflow Design

## Objective

To define how recruiters review candidate applications,
manage recruitment decisions, and update application
states with appropriate access permissions.

## Proposed Recruiter Workflow

```mermaid
flowchart TD
    A([Start]) --> B[Login]
    B --> C{Authorized Recruiter?}
    C -->|No| D[Access Denied]
    C -->|Yes| E[Open Recruiter Dashboard]
    E --> F[View Candidate Applications]
    F --> G[Select Application]
    G --> H[Review Candidate Details]
    H --> I{Review Decision}
    I -->|Pending| J[Keep Application Pending]
    I -->|Shortlist| K[Schedule Interview]
    I -->|Reject| L[Reject Application]
    K --> M[Evaluate Interview]
    M --> N{Final Decision}
    N -->|Accept| O[Select Candidate]
    N -->|Reject| L
    O --> P[Update Application Status]
    L --> P
    J --> P
    P --> Q[Record Decision]
    Q --> R([End])
```

## Access Permissions

- Recruiters can review applications.
- Recruiters can perform authorized status transitions.
- Viewers can view records but cannot modify them.
- Candidates cannot approve their own applications.

## Design Decisions

- Role-based access control prevents unauthorized updates.
- Recruitment decisions should be recorded.
- Original supplied data must remain unchanged.

## Limitations

- This is a simulated recruitment workflow.
- Detailed recruitment stages are proposed design states.
- Authentication and database integration are not
  implemented in this workflow document.
