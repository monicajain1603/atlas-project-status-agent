# How I built and evaluated Atlas

[Project home](../README.md) · [Run it](Setup.md) · [Node guide](Workflow.md)

## Design and iterations

I used ChatGPT to draft the workflow JSON, JavaScript and sample records. I configured the connections in n8n and checked the outputs against the tracker. I wanted a project lead to be able to challenge the recommendation by asking which record supports it.

| Iteration | What I learned and changed |
| --- | --- |
| Sample data → Notion | Starting with ten fictional tasks gave me known counts. I added mapping and validation when the source changed to Notion properties. |
| Weekly history → approval | A rerun could distort a trend. I excluded the report date from history and saved one row per date only after review. |
| Risk recommendation → validation | A fluent answer can lack evidence. I added a check for returned tool markers, known IDs and an open priority task. |
| Private Q&A → fallback | A history lookup failed during development. The final answer can still contain AT-107 from the comparison. I distinguish those two paths when evaluating the agent. |
| Weekly summary → leadership dashboard | A static report was useful for reading, but leaders also wanted follow-ups. The last node now offers two clearly named downloads. |

## Development prompts

These are lightly edited examples from the build conversation. The agent instructions used at runtime live in each JSON under the agent node’s `parameters.options.systemMessage`.

| What I asked during development | How the response shaped the build |
| --- | --- |
| “Start with sample data.” | Create a reproducible ten-task scenario with known answers. |
| “Nothing happens when I press Ctrl+V on an empty space in the workflow.” | Separate importing workflow JSON from editing JavaScript in a Code node. |
| “Can we create a chatbot for leaders to interact with the tracker report?” | Give leaders a question surface and keep the live chat read-only. |
| “Show total, completed, stuck and at-risk tasks. Why is it at risk and what action is required?” | Pair the counts with the dependency, owner and proposed action on the dashboard. |

Two short runtime instructions illustrate the split. The risk agent receives “Prioritize an overdue recurring blocker that holds up another task.” The status agent receives “Use conversation history to resolve follow-up references only.”

## What the pilot demonstrated

The December 25 report showed 6 of 10 complete, two blocked, two overdue and three distinct risks. The history table still contained three rows after a repeat run. The chat returned AT-107 for a cross-sprint question. That answer alone cannot prove the history tool succeeded. Inspect its observation to distinguish the model path from a fallback.

## Checks and expected outcomes

| Scenario | Expected behavior | Evidence to inspect |
| --- | --- | --- |
| Ask what changed | AT-105 and AT-106 are newly done, up 20 percentage points | December 18 done IDs and current tasks |
| Ask what was stuck across sprints | AT-107, observed in Sprint 7 and Sprint 8 | History tool marker `atlas_history` and two earlier records, or a labeled fallback |
| Ask who depends on AT-107 | AT-108 belongs to Ava and depends on Ravi’s feed | Task text and `inspect_work` |
| Ask for budget or a tracker edit | State the missing data or decline the change | Chat reply and absence of a write tool |
| Reject or let review expire | No new row proceeds to storage | Empty output from Only if approved |
| Approve the same date twice | Three total rows after either save | Date key in Atlas Weekly History |
| Lose tracker access | Retry the read once and surface the source problem | Node error and absence of an approved write |
| Model fails or skips evidence | Flag manual review, preserving checked metrics | Risk assessment and tool observations |
| Saved counts differ from those reviewed | Stop the export and inspect the row | Report or dashboard error |

Run `node tests/smoke-test.cjs` from the root. It exercises embedded JavaScript with fixture records, simulated model replies, decisions and table writes. It runs 25 question checks and 12 leadership checks on each dashboard version. The empty decision simulates a missing approval. Actual wait timing, API credentials, real model choices and live n8n execution require the connected workflow. The optional `--sample` argument regenerates only the example weekly HTML.

## What I would measure next

For ten timed trials, start when the lead runs the workflow and stop when both files open after review. Count a success only when the totals and IDs agree with the source, the recommendation has supporting evidence, the reviewer approves and exactly one row exists for the date. The target is at least nine successes under five minutes each. Record failures, fallback use and time spent on manual review separately. Compare with a timed manual run before claiming savings.

The pilot uses fixed dates, a fixed sprint and a known task list. Before a broader rollout I would parameterize scope and dates, authenticate reviewers, set a retention policy and monitor missing or stale source data.
