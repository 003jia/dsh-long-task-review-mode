# Auto-Loop for DeepSeek Harness

Give a coding chat a plan it can resume. As the agent completes each item, it submits its changes and test evidence for review. You can see what passed, add a requirement while work is underway, and pick up where you left off in the same chat.

[Download v0.7.1](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.7.1/deepseek-ai-dsh-long-task-0.7.1.tgz) · [Try the example](docs/examples/two-modules/README.en.md) · [Interface tour](docs/interface.en.md) · [中文](README.md)

![Long Task 0.5.0. The sidebar shows range merging approved and duration parsing in progress, with time, tool calls, tokens and reviews.](docs/images/long-task-en.png)

The screenshot uses the 0.5.0 header and sidebar components with sample progress, scores and budgets.

## New in v0.7.1

- **Check the original requirements.** New coding tasks with independent review quote the user's original requirements and bind frozen behavior tests in the plan. DSH reruns those tests on the current deliverables during item and final acceptance.
- **See reproducible counterexamples.** Failed assertions surface the test output. Missing or skipped checks require more evidence.
- **Auto-Loop throughout DSH.** The chat mode, header, panel, settings and reports share a name. The panel shows test protection, reviewer dimensions, budgets and a live execution note.

## A task you can reproduce

A small project starts with two empty functions and twelve tests. The first function merges unordered, overlapping or adjacent integer ranges. The second turns `1h30m 5s` into `5405` seconds. In the recorded desktop run the primary agent implemented both functions, all twelve original tests passed, and independent review approved both items and the overall delivery. The case study includes the original tests and documents the manual step in that run. [Open the example and prompt](docs/examples/two-modules/README.en.md)

## Install and run

1. Download the [plugin](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.7.1/deepseek-ai-dsh-long-task-0.7.1.tgz) and [checksum file](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.7.1/SHA256SUMS). Open DSH once to initialize its desktop profile, finish any active work, then quit the app. Then run these commands from the download directory with the DSH CLI available.

   ```sh
   shasum -a 256 -c SHA256SUMS
   dsh plugin --profile desktop add "file:$(pwd)/deepseek-ai-dsh-long-task-0.7.1.tgz" --config.auto-install-peers=false
   ```

   On macOS, if your shell cannot find `dsh`, run `export PATH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin:$PATH"` first.

2. Restart DSH and open **Settings → Auto-Loop → Model acceptance**. The default independent reviewer is local Laya. Enable and connect it first. To try the example with the primary model's self-review, turn off independent review for coding tasks before starting. The other independent reviewer choices are Jev and a read-only DSH subagent.
3. Open the example directory in a new empty chat, select **Auto-Loop**, and send this prompt.

   > Implement range merging and duration parsing against the two existing test files. Make an implementation plan and keep the tests intact. Run the relevant tests after each item, then run both suites together.

## Working in the chat

| When you want to… | What to do |
| --- | --- |
| Move from analysis to implementation | After the analysis is complete, say “Implement the development plan” in the same chat. The agent starts an implementation plan and keeps the analysis history. |
| See the next action | Follow the action updates and tool calls in chat. Click the status in the header to open the sidebar with the current item expanded. |
| Add a constraint | Open the header menu and choose **Add requirement**. Later item reviews and overall review include it. You can also request a revision in chat. |
| Stop and return later | Click **Pause** in the sidebar. Reopen the chat and click **Continue** to resume with the existing review records. |

[Tour the interface](docs/interface.en.md) · [Plans, reviewer backends and delegation](docs/workflow.en.md) · [Release notes](https://github.com/003jia/dsh-long-task-review-mode/releases/tag/v0.7.1) · [Changelog](CHANGELOG.md)

A community plugin for DeepSeek Harness, licensed under Apache-2.0. [License](LICENSE) · [Third-party notices](THIRD-PARTY-NOTICES.md) · [Earlier Claude Loop project](https://github.com/003jia/dsh-long-task-review-mode/tree/main/legacy/claude-loop-alignment)
