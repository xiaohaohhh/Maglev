# Maglev 简体中文版可持续同步与维护规范

## 1. 核心原则与红线

- 只同步上游正式 Release：以 `main` 和 `v<major>.<minor>(.<patch>)` 为基准，确认 Release 已正式发布。不要直接合入上游 `dev`，也不要把预发行或仅有 Git tag 的版本当作正式 Release。
- 本地 `main` 和远端 `origin/main` 始终与 `upstream/main` 镜像一致，不承载 fork 自有提交。操作前检查分歧，只允许快进；有分歧就报告并暂停。
- 翻译和审校全部在本地完成。GitHub Actions 禁止配置或调用翻译 API。
- Android 工程由 Expo CNG 生成。只在独立的干净构建工作区运行 `npx expo prebuild --platform android --clean`；不编辑、依赖、提交或清理现有未跟踪的 `android/`，不写入本机绝对路径。可维护的原生改动落在 `app.json`、`plugins/` 或 `modules/maglev-engine/android/`。
- 保留正式包名 `com.maglev`、PR 测试包名 `com.maglev.pr`、上游 `versionCode` 编码规则、四类 APK（universal、arm64-v8a、armeabi-v7a、x86_64）及 16 KB 对齐。基础码为 `major * 10000 + minor * 100 + patch`；APK 码为基础码乘十加 ABI 尾数（依次为 `0`、`4`、`1`、`3`）。
- 补丁冲突、已有译文改写和高风险安全文案必须交人工审核；保留待审原文与差异，未经确认不得静默覆盖或标记通过。

## 2. 分支与基线

| 名称 | 职责 |
| --- | --- |
| `upstream` | `https://github.com/Kaos599/Maglev.git`，只用于 fetch，禁用 push；用 `git config remote.upstream.tagOpt --no-tags` 关闭自动抓取标签。 |
| `main` | `upstream/main` 的干净镜像。 |
| `zh-hans` | 汉化版主干。 |
| `sync/vX.Y` | 从上游目标 Release tag 创建的临时迁移分支；补丁版使用完整版本号。 |
| `l10n/upstream-base.json` | 记录基线版本、tag、解析到的 commit 和同步日期；同步时更新。 |

## 3. 分层维护

工程改动、翻译资产、逻辑与测试分层审查并分别提交，不把三层塞进同一个大提交。

**Layer A：工程补丁**

- 应用身份：在 `app.json` 使用 `Maglev 中文版`；在 `README.md`、`constants/aboutCopy.ts` 标注汉化身份与对应上游版本。
- APK 更新来源：由 `utils/update/check.ts`、`utils/update/index.ts`、原生 `UpdatePicker.kt` 等统一使用 `xiaohaohhh/Maglev`。自有更新密钥与签名链配置完成并验证前，停用应用 APK 的自动检查、下载和安装，更新入口仅打开本 fork Releases 页面，不拉取官方英文 APK。
- 首版执行决策：阶段 1 只资产化 v1.6 译文；APK 更新器改动延至阶段 2，直接在 `sync/v1.7` 实施。届时同时关闭手动、自动及回退检查、原生 APK 下载与安装入口，取消旧后台更新任务并阻止旧通知发起安装；设置页仅打开 fork Releases，独立的数据列表更新继续运行。
- 构建与检查适配：单独维护 `plugins/withAbiSplits.js`、`scripts/slim-python-runtime.py` 的跨平台改动，以及 `scripts/test-copy-voice.js` 对中文句首与标点的规则。将可独立验证的补丁做成原子提交；升级时优先逐条 cherry-pick。

**Layer B：外置译文资产**

使用仓库已有的 `typescript` Compiler API 处理 TS、TSX、JS；Kotlin 走单独的源码识别规则。不要新增 `i18next` 或重型 AST 依赖。

| 路径 | 职责 |
| --- | --- |
| `l10n/zh-Hans.json` | 翻译记忆库：`zh`、`status`（`approved` / `needs_review` / `draft`）、`risk`（`normal` / `high_risk`）、`placeholders`。 |
| `l10n/glossary.json` | 统一术语和禁译词。 |
| `l10n/ignore.json` | 经确认保留英文的白名单。 |
| `scripts/l10n/l10n-apply.mjs` | 将已审核译文回放到干净上游 TS、TSX、JS、Kotlin 源码；遇到歧义停下审核。 |
| `scripts/l10n/l10n-extract.mjs` | 只扫描 `git diff --name-only old..new` 指定的变更文件，生成 `l10n/diff-report.md`，分类 `REUSED`、`CHANGED`、`NEW`、`ORPHANED`；废弃词条归档，不硬删。 |
| `scripts/l10n/l10n-check.mjs` | 检查占位符守恒、禁译词、未审 `draft` 及变更文件中明显未翻译的 UI 字符串。 |

