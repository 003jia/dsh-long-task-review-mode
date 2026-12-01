# Ship two functions with Long Task Mode

This project contains four JavaScript files. The two functions are stubs. The test files supply their acceptance criteria. Node.js can run the tests without installing dependencies. [中文](README.md) · [Project home](../../../README.en.md)

| Plan item | Deliverable | Evidence |
| --- | --- | --- |
| T1 · Merge ranges | Sort and merge overlapping or adjacent integer ranges, handle reversed and negative bounds, and preserve the input | [Six range tests](ranges/merge.test.mjs) |
| T2 · Parse durations | Convert `1h30m 5s` to `5405` seconds. Reject repeated units, malformed input and unsafe integers | [Six duration tests](durations/parse.test.mjs) |

## Run it yourself

1. Get a fresh copy and use the example directory as your DSH workspace. The plugin archive also includes these files under `docs/examples/two-modules`.

   ```sh
   git clone --depth 1 --branch v0.5.0 https://github.com/003jia/dsh-long-task-review-mode.git dsh-long-task-example
   cd dsh-long-task-example/docs/examples/two-modules
   node --test ranges/merge.test.mjs durations/parse.test.mjs
   ```

   The initial run fails. Both starter functions throw `Not implemented`.
2. Open a new empty chat in that directory, select **Long Task Mode**, and send this prompt.

   > Implement mergeRanges and parseDuration against the existing tests. Write an implementation plan with one item per function. Keep the tests intact. Run the relevant test file and submit the result after each item. Run both files together for overall review.

3. Click the status in the chat header. Expand an item in the sidebar to see its delivery note and cited tool receipts. With independent review enabled, each item and the overall delivery have separate review outcomes.
4. Run the same `node --test` command yourself. Look for **12 passed, 0 failed**. If you chose independent review, also check the overall verdict in the panel.

## What happened in the recorded run

The tests came from a desktop chat using DSH 0.2.2-rc.5 and plugin 0.4.0. The primary model drafted a two-item plan. The old guard blocked the desktop tool that tried to write the plan file, so the tester saved the model's plan verbatim as `plan.md` and asked it to import it. The primary model then wrote both implementations. All twelve original tests passed. Independent review approved both items and the overall delivery.

Version 0.4.4 fixed the guard's handling of the desktop tool's `file_path` argument. For this release we reran the implementation from that chat against its original tests and got **12/12** again. The new interface pictures use illustrative data from the same scenario. [Changelog](../../../CHANGELOG.md) · [Interface tour](../../interface.en.md)

## Try the handoff from analysis to development

In a fresh copy, first ask “Read these two test files and give me a development plan.” Once analysis is complete, say “Implement the development plan” in the **same chat**. Watch for a separate implementation plan and work beginning on its first item. If you enabled plan confirmation, use **Confirm plan & continue** in the sidebar.

While T2 is underway, try “Add handling for repeated units and continue this task.” The agent revises the running plan and keeps approvals for unaffected work. [Handoff regression](https://github.com/003jia/dsh-long-task-review-mode/blob/v0.5.0/tests/implementation-handoff.mjs) · [Revision regression](https://github.com/003jia/dsh-long-task-review-mode/blob/v0.5.0/tests/feedback-revision.mjs)
