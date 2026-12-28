# Run Atlas in n8n

[Project home](../README.md) · [Node guide](Workflow.md) · [Test evidence](Development.md)

For an offline review, open the two HTML files in [examples](../examples) in a browser. For a live demonstration, use a separate demo space in Notion and an n8n project with Data Tables, Wait forms, AI Agent, Code Tool and a tool-capable chat model. Model calls may incur charges.

## 1. Prepare the two sources

1. Import [Atlas_Sprint_8.csv](../data/Atlas_Sprint_8.csv) into a new Notion database called **Atlas R&D Project Tracker**. Use **Task** for the title. Preserve the eight column labels and all ten rows. US dates use month/day/year. Give your Notion integration read access to that database.
2. In the n8n project, import [Atlas_Weekly_History.csv](../data/Atlas_Weekly_History.csv) as **Atlas Weekly History**. Set `total` and `done` to numbers and `asOf` to a date or date-time. Use text for the six remaining fields. The pipes separate IDs. Leave the December 11 list of completed IDs blank because the sample gives only a count.
3. Confirm that you have ten tasks and two historical rows before the first approval. If you already have the December 25 row, keep it. A repeat approval should leave three rows in total.

| Data | Meaning |
| --- | --- |
| Task, Task ID, Owner | Display title, stable identifier and accountable person |
| Status, Sprint, Due | Completion state, scope and deadline |
| Blocker, Next step | Source evidence for a dependency or suggested follow-up |
| snapshotKey, project, asOf, sprint | Unique date key within this single-project pilot and the time context |
| total, done, doneIds, blockedIds, source | Counts, known task lists and origin of the saved observation |

## 2. Import and connect

Import [the weekly workflow](../workflows/Atlas_Weekly_Report.json) and [the chat workflow](../workflows/Atlas_Chat.json) into **two new workflows**. Each JSON already includes its JavaScript. Keep both private. You can use the editor for the demonstration.

| In each workflow | Configuration |
| --- | --- |
| Read Atlas tracker | Select your Notion credential and **Atlas R&D Project Tracker**. Use Database Page → Get Many, Return All on and Simplify off. |
| Read weekly history | Verify the selected n8n table is **Atlas Weekly History**. |
| OpenAI Chat Model | Choose an n8n credential with access to a tool-capable model. The template specifies gpt-4o-mini with Responses API off. Store credentials in n8n. |
| Save Atlas snapshot (weekly only) | Select the same table. Preserve the upsert match on `snapshotKey` and check that the columns match the CSV. |

## 3. Produce the two files

1. Run **Run tracker report**. Follow ten records out of **Read Atlas tracker** and one combined item out of **Map Sprint 8 tasks**.
2. When execution pauses, open the **Review snapshot** form privately. Anyone with that form link may respond. Check the date, 6 of 10 completed, AT-107 and AT-108 blocked, and the suggested action against Notion.
3. Choose **Approve and save** for the verified demo. Rejection or the 15-minute timeout skips both storage and new downloads. A **MANUAL REVIEW** flag means the advice needs human attention. Approve the checked figures only if you have verified them.
4. In **Ask Atlas - Leadership Dashboard V2 → Output → Binary**, download the two files. Both carry the same report date.

| Binary field | Filename | Use |
| --- | --- | --- |
| `chat` | `Ask_Atlas_Dashboard_V2_2026-12-25.html` | Interactive leadership view. Look for the V2 badge. |
| `report` | `Atlas_Weekly_Status_2026-12-25.html` | Executive summary for reading or printing. |

The earlier **Executive Weekly Report** node has only the report. If you see a static summary, open the **chat** file from the last node. Downloaded files contain a copy of the data. They do not refresh when Notion changes.

## 4. Ask the live agent

In the second workflow, open the editor chat. Ask “Which task was blocked in both Sprint 7 and Sprint 8?” Then ask “Who owns it?” Expect AT-107 and Ravi. Check the **check_history** observation for `atlas_history` and two earlier records. A reply beginning “From the checked records only” used the fallback comparison. Record that separately from a successful tool call.

## If a step stops

| Symptom | What to check |
| --- | --- |
| No rows or a missing task | Verify the database connection, raw properties, ten IDs AT-101 through AT-110, Sprint 8 and the dates. |
| Comparison unavailable | Check the exact project name, earlier dates, ID lists and numeric columns. This pilot uses December 18 as the weekly baseline. |
| Unexpected identifier in a Code node | Import the full JSON into a new workflow. A copied filename, heading or Markdown fence in a JavaScript field can cause a syntax error. |
| Agent cannot verify the answer | Check model access, available credits and the tool’s Output tab. Confirm **Compare weeks** returned one item and inspect any error before retrying. |
| Review ended with no saved row | Inspect the submitted decision. Only the exact approval passes a row onward. Check the data table before retrying if the later rendering step failed. |
