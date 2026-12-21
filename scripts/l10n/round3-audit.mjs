import fs from 'node:fs';
import { git, options, scan, sourceFile, treePaths } from './common.mjs';

const { root, output } = options({ root: 'value', output: 'value' });
const snapshot = git(root, 'show', '898fe1d1:l10n/residual-report.md');
const upstream = new Set(treePaths(root, 'cb3bf5d3'));
const files = new Map();
const rows = [];
let group = '';
for (const line of snapshot.split('\n')) {
  if (line.startsWith('## ')) group = line.slice(3);
  if (group !== 'MISSING_AT_ANCHOR' && group !== 'AMBIGUOUS') continue;
  const match = /^- (.*?) · interpolation · .*? · 基线:(.*?) · 旧译:(.*?) · 上游:(.*?) · 工作树:(.*?) ·/.exec(line);
  if (!match) continue;
  const [, file, base, historical, target] = match;
  let local = files.get(file);
  if (!local && upstream.has(file)) {
    const text = fs.readFileSync(sourceFile(root, file), 'utf8');
    local = { text, entries: scan(file, text) };
    files.set(file, local);
  }
  const quoted = line.split('扫描候选：')[1]?.match(/"(?:[^"\\]|\\.)*"/g) ?? [];
  const historic = quoted.map((item) => JSON.parse(item));
  const matches = historic.map((value) => local?.entries.filter((item) => item.text === value) ?? []);
  const exact = matches.length > 0 && matches.every((items) => items.length === 1);
  const present = exact ? matches.map(([item]) => local.text.slice(0, item.start).split('\n').length) : [];
  const status = !local ? 'D' : exact ? 'B：旧译候选仍在' : '待逐项复核';
  const evidence = !local ? 'v1.7 Git 树中原路径已不存在；未判定是否有替代入口'
    : exact ? `同文件当前 AST/源码扫描命中旧译字面量：${present.join('、')}；未证明覆盖整个历史块`
      : '没有足以认定整个块的唯一译文证据';
  rows.push({ file, base, historical, target, status, evidence, exact: exact && Boolean(local) });
}
const counts = {
  total: rows.length,
  confirmedOldCopy: rows.filter((row) => row.exact).length,
  removedPaths: rows.filter((row) => row.status === 'D').length,
  unresolved: rows.filter((row) => row.status === '待逐项复核').length,
};
console.log(JSON.stringify(counts));
if (output) {
  const table = rows.map(({ file, base, historical, target, status, evidence }, i) =>
    `| ${i + 1} | \`${file}\` | ${base} → ${historical} → ${target} | ${status} | ${evidence} |`);
  fs.writeFileSync(output, [
    '# 小轮 3：272 个历史候选的源码复查索引', '',
    '固定使用 `898fe1d1` 的候选集合。B 表示同文件有唯一匹配的旧译字面量，只覆盖报告中抽到的文案；不能证明整个差异块或仍可达的所有路径均已翻译。D 只表示原路径已不存在。', '',
    `共 ${counts.total} 块，${counts.confirmedOldCopy} 块有旧译字面量证据，${counts.removedPaths} 块原路径移除，${counts.unresolved} 块仍待逐项复核。`, '',
    '| # | 文件 | 基线 → 旧译 → 上游行 | 证据分类 | 当前证据 |',
    '| ---: | --- | --- | --- | --- |', ...table, '',
  ].join('\n'));
}
