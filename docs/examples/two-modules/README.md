# 让 DSH 交付两个函数

这个练习只有四个 JavaScript 文件。两个函数还没有实现，两份测试写好了交付标准。用 Node.js 即可运行测试，无需安装项目依赖。[English](README.en.md) · [返回首页](../../../README.md)

| 计划项 | 要交付的结果 | 验收依据 |
| --- | --- | --- |
| T1 区间合并 | 排序并合并重叠或相邻的整数区间，处理倒置和负数区间，保留原输入 | [6 项区间测试](ranges/merge.test.mjs) |
| T2 时长解析 | 把 `1h30m 5s` 转成 `5405` 秒，拒绝重复单位、非法格式和不安全的整数 | [6 项时长测试](durations/parse.test.mjs) |

## 自己跑一次

1. 取出这一版的示例，并把它作为 DSH 的工作目录。插件包内的 `docs/examples/two-modules` 也包含相同文件。

   ```sh
   git clone --depth 1 --branch v0.5.0 https://github.com/003jia/dsh-long-task-review-mode.git dsh-long-task-example
   cd dsh-long-task-example/docs/examples/two-modules
   node --test ranges/merge.test.mjs durations/parse.test.mjs
   ```

   第一次运行会报错。两个入口函数都会抛出 `Not implemented`，等着模型实现。
2. 在这个目录新建空白 DSH 会话，选择 **长任务模式**，粘贴这段话。

   > 按现有测试实现 mergeRanges 和 parseDuration。先写实施计划，两个函数各占一项。保留测试文件，每完成一项就运行对应测试并提交结果。最后一起运行两组测试，做整体验收。

3. 点击顶栏的长任务状态。在右侧清单展开一项，可以看到交付说明和引用的工具回执。启用独立验收时，每项交付与整体交付还有各自的验收结果。
4. 结束后再运行第一步的 `node --test` 命令，核对 **12 通过、0 失败**。在独立验收模式下，再检查面板里的整体验收结论。

## 上一次桌面实跑发生了什么

这组测试来自 DSH 0.2.2-rc.5、插件 0.4.0 的一次真实会话。当时主模型拟好了两项计划，旧版插件却拦住了写入计划文件的操作。测试者把模型原文保存为 `plan.md` 并提示导入。随后主模型写了两个实现，原有 12 项测试全部通过，两项独立验收和整体验收也都通过。两个函数都由主模型实现。

0.4.4 修复了识别桌面工具 `file_path` 参数的问题。本次发布重新运行了该会话交付的实现和原始测试，仍是 **12/12**。首页的新版界面图使用同一题材的演示数据。[版本记录](../../../CHANGELOG.md) · [0.5.0 界面导览](../../interface.md)

## 再试一次分析转开发

在一份新的示例目录里，先要求「只读这两份测试，给我开发计划」。等分析交付后，在**同一会话**发「按开发计划执行」。这次要观察的是实施计划能否单独建立，第一项是否开始执行。若已开启计划确认，在右栏点「确认计划并继续」。

如果在实现 T2 时补充约束，可以直接说「补上重复单位的错误处理，继续当前任务」。这次变化属于正在执行的计划，未受影响的通过记录会保留。[会话切换回归](https://github.com/003jia/dsh-long-task-review-mode/blob/v0.5.0/tests/implementation-handoff.mjs) · [计划修订回归](https://github.com/003jia/dsh-long-task-review-mode/blob/v0.5.0/tests/feedback-revision.mjs)
