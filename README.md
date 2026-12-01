# DSH 长任务自主执行

给 DeepSeek Harness 的代码会话加上一份能接着执行的计划。模型做完一项，就提交改动和测试结果。你可以看到哪项通过了、哪项要返工，也可以中途补要求，下次从原会话继续。

[下载安装包](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.6.2/deepseek-ai-dsh-long-task-0.6.2.tgz) · [动手案例](docs/examples/two-modules/README.md) · [界面导览](docs/interface.md) · [English](README.en.md)

![DSH 长任务 0.5.0。右侧面板显示区间合并已通过、时长解析进行中，以及耗时、工具调用、Token 和评估次数。](docs/images/long-task-zh.png)

上图由 0.5.0 的会话顶栏和任务面板渲染，进度、评分和预算均使用示例数据。

## v0.6.2 更新

- **验收能看到更多证据**。长工具输出保留头尾，代码任务收集从任务开始后的差异，并记录实际测试结果。
- **长任务继续推进**。每轮步数上限在验收中的长任务里作为进度检查点。已验收的旧任务保留原有结果，同轮子代理可以正常并行。
- **两层验收信息**。现有评审口径继续决定通过与否。新任务可在设置中开启「验收信号 → 仅观察」，查看附加模型和宿主信号。
- **统一任务界面**。驾驶舱、长任务设置与 Claude UI 的主题协调，面板可查看并导出逐项和整体的验收信号。

## 先看一个跑过的任务

一个小项目留下两个空函数和 12 项测试。第一项要把乱序、重叠或相邻的整数区间合并，第二项要把 `1h30m 5s` 解析成 `5405` 秒。桌面实测中，主模型实现了两个函数，原有测试全部通过，两项交付和整体验收也都通过。案例页保留了当时需要人工协助的环节，也附上了同一套测试。[打开案例和可复制的提示词](docs/examples/two-modules/README.md)

## 安装并开始

1. 下载同一版本的[插件包](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.6.2/deepseek-ai-dsh-long-task-0.6.2.tgz)和[校验文件](https://github.com/003jia/dsh-long-task-review-mode/releases/download/v0.6.2/SHA256SUMS)，先打开一次 DSH 以建立桌面配置。等当前任务结束后退出应用，在下载目录使用 DSH 命令行安装。

   ```sh
   shasum -a 256 -c SHA256SUMS
   dsh plugin --profile desktop add "file:$(pwd)/deepseek-ai-dsh-long-task-0.6.2.tgz" --config.auto-install-peers=false
   ```

   macOS 上如果终端找不到 `dsh`，可先运行 `export PATH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin:$PATH"`。

2. 重启 DSH，打开 **设置 → 长任务模式 → 模型验收**。默认使用本地 Laya 做独立验收，需要先启用并连接。想先跑通示例，也可以在开始前关闭「代码任务启用独立验收」，交给主模型逐项自检。这里还可以选 Jev 或只读 DSH 子代理做独立评审。
3. 在示例目录新建空白会话，选择 **长任务模式**，发送下面这句话。

   > 按现有两份测试实现区间合并和时长解析。先列实施计划，保留测试文件。每完成一项就运行对应测试，最后一起跑两组测试。

## 在会话里怎么用

| 你想做什么 | 在 DSH 里怎么操作 |
| --- | --- |
| 从分析切到开发 | 分析完成后，在原会话发「按开发计划执行」。模型会为实施工作建立新计划，并保留之前的分析记录。 |
| 看看它正在做什么 | 聊天中能看到下一步要做的公开操作和工具调用。点顶栏的「长任务 · 运行中」打开右栏，当前项会展开。 |
| 给正在做的事补个条件 | 打开顶栏箭头，选「补充需求」。新条件会参与后续逐项和整体验收。也可以直接在聊天里提出修改。 |
| 暂停，下次接着做 | 在右栏点「暂停」。回到原会话点「继续执行」，可以看到已有验收记录和接下来要处理的项目。 |

[界面截图与操作说明](docs/interface.md) · [计划格式、评审后端与并行委派](docs/workflow.md) · [案例分享图](docs/images/share-zh.png) · [发布说明](https://github.com/003jia/dsh-long-task-review-mode/releases/tag/v0.6.2) · [更新历史](CHANGELOG.md)

这是 DeepSeek Harness 的社区插件，采用 Apache-2.0 许可证。[许可证](LICENSE) · [第三方声明](THIRD-PARTY-NOTICES.md) · [早期 Claude Loop 项目](https://github.com/003jia/dsh-long-task-review-mode/tree/main/legacy/claude-loop-alignment)