**Layer C：逻辑性本地化与测试**

- `utils/settingsIndex.ts`：中文展示标题、中文关键词和中英双语搜索。
- `utils/addErrorNotice.ts`、`utils/feedErrorCopy.ts`、`utils/videoSites.ts`：中文错误映射与第三方原文透传边界。
- 同步维护依赖界面文案的 JS 检查脚本及 Kotlin 单测。能用稳定 ID 验证行为的测试使用 ID；明确用于验证译文的测试保留文案断言。

## 4. 翻译边界与质量

- 占位符与控制字符必须守恒，包括 `${expr}`、`{var}`、`%s`、`%d`、`\n`。译文应自然、清楚，并保留可执行的恢复办法。
- 保留品牌和名称（`Maglev`、`Android`、`GitHub`、`yt-dlp`、`SAF`、`F-Droid` 等）、协议与技术词（`HTTP/HTTPS`、`TLS`、`DNS`、`SOCKS5`、`Magnet`、`Torrent`、`DHT`、`Tracker`、`Peer`、`WebDAV`、`URI/URL`、`SHA-256`、ABI 名）以及代码标识符。
- 将权限申请、安全警告、不可逆删除、免责声明、第三方源风险标为 `high_risk`；人工审核前不得投入发布，不得弱化或省略风险。
- 第三方站点或来源动态返回的文本，以及未收录的远程错误，不强行机翻。应用自己的错误提示可按稳定错误码提供中文文案。

## 5. 同步步骤

1. 执行 `git fetch upstream`，用只读的 `git ls-remote --tags upstream` 查找标签，并核对目标是已正式发布的上游 Release。附注标签使用 `^{}` 行给出的提交，轻量标签使用标签行给出的提交。快进同步 `main`，从核实过的上游提交创建 `sync/vX.Y`，更新并核对 `l10n/upstream-base.json`。若缺少该提交对象，可用 `git fetch --no-tags upstream <commit>` 单独获取，避免把上游标签写入本地 `refs/tags/`。
2. 逐条应用 Layer A 的工程补丁。出现冲突时先报告影响文件与差异，待人工确认后继续。
3. 运行 `l10n-apply.mjs` 回放已有译文，再用 `l10n-extract.mjs` 对新旧基线的变更文件生成 `l10n/diff-report.md`。
4. 在本地翻译 `NEW`、`CHANGED`，更新 Layer C 与相关测试。待审清单突出 `high_risk` 和 `CHANGED`；人工确认后标为 `approved`，再次运行 `l10n-apply.mjs`。
5. 运行 `l10n-check.mjs`、`node scripts/run-checks.js --no-models --quiet`、`npx tsc --noEmit` 和 `git diff --check`。涉及状态机或模型时另跑 `npm run models` 与 `npm run check`。记录各项结果，失败先修复。
6. 推送同步分支，按需构建测试 APK 并完成真机冒烟。验证通过后合入 `zh-hans`，按发布规则打正式 tag 并发布。推送前确认标签解引用后的提交与已推送的 `zh-hans` 最新提交一致；若 fork 远端已有同名标签且指向其他提交，暂停核实，禁止强推覆盖。

## 6. CI、签名与发布状态

- 复用上游 `ci.yml`、`_rust-android.yml`、`release-apk.yml` 的构建、16 KB 校验及后置重签能力。仅新增轻量 `upstream-watch.yml`，检测新正式 Release 后创建 Draft PR；禁止在其中翻译或自动合入。
- 分清三个状态：**代码已推送**、**测试 APK 可用**（`com.maglev.pr` 或 Pre-release）、**正式 Release 已发布**。只有用 fork 自有固定 Release Keystore 签名的正式产物才能承诺中文版之间可覆盖升级。
- 正式 Release Notes 注明：从官方英文版迁移需先卸载原版再安装本 fork；中文版正式版之间使用相同包名和本 fork 的固定签名。APK 签名密钥与更新元数据签名密钥分开管理，值不得进入仓库或日志。

## 7. 验证与真机冒烟

- 自动门禁：TypeScript、`run-checks.js`、`git diff --check`、`l10n-check`、CNG clean prebuild、16 KB 对齐、`zipalign` 与签名校验。静态检查不能证明汉化完整。
- 正式发版前完成 10–15 分钟真机冒烟并记录设备、Android 版本、APK 版本及结果：冷启动与权限引导；核心下载、空态和多选态；上游新版 Changelog 新增功能；设置页中英文搜索；原生快速分享菜单 `使用 Maglev 下载` 和系统通知；异常弹窗和关于页；从上一汉化正式版覆盖升级。
