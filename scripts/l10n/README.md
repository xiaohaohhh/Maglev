# 本地汉化工具

从安装了仓库依赖的目录运行下列命令。工具与词典从当前脚本目录加载，`--root` 则指定目标 Git 工作树。构建产物、未跟踪文件和 Layer C 不参与通用回放。

```sh
node scripts/l10n/bootstrap-from-diff.mjs --dry-run
node scripts/l10n/l10n-apply.mjs --root /path/to/clean-worktree --dry-run
node scripts/l10n/l10n-apply.mjs --root /path/to/clean-worktree
node scripts/l10n/l10n-roundtrip.mjs --root /path/to/clean-worktree --from 64ab4ac2 --to e57dd876
node scripts/l10n/l10n-extract.mjs --from 64ab4ac2 --to cb3bf5d3 --dry-run
node scripts/l10n/l10n-check.mjs
node scripts/l10n/l10n-check.mjs --root /path/to/translated-worktree --from OLD --to NEW
```

- `bootstrap` 只导入历史提交两侧可保守配对的文案，不覆盖已有词典。历史纳入的 `approved` 表示复用 v1.6 已发布的译文，仅限原文、上下文和占位符吻合的资产，不代表新版本已审核。
- `apply` 仅回放有效的已审词条，优先 `路径::上下文::原文`。高风险文案仅可使用对应位置审核的词条；换位置、换原文或插值顺序不一致时须人工复核。回放前确认目标 worktree 干净。
- `extract` 默认写 `l10n/diff-report.md`，`--dry-run` 只打印统计。候选按位置计数；`ORPHANED` 为待归档清单，词条保留在词典。跨文件通用词条在仅扫描变更文件时无法确认已彻底消失，单列待核查。确认废弃后可标记 `"archived": true`，回放会忽略。
- `check` 默认校验完整词典。`--allow-draft` 只放宽审核状态；变更检查只覆盖指定范围内新增或改变的高置信候选，在目标工作树查找残留英文。基础术语检查为精确词条或原文中受保护的原样字串，不推断中文语义。
- `roundtrip` 按文件比较文本（忽略 CRLF/LF），改动行覆盖率按同一文件内、同正负方向与同文本的历史 diff 行计数，并计入重复行的次数。它是源码回放指标，不能证明翻译完整或业务语义相同。
