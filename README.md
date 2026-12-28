# Atlas | Intelligent Project Status Agent

**Week 3 · Project 3C** &nbsp; / &nbsp; Monica Jain &nbsp; / &nbsp; n8n · Notion · JavaScript · OpenAI

**Why is delivery at risk when completion rose from 40% to 60%?** Ravi is waiting for permission to read the analytics workspace. His overdue feed connection (AT-107) holds up Ava’s dashboard validation (AT-108). The first decision for the project lead is to ask the workspace owner to confirm an access date.

## Problem statement

Each week a project lead reads ten task cards, checks the previous report for recurring blockers and asks owners what needs a decision. A progress percentage hides the dependency between the feed and validation. Counting blocked and overdue work separately also makes one overdue blocker look like two problems.

Atlas helps the lead use two read tools in n8n to compare Notion tasks with weekly history, recommend what to unblock first and ask a person to approve a snapshot. **Pilot target** — complete that process in under five minutes in at least nine of ten trials. The time target and manual baseline still need measurement.

[Open the setup guide](docs/Setup.md) · [Follow each node](docs/Workflow.md) · [Read the build notes](docs/Development.md)

## Try the leadership dashboard

Download or extract [Ask Atlas V2](examples/Ask_Atlas_Dashboard_V2.html) and open the HTML file in a browser. Click **What changed this week?**, then ask **Who owns AT-107?** Open **Weekly report** to see the summary. The example uses fictional data and runs locally without a login.

![Ask Atlas V2 with four suggested questions, sprint totals, the reason for delivery risk and Ravi’s next action](docs/Dashboard.png)

### What the numbers mean

| Sprint 8 · December 25, 2026 | Evidence |
| --- | --- |
| 6 of 10 completed | AT-105 and AT-106 joined the four tasks completed by December 18. That is a gain of 20 percentage points. |
| 2 stuck | Both AT-107 and AT-108 have status Blocked. Only AT-107 was also recorded as blocked in Sprint 7. |
| 2 overdue | AT-107 and AT-109 were unfinished after their due dates. Leah should confirm a new date for AT-109. |
| 3 distinct tasks at risk | AT-107 appears on both lists. Count each ID once to get AT-107, AT-108 and AT-109. |

## Where the decisions happen

```mermaid
flowchart TD
    N["Notion tasks"] --> C["Check tasks and count statuses"]
    C --> W["Compare weeks"]
    H[("Weekly history")] --> W
    W --> R["Weekly risk agent"]
    W --> Q["Private status agent"]
    Q --> A["Read-only reply"]
    R --> V{"Review figures and advice"}
    V -->|Reject or timeout| X["Stop without saving"]
    V -->|Approve| S["Save by reporting date"]
    S --> F["Weekly report and Ask Atlas V2"]
```

The two workflows each run their own copy of the first steps. JavaScript computes the figures. The model uses **inspect_work** and **check_history** to explain risk or answer questions. The reviewer controls the only persistent project data write. The n8n chat reads the tracker on each question. The downloaded dashboard answers supported questions locally from a fixed snapshot.

## Repository guide

| File | When to use it |
| --- | --- |
| [README.md](README.md) | Start here for the business decision, worked example and repository map. |
| [Setup.md](docs/Setup.md) | Connect a fresh demo in n8n, download both outputs and troubleshoot common errors. |
| [Workflow.md](docs/Workflow.md) | Trace each workflow step, tool, calculation and approval branch. |
| [Development.md](docs/Development.md) | Review prompts, iterations, tests, limitations and the proposed evaluation. |
| [Dashboard.png](docs/Dashboard.png) | Preview the fictional interactive dashboard directly on GitHub. |
| [Atlas_Sprint_8.csv](data/Atlas_Sprint_8.csv) | Import ten task records into a new Notion database. |
| [Atlas_Weekly_History.csv](data/Atlas_Weekly_History.csv) | Seed the n8n table with two earlier observations. |
| [Atlas_Weekly_Report.json](workflows/Atlas_Weekly_Report.json) | Import the manual report, risk recommendation, approval, storage and both HTML outputs. |
| [Atlas_Chat.json](workflows/Atlas_Chat.json) | Import the separate private question workflow with session memory. |
| [Sample_Weekly_Report.html](examples/Sample_Weekly_Report.html) | Open an offline example of the executive report. |
| [Ask_Atlas_Dashboard_V2.html](examples/Ask_Atlas_Dashboard_V2.html) | Explore the snapshot with preset questions and typed follow-ups. |
| [smoke-test.cjs](tests/smoke-test.cjs) | Exercise the workflows’ JavaScript with simulated service responses and check both versions of the dashboard. |

## Reproduce the checks

From the repository root, with Node.js 18 or newer, run the following command on a trusted copy. There are no packages to install.

```sh
node tests/smoke-test.cjs
```

These checks run offline. Import the two inactive templates separately to exercise actual credentials, tools and the review form. The pilot uses a fixed date, a known set of ten IDs and fictional records. Keep real tracker data, private review links and credentials out of the repository.
