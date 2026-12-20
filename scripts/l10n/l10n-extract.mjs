import fs from 'node:fs';
import path from 'node:path';
import {
  approvedMatch, blobs, changedPaths, directory, englishCandidate, isLayerB, isLayerC, main, matches, options, readJson,
  riskOf, scan, treePaths,
} from './common.mjs';

main(() => {
  const { root, from, to, 'dry-run': dry, output } = options({
    root: 'value', from: 'value', to: 'value', 'dry-run': 'boolean', output: 'value',
  });
  if (!from || (dry && output)) throw new Error('Usage: l10n-extract.mjs --from REF --to REF [--dry-run | --output PATH]');
  const memory = readJson('zh-Hans.json');
  const paths = changedPaths(root, from, to);
  const files = paths.filter(isLayerB);
  const before = blobs(root, from, files);
  const after = blobs(root, to, files);
  const survivors = new Set(treePaths(root, to));
  const sections = { REUSED: [], CHANGED: [], NEW: [], ORPHANED: [] };
  const seen = new Set();
  const orphanCandidates = new Map();
  for (const file of files) {
    const old = new Map();
    for (const item of scan(file, before.get(file)).filter(englishCandidate)) {
      old.set(item.context, item);
      const known = matches(memory, file, item);
      if (known && !known[1].archived) {
        orphanCandidates.set(known[0], { file, en: item.text, key: known[0] });
      }
    }
    for (const item of scan(file, after.get(file)).filter(englishCandidate)) {
      const known = matches(memory, file, item);
      const previous = old.get(item.context);
      if (known) seen.add(known[0]);
      if (previous?.text === item.text) continue;
      const risk = riskOf(file, item.context, item.text, '');
      const reuse = approvedMatch(memory, file, item);
      const kind = reuse ? 'REUSED' : previous ? 'CHANGED' : 'NEW';
      sections[kind].push({ file, context: item.context, en: item.text, ...(previous ? { previous: previous.text } : {}), risk });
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
  const counts = Object.fromEntries(Object.entries(sections).map(([key, rows]) => [key, rows.length]));
  const stats = { from, to, changedFiles: paths.length, layerBFiles: files.length, layerCFiles: layerC, ...counts,
    globalKeysPendingReview: provisional.length };
  if (!dry) {
    const report = [
      '# 汉化差异报告', '', `\`${from}\` → \`${to}\``, '',
      ...Object.entries(counts).map(([kind, count]) => `- ${kind}: ${count}`),
      '', '候选按源码位置统计；位置判断为启发式，需要人工确认。ORPHANED 仅列为待归档，不删除或改写词典。',
      '', '## Layer C', '', ...layerC.map((file) => `- ${file}`),
      ...[...Object.entries(sections), ['跨文件词条待核查', provisional]].flatMap(([kind, rows]) => [
        '', `## ${kind}`, '', ...rows.map((row) =>
          `- ${row.file} · ${row.risk ?? 'review'} · ${JSON.stringify(row.en)}${row.previous ? ` （原 ${JSON.stringify(row.previous)}）` : ''}${row.context ? ` · ${row.context}` : ''}`),
      ]), '',
    ];
    fs.writeFileSync(output ?? path.join(directory, 'diff-report.md'), report.join('\n'));
  }
  console.log(JSON.stringify(stats, null, 2));
});
