# 阶段 1：v1.6 回放与 v1.7 预演

## v1.6 回放

- 基线 `64ab4ac2e167bd98fefdfc370d29eedb88326d79`，对照 `e57dd87676bfd306ee1eef1f9b2d53951d1eb6a0`。
- 历史差异 453 个文件：Layer B 295 个，Layer C 156 个，另有 `app.json` 和 `scripts/gen-licenses.js` 在通用工具范围外。
- 翻译记忆库 3,699 条，其中 82 条 `high_risk`。干净 worktree 改写 226 个文件、4,263 个匹配位置，无超范围文件；再次预演为零改动。
- 71/295 个文件完全还原（忽略换行格式）；6,738/11,494 行历史新增和删除内容被复现。按文件、正负方向、行文本及出现次数计数。
- 224 个文件未精确还原。主要原因：历史版本新增了错误转换、设置或语言处理逻辑；AST 结构发生变动；原译写法改动了插值、禁译词、标点或引号；保守规则没有配对 Kotlin 原始字符串、插值内部文案或动态拼接。
- 导入明确拒绝 128 次配对：93 次无法安全重建插值、插值顺序或转义，27 次违反受保护字串，4 次占位符不守恒，4 次分属不同历史 diff 块。另有未被扫描器识别的改动，不计在这个拒绝数内。

## v1.7 只读预演

`node scripts/l10n/l10n-extract.mjs --from 64ab4ac2 --to cb3bf5d3 --dry-run`

| 指标 | 数量 |
| --- | ---: |
| 上游变更文件 | 877 |
| Layer B 扫描文件 | 382 |
| Layer C 受影响文件 | 88 |
| `REUSED` | 1,142 |
| `CHANGED` | 82 |
| `NEW` | 564 |
| `ORPHANED`（按位置限定） | 340 |
| 跨文件通用词条待核查 | 138 |

候选按位置计数，只统计范围内新增或改变的候选；结构调整也可能表现为新位置。`ORPHANED` 是待归档清单，旧词条保留在词典。预演未生成 `diff-report.md`，也未修改 v1.7 源码。

### Layer C 受影响文件

- 文档和逻辑：`README.md`、`constants/aboutCopy.ts`、`constants/filterListsCopy.ts`、`constants/releaseNotes.generated.ts`、`context/EngineContext.tsx`、`utils/settingsIndex.ts`、`utils/videoSites.ts`。
- 发布说明与测试数据：`release-notes/1.7.md`、`release-notes/1.7.thanks.md`、`scripts/fixtures/settings-intents.json`。
- 原生测试，相对于 `modules/maglev-engine/android/src/test/java/com/maglev/engine/`：`CodecProbeTest.kt`、`RestartPolicyTest.kt`、`browser/BlocklistTest.kt`、`browser/LocalHostTest.kt`、`service/CompletionPolicyTest.kt`、`storage/SafCopyTempTest.kt`、`videosites/VideoNoticesTest.kt`、`videosites/VideoSiteInfoTest.kt`、`videosites/VideoSitesTest.kt`。
- JS 检查（69 个，以下名称套用 `scripts/test-<名称>.js`）：
  - `032-ui`、`a11y-015`、`accents`、`add-flow`、`add-menu`、`added-tray`、`admission`、`auto-retry`、`blocks`
  - `browser-contract`、`browser-find`、`browser-found-files`、`browser-found-lifecycle`、`browser-hardening`、`browser-history-ui`、`browser-integration`、`browser-overlay`、`browser-saveto`、`browser-tabs-ui`、`browser-transfers`、`browser-tray-video-first`、`browser-ui`
  - `card-icon`、`clipboard-prompt`、`crash-safety`、`design-system`、`dialog`、`download-limit`、`download-native`、`download-parts`、`engine-restart`、`fdroid-repo`、`file-health-ui`、`hide-gallery`、`highlights`、`link-refused`、`motion`、`network-change`
  - `p3-reality-contracts`、`page-url-sent`、`peer-timeout`、`play-storage`、`plugins`、`private-browsing`、`probe-hosts`、`process-text`、`quick-share`、`resume-held`、`search-skeleton`、`search`
  - `settings-coverage`、`settings-search`、`stats-screen`、`stats`、`subtitle-requests`、`subtitles-flow`、`subtitles-row`、`subtitles-settings`、`subtitles`、`swipe`、`textfield`、`transfers-ui`
  - `update-native`、`update`、`url-download`、`ux-014-adds`、`ux-014-search-feeds`、`ux-027`、`video-sites`
