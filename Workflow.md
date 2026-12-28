# How Atlas works, node by node

[Project home](../README.md) · [Setup](Setup.md) · [Build notes](Development.md)

**Start with the decision.** The project lead sees two blockers, AT-107 and AT-108. AT-108 needs the feed that AT-107 supplies. Getting an access date for Ravi could unblock both tasks. The code establishes the counts, the model proposes the recommendation and the lead decides whether to save the figures.

## Inputs shared by both workflows

The [weekly workflow](../workflows/Atlas_Weekly_Report.json) starts with **Run tracker report**. The [chat workflow](../workflows/Atlas_Chat.json) starts with **Ask Atlas**, a private trigger carrying the question and session ID. Each workflow then runs these five steps.

| Step | Node | What goes in and what comes out |
| --- | --- | --- |
| 1 | Read Atlas tracker | Read every page from the selected Notion database. This returns ten raw page items in the demo. Source reads retry once on failure. |
| 2 | Map Sprint 8 tasks | Extract the eight fields, normalize dates, select Sprint 8 and check for all ten expected IDs. Produce one object with tasks, project and December 25 cutoff. |
| 3 | Check and count | Validate dates, statuses, IDs, owners and titles. Reject duplicates. Build counts, completed and blocked ID lists and overdue tasks. |
| 4 | Read weekly history | Fetch rows from the n8n data table. A read failure gets one retry. The prior step’s counts remain available by node name. |
| 5 | Compare weeks | Filter by project and earlier date, check rows, then calculate the change, newly completed tasks and recurring blockers. Return one combined item or a source problem. |

## Weekly path

| Step | Node | Decision or output |
| --- | --- | --- |
| 6 | Weekly report | Assemble a draft from verified figures, evidence and follow-ups. Flag unusable inputs for review. |
| 7 | Check draft | Stop if the report failed its checks. Otherwise turn the totals into a short question for the agent. |
| 8 | Atlas Risk Agent | Inspect current work and check history when blockers exist. Recommend a priority task, delivery impact and one action. |
| 9 | Risk assessment | Check tool evidence, valid JSON, task references, open risk and plain text. Invalid or missing advice becomes **MANUAL REVIEW**. These format and evidence checks cannot establish that every sentence is true. |
| 10 | Prepare review | Prepare the form text and hold a separate copy of the proposed row. The reviewer sees the figures, IDs and available advice. |
| 11 | Review snapshot | Pause for up to 15 minutes. The reviewer chooses **Reject** or **Approve and save**. |
| 12 | Only if approved | Pass the stored row only on explicit approval. Any other response returns no items. The form cannot supply replacement metrics. |
| 13 | Save Atlas snapshot | Insert or update the approved data by `snapshotKey`. The stored row contains the nine history columns, without model advice or chat text. |
| 14 | Executive Weekly Report | Check the saved data against the review and generate an executive HTML file as binary `data`. |
| 15 | Ask Atlas - Leadership Dashboard V2 | Verify the saved row again. Pass the original file through as `report` and generate the interactive snapshot as `chat`. Both files use the same reporting date. |

The save runs before rendering. If a render fails, inspect the saved row first. Repeating approval for `atlas_2026-12-25` updates that key. The earlier two rows remain available. No step updates Notion or sends a report to another person.

## Private chat path

| Step | Node | Decision or output |
| --- | --- | --- |
| 6 | Atlas Status Agent | Resolve the question, consult the relevant read tools and propose an answer with task IDs. A failed source check limits the available answer. |
| 7 | Answer in chat | Check the response and tool evidence. Attach sources, decline changes, identify unsupported questions or return a labeled fallback based on checked records. |

### Nodes attached to the agents

| Node | Role |
| --- | --- |
| OpenAI Chat Model | Supplies the language model for each workflow. Each agent allows up to six iterations. |
| inspect_work | Reads the current comparison object. Provides task facts, owners and dependency references. For AT-107, AT-108 references the feed. |
| check_history | Reads the dated comparison data. For AT-107, the prior Sprint 7 observation is December 11. The tool does not write history. |
| Conversation memory | Chat only. A four-turn session window resolves follow-ups such as “Who owns it?” Project facts come from the current run. |

**Atlas guide**, **Risk guide**, **Review guide**, **Setup** and **Demo** are instructions on the canvas. They do not execute. The offline dashboard uses local rules to answer supported questions. It has no access to the n8n session or new tracker records.

## Rules a reviewer can reproduce

- **Completion** divides completed tasks by total tasks and rounds to a whole percent. December 18 and 25 are in the same sprint. The calculation is 60% − 40% = 20 percentage points.
- **Stuck** on the dashboard means currently Blocked. **Overdue** means unfinished with a due date strictly before the cutoff. Either condition marks delivery at risk. Count the union of both sets for distinct tasks.
- **Repeated blocker** means a current blocked ID also appears in the latest available record from a different sprint. December 11, 18 and 25 show AT-107 blocked. Those three observations do not establish continuous blockage.
- **Newly complete** compares done IDs with the same sprint exactly seven days earlier. December 11 has only totals for completed work. Unknown IDs cannot support a claim about which tasks finished that week.
