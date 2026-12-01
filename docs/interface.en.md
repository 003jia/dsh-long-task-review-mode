# Interface tour for 0.5.0

**v0.6.2** adds reviewer signals under Settings → Long Task Mode → Model Review. With Observe enabled, item and overall signals appear in the cockpit and exported reports. The screenshots below show the 0.5.0 example.


There are two items in this plan. The first has passed. Where does the second stand? [中文](interface.md) · [Hands-on example](examples/two-modules/README.en.md)

![The 0.5.0 header and sidebar show T1 approved and T2 in progress](images/long-task-en.png)

**Chat header.** “Long task · Running 1/2” means one item has passed. Click the status to open the sidebar. The small arrow opens the task menu.

**Right sidebar.** Read the status first, then elapsed time, tool calls, model tokens and review counts. The current item opens automatically. Click T1 to inspect its delivery note, score or cited receipts. An item sent back for repair shows the gap the reviewer found.

**Next action in chat.** The model can describe a tool action before taking it and use the result to decide what comes next. In a desktop run it read an index, followed it to a second file, and returned the sum of the two numbers it found, `17 + 26 = 43`. For tool-only steps the plugin lists the public actions in that batch. A pair of parallel reads in the same run produced one “Next action” line that was still visible after reopening the chat.

## Add a requirement while work is underway

Open the header menu and choose **Add requirement**. Here the parser must reject `2m1m` and the agent must rerun both test files before delivery. Confirming attaches this constraint to later reviews for the current job.

![The Add requirement dialog with a repeated-unit constraint and a final test run](images/requirement-en.png)

## Wait, pause or collect the result

| Panel state | What you can do |
| --- | --- |
| Awaiting plan confirmation | Expand the plan, check its goal and scope, and click **Confirm plan & continue**. |
| Paused or blocked | Read the reason. Use **Extend budget** if a limit needs increasing. After addressing the cause, click **Continue** in the original chat. |
| Completed | Read the overall verdict in the sidebar. Choose **Export acceptance report** in the header menu to download a Markdown record. |

These images use the components shipped in 0.5.0 with public example data. The default independent reviewer is local Laya. Enable and connect it under **Settings → Long Task Mode → Model acceptance**. New jobs can also use Jev, a read-only subagent or primary-model self-review. [Workflow and settings](workflow.en.md) · [Project home](../README.en.md)
