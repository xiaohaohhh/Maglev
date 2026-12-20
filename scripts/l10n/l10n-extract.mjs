import fs from 'node:fs';
import path from 'node:path';
import {
  approvedMatch, blobs, changedPaths, directory, englishCandidate, git, isLayerB, isLayerC, main, matches, options,
  readJson, riskOf, scan, sourceFile, treePaths,
} from './common.mjs';

const count = (rows) => new Set(rows.map(({ key, en }) => key ?? en)).size;
const lineAt = (source, character) => source.slice(0, character).split('\n').length;
const atContext = (items) => new Map(items.map((item) => [item.context, item]));

main(() => {
  const { root, from, to, 'dry-run': dry, output, worktree, 'plan-only': planOnly } = options({
    root: 'value', from: 'value', to: 'value', 'dry-run': 'boolean', output: 'value',
    worktree: 'boolean', 'plan-only': 'boolean',
  });
  if (!from || (dry && output) || (worktree && planOnly)) {
    throw new Error('Usage: l10n-extract.mjs --from REF --to REF [--worktree | --plan-only] [--dry-run | --output PATH]');
  }
  const canObserve = !planOnly && git(root, 'merge-base', to, 'HEAD').trim() === to;
  if (worktree && !canObserve) throw new Error('The target worktree HEAD must descend from --to');
  const memory = readJson('zh-Hans.json');
  const paths = changedPaths(root, from, to);
  const files = paths.filter(isLayerB);
  const before = blobs(root, from, files);
  const after = blobs(root, to, files);
  const survivors = new Set(treePaths(root, to));
  const sections = { REUSED: [], CHANGED: [], NEW: [], ORPHANED: [] };
  const seen = new Set();
  const orphanCandidates = new Map();
  const globals = new Map();
  const observation = { REPLAYED: [], TODO: [], VERIFY: [] };
  for (const file of files) {
    const old = new Map();
    for (const item of scan(file, before.get(file)).filter(englishCandidate)) {
      old.set(item.context, item);
      const known = matches(memory, file, item);
      if (known && !known[1].archived) {
        orphanCandidates.set(known[0], { file, en: item.text, key: known[0] });
      }
    }
    const upstream = after.get(file);
    let local, observed;
    if (canObserve && upstream !== undefined) {
      try { local = fs.readFileSync(sourceFile(root, file), 'utf8'); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      observed = atContext(scan(file, local));
    }
    for (const item of scan(file, upstream).filter(englishCandidate)) {
      const known = matches(memory, file, item);
      const previous = old.get(item.context);
      if (known) seen.add(known[0]);
      const reuse = approvedMatch(memory, file, item);
      if (reuse?.[0] === item.text) globals.set(item.text, (globals.get(item.text) ?? 0) + 1);
      if (previous?.text === item.text) continue;
      const risk = known?.[1].risk === 'high_risk' ? 'high_risk' : riskOf(file, item.context, item.text, known?.[1].zh ?? '');
      const kind = reuse ? 'REUSED' : previous ? 'CHANGED' : 'NEW';
      const row = { file, line: lineAt(upstream, item.start), context: item.context, en: item.text,
        ...(previous ? { previous: previous.text } : {}), risk };
      sections[kind].push(row);
      if (canObserve) {
        const actual = observed.get(item.context);
        let sameRendering = false;
        if (reuse && actual) {
          try {
            sameRendering = item.render(reuse[1].zh) === local.slice(actual.start, actual.end);
          } catch {
            // An approved entry may still have an incompatible literal representation at this position.
          }
        }
        const observedKind = reuse && actual && (actual.text === reuse[1].zh || sameRendering) ? 'REPLAYED'
          : actual?.text === item.text ? 'TODO' : 'VERIFY';
        observation[observedKind].push({ ...row, kind, ...(actual && { localLine: lineAt(local, actual.start), local: actual.text }) });
      }
    }
  }
  // A global key may still be used in an unchanged file. Keep it unless its scope can be verified.
  const provisional = [];
  for (const [key, item] of orphanCandidates) {
    if (seen.has(key)) continue;
    if (key === item.en) provisional.push(item);
    else sections.ORPHANED.push({ ...item, reason: survivors.has(item.file) ? 'scoped slot changed or disappeared' : 'file removed' });
  }
  const layerC = paths.filter(isLayerC);
  const layerCGroups = {
    'P1 设置搜索': layerC.filter((file) => file === 'utils/settingsIndex.ts' || /settings-(?:coverage|search|intents)/.test(file)),
    'P1 错误与站点文案': layerC.filter((file) => /(?:\/videoSites\.ts|\/filterListsCopy\.ts|\/EngineContext\.tsx|\/addErrorNotice\.ts|\/feedErrorCopy\.ts)$/.test(file)),
    'P2 关于页与版本说明': layerC.filter((file) => /^(?:README\.md|constants\/(?:aboutCopy|releaseNotes\.generated)\.tsx?|release-notes\/.*)$/.test(file)),
    'P2 APK 更新器与契约': layerC.filter((file) => /(?:app\/settings\/updates\.tsx|\/update\/|\/MaglevEngineModule\.kt|scripts\/test-(?:about-updates|update|update-native)\.js)$/.test(file) ||
      /(?:^utils\/update\/|\/src\/main\/.*\/update\/)/.test(file)),
  };
  const grouped = new Set(Object.values(layerCGroups).flat());
  layerCGroups['P3 其余测试与受控文件'] = layerC.filter((file) => !grouped.has(file));
  const summarize = (groups) => Object.fromEntries(Object.entries(groups).map(([key, rows]) => [key, {
    unique: count(rows), positions: rows.length,
    highRiskPositions: rows.filter((row) => row.risk === 'high_risk').length,
    highRiskUnique: count(rows.filter((row) => row.risk === 'high_risk')),
  }]));
  const planned = summarize(sections);
  const observed = canObserve ? summarize(observation) : null;
  const stats = { from, to, changedFiles: paths.length, layerBFiles: files.length, layerCFiles: layerC,
    ...Object.fromEntries(Object.entries(planned).map(([key, value]) => [key, value.positions])),
    planned, observed, globalReusedKeys: globals.size, globalReusedPositions: [...globals.values()].reduce((sum, n) => sum + n, 0),
    globalKeysPendingReview: provisional.length,
    layerCGroups: Object.fromEntries(Object.entries(layerCGroups).map(([group, members]) => [group, members.length])) };
  if (!dry) {
    const group = (kind, rows) => ['', `## ${kind}`, '', ...[...rows].sort((a, b) =>
      Number(b.risk === 'high_risk') - Number(a.risk === 'high_risk')).map((row) =>
      `- ${row.file}${row.line ? `:${row.line}` : ''} · ${row.risk ?? 'review'} · ${JSON.stringify(row.en)}` +
      `${row.previous ? ` （原 ${JSON.stringify(row.previous)}）` : ''}${row.context ? ` · ${row.context}` : ''}` +
      `${row.localLine ? ` · 工作树:${row.localLine} ${JSON.stringify(row.local)}` : ''}${row.reason ? ` · ${row.reason}` : ''}`)];
    const counts = (value) => Object.entries(value).map(([kind, item]) =>
      `- ${kind}: ${item.unique} 条，${item.positions} 个位置，其中疑似高风险 ${item.highRiskUnique} 条 / ${item.highRiskPositions} 个位置`);
    const report = [
      '# 汉化差异报告', '', `\`${from}\` → \`${to}\``, '',
      '计划：按上游两个版本计算。分类内按原文去重，待归档按词条键去重；同一原文可出现在不同分类中。',
      '', ...counts(planned),
      '', `跨文件通用译文：变更文件中有 ${globals.size} 条可复用（${stats.globalReusedPositions} 个位置，含原样保留的位置）；${provisional.length} 条待核查。`,
      '', '位置判断为启发式。ORPHANED 仅列为待归档，不删除或改写词典。',
      '', '## Layer C（优先人工核查）',
      ...Object.entries(layerCGroups).flatMap(([heading, members]) => [
        '', `### ${heading}（${members.length}）`, '', ...members.map((file) => `- ${file}`),
      ]),
      ...(observed ? ['', '工作树：仅核查本次上游新增或改变的候选。REPLAYED 表示实测与记忆库译文相同，TODO 表示实测原文仍在，VERIFY 表示位置或文案待核查。',
        '', ...counts(observed), ...group('TODO（工作树仍为原文）', observation.TODO),
        ...group('VERIFY（工作树需核查）', observation.VERIFY)] : ['', '未检查回放工作树。']),
      ...Object.entries(sections).flatMap(([kind, rows]) => group(kind, rows)),
      ...group('跨文件词条待核查', provisional), '',
    ];
    fs.writeFileSync(output ?? path.join(directory, 'diff-report.md'), report.join('\n'));
  }
  console.log(JSON.stringify(stats, null, 2));
});
