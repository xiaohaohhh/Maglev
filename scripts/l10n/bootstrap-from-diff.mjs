import {
  blobs, changedPaths, englishCandidate, git, hasHan, isLayerB, isLayerC, main, options, placeholders, readJson,
  resolveCommit, riskOf, scan, scopedKey, treePaths, validateEntry, writeJson,
} from './common.mjs';

function historicalHunks(root, from, to, files) {
  const hunks = new Map();
  let bucket;
  for (const line of git(root, '-c', 'core.quotePath=false', 'diff', '--no-ext-diff', '--no-color',
    '--no-renames', '--unified=0', from, to, '--', ...files).split('\n')) {
    if (line.startsWith('diff --git ')) bucket = undefined;
    if (line.startsWith('+++ b/')) {
      const file = line.slice(6).replace(/\t$/, '');
      bucket = [];
      hunks.set(file, bucket);
    }
    const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (hunk && bucket) bucket.push([Number(hunk[1]), Number(hunk[2] ?? 1), Number(hunk[3]), Number(hunk[4] ?? 1)]);
  }
  return hunks;
}

function lineIndex(text) {
  const starts = [0];
  for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1);
  return (offset) => {
    let left = 0, right = starts.length;
    while (left + 1 < right) {
      const mid = (left + right) >>> 1;
      if (starts[mid] <= offset) left = mid;
      else right = mid;
    }
    return left + 1;
  };
}

main(() => {
  const { root, from = readJson('upstream-base.json').commit, to = resolveCommit(root, 'e57dd876'), 'dry-run': dry } =
    options({ root: 'value', from: 'value', to: 'value', 'dry-run': 'boolean' });
  const paths = changedPaths(root, from, to);
  const files = paths.filter(isLayerB);
  const old = blobs(root, from, files);
  const next = blobs(root, to, files);
  const hunks = historicalHunks(root, from, to, files);
  const pairs = [];
  const byFile = new Map();
  const reasons = new Map();
  const rejected = (reason) => reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  for (const file of files) {
    const before = scan(file, old.get(file));
    const after = new Map(scan(file, next.get(file)).map((item) => [item.context, item]));
    const oldLine = lineIndex(old.get(file) ?? '');
    const newLine = lineIndex(next.get(file) ?? '');
    const accepted = [];
    for (const item of before) {
      const target = after.get(item.context);
      if (!target || item.text === target.text || !englishCandidate(item) || !hasHan(target.text)) continue;
      const a = oldLine(item.start), b = newLine(target.start);
      const aEnd = oldLine(item.end - 1), bEnd = newLine(target.end - 1);
      if (!(hunks.get(file) ?? []).some(([x, n, y, m]) => n && m &&
        a < x + n && x <= aEnd && b < y + m && y <= bEnd)) {
        rejected('different historical diff hunks');
        continue;
      }
      const syntax = file.endsWith('.kt') ? 'kotlin' : undefined;
      const key = scopedKey(file, item);
      let entry;
      try {
        item.render(target.text);
        entry = {
          zh: target.text, status: 'approved', risk: riskOf(file, item.context, item.text, target.text),
          placeholders: placeholders(item.text, Boolean(syntax)), ...(syntax ? { syntax } : {}),
        };
      } catch {
        rejected('unsupported interpolation or escaping');
        continue;
      }
      const problem = validateEntry(key, entry);
      if (problem) {
        rejected(problem);
        continue;
      }
      const pair = { file, item, key, entry };
      pairs.push(pair);
      accepted.push(pair);
    }
    byFile.set(file, accepted);
  }

  const byText = new Map();
  for (const pair of pairs) {
    if (!byText.has(pair.item.text)) byText.set(pair.item.text, new Map());
    byText.get(pair.item.text).set(pair.key, pair);
  }
  // A global rule is safe on the known baseline only if every matching slot was translated the same way.
  const baseline = treePaths(root, from).filter(isLayerB);
  const unmatched = new Set();
  for (const [file, source] of blobs(root, from, baseline)) {
    for (const item of scan(file, source)) {
      const known = byText.get(item.text);
      if (known && !known.has(scopedKey(file, item))) unmatched.add(item.text);
    }
  }
  const memory = Object.create(null);
  for (const [en, group] of byText) {
    const rows = [...group.values()];
    const { entry } = rows[0];
    if (!unmatched.has(en) && !en.includes('::') && !en.startsWith('@') && rows.every((row) =>
      row.entry.zh === entry.zh && row.entry.syntax === entry.syntax && row.entry.risk === entry.risk)) {
      // Risky copy stays attached to its reviewed location.
      if (entry.risk === 'normal') {
        memory[en] = entry;
        continue;
      }
    }
    for (const row of rows) memory[row.key] = row.entry;
  }
  const sorted = Object.fromEntries(Object.keys(memory).sort().map((key) => [key, memory[key]]));
  if (!dry) {
    // Re-running bootstrap must not discard manual translations or orphan history.
    let existing;
    try { existing = readJson('zh-Hans.json'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (existing && JSON.stringify(existing) !== JSON.stringify(sorted)) {
      throw new Error('Refusing to overwrite an existing translation memory; use --dry-run');
    }
    if (!existing) writeJson('zh-Hans.json', sorted);
  }
  console.log(JSON.stringify({
    from, to, changedFiles: paths.length, layerB: files.length, layerC: paths.filter(isLayerC).length,
    outOfScope: paths.filter((file) => !isLayerB(file) && !isLayerC(file)),
    entries: Object.keys(sorted).length, highRisk: Object.values(sorted).filter((entry) => entry.risk === 'high_risk').length,
    matchedSlots: pairs.length, layerBWithoutPairs: [...byFile].filter(([, rows]) => !rows.length).map(([file]) => file),
    rejected: Object.fromEntries(reasons), historicalDiff: git(root, 'diff', '--shortstat', from, to, '--', ...files).trim(),
  }, null, 2));
});
