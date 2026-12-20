import fs from 'node:fs';
import {
  blobs, changedPaths, git, hasHan, isLayerB, isLayerC, main, matches, options, readJson, resolveCommit, scan, sourceFile,
} from './common.mjs';

const lines = (source) => (source ?? '').replace(/\r\n/g, '\n').split('\n');
const startAt = (line, size) => size ? line - 1 : line;
const endAt = (range) => range.start + range.size;
const contains = (range, line) => line >= range.start && line < endAt(range);
const overlaps = (a, b) => a.size && b.size
  ? a.start < endAt(b) && b.start < endAt(a)
  : contains(a, b.start) || contains(b, a.start) || a.start === b.start;

function readHunks(root, from, to, files) {
  const result = new Map();
  for (let begin = 0; begin < files.length; begin += 75) {
    const patch = git(root, '-c', 'core.quotePath=false', 'diff', '--no-renames', '--no-ext-diff',
      '--no-textconv', '--no-color', '--src-prefix=a/', '--dst-prefix=b/', '--unified=0',
      from, ...(to ? [to] : []), '--', ...files.slice(begin, begin + 75));
    let file;
    let hunks;
    for (const line of patch.split('\n')) {
      if (line.startsWith('diff --git ')) { file = undefined; hunks = undefined; }
      else if (!hunks && /^--- a\//.test(line)) file = line.slice(6).replace(/\t$/, '');
      else if (!hunks && /^\+\+\+ b\//.test(line)) file = line.slice(6).replace(/\t$/, '');
      else if (file && line.startsWith('@@ ')) {
        const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
        if (!match) throw new Error(`Unrecognized Git hunk: ${file}`);
        const [, before, n = '1', after, m = '1'] = match;
        if (!hunks) result.set(file, hunks = []);
        hunks.push({ old: { start: startAt(+before, +n), size: +n }, next: { start: startAt(+after, +m), size: +m } });
      }
    }
  }
  return result;
}

function mapRange(range, edits) {
  const intersecting = edits.filter((edit) => overlaps(range, edit.old));
  const boundary = (point) => {
    let shift = 0;
    for (const edit of edits) {
      if (edit.old.start > point) break;
      if (contains(edit.old, point)) return edit.next.start;
      shift += edit.next.size - edit.old.size;
    }
    return point + shift;
  };
  const start = Math.min(boundary(range.start), ...intersecting.map((edit) => edit.next.start));
  const end = Math.max(boundary(endAt(range)), ...intersecting.map((edit) => endAt(edit.next)));
  return { start, size: Math.max(0, end - start) };
}

function located(file, source) {
  return scan(file, source).map((item) => ({
    ...item, line: source.slice(0, item.start).split('\n').length - 1,
  }));
}

function lineSkeleton(source, item) {
  if (source.slice(item.start, item.end).includes('\n')) return undefined;
  const begin = source.lastIndexOf('\n', item.start - 1) + 1;
  const end = source.indexOf('\n', item.end);
  return `${source.slice(begin, item.start)}\0${source.slice(item.end, end === -1 ? source.length : end)}`.trim();
}

const location = (range) => range.size ? `${range.start + 1}${range.size > 1 ? `-${endAt(range)}` : ''}` : `after ${range.start}`;
const safeText = (text) => /(?:token|password|secret|api[_ -]?key|authorization)\s*[:=]|https?:\/\/\S+[?@]/i.test(text)
  ? '[redacted]' : text.slice(0, 180);

main(() => {
  const { root, from, to, history, output } = options({
    root: 'value', from: 'value', to: 'value', history: 'value', output: 'value',
  });
  if (!from || !history) throw new Error('Usage: l10n-residual.mjs --from REF --history REF --to REF [--root PATH] [--output PATH]');
  const published = resolveCommit(root, history);
  for (const [base, tip] of [[from, published], [from, to], [to, 'HEAD']]) {
    if (git(root, 'merge-base', base, tip).trim() !== base) throw new Error(`${tip} must descend from ${base}`);
  }
  const upstreamPaths = new Set(changedPaths(root, from, to));
  const overlap = changedPaths(root, from, published).filter((file) => upstreamPaths.has(file));
  const layerCFiles = overlap.filter(isLayerC);
  const files = overlap.filter(isLayerB);
  const outsideScope = overlap.filter((file) => !isLayerB(file) && !isLayerC(file));
  const old = blobs(root, from, files);
  const historic = blobs(root, published, files);
  const upstream = blobs(root, to, files);
  const edits = readHunks(root, from, published, files);
  const upstreamEdits = readHunks(root, from, to, files);
  const replayEdits = readHunks(root, to, undefined, files);
  const memory = readJson('zh-Hans.json');
  const sections = { MISSING_AT_ANCHOR: [], AMBIGUOUS: [], REMOVED: [] };
  let historicalHanHunks = 0, observedHunks = 0;
  for (const file of files) {
    const historicLines = lines(historic.get(file));
    const historicSlots = located(file, historic.get(file));
    const oldSlots = located(file, old.get(file));
    const changes = upstreamEdits.get(file) ?? [];
    const upstreamLines = lines(upstream.get(file));
    let local;
    if (upstream.has(file)) {
      try { local = fs.readFileSync(sourceFile(root, file), 'utf8'); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    const localLines = lines(local);
    const localSlots = located(file, local);
    for (const edit of edits.get(file) ?? []) {
      const historicBlock = historicLines.slice(edit.next.start, endAt(edit.next));
      const hanLines = historicBlock.map((text, i) => ({ text: text.trim(), line: edit.next.start + i }))
        .filter(({ text }) => hasHan(text));
      if (!hanLines.length) continue;
      historicalHanHunks++;
      const oldCandidates = oldSlots.filter((item) => contains(edit.old, item.line));
      const translations = historicSlots.filter((item) => contains(edit.next, item.line) && hasHan(item.text));
      const historicalCandidates = translations.map((item) => ({
        line: item.line + 1, text: safeText(item.text),
        hasAsset: oldCandidates.some((candidate) =>
          candidate.context === item.context && matches(memory, file, candidate)?.[1].zh === item.text),
      }));
      const assetCount = historicalCandidates.filter((item) => item.hasAsset).length;
      const targetRange = mapRange(edit.old, changes);
      const localRange = mapRange(targetRange, replayEdits.get(file) ?? []);
      const localBlock = localLines.slice(localRange.start, endAt(localRange));
      const localCandidates = localSlots.filter((item) => contains(localRange, item.line));
      const sameBlock = localBlock.length >= historicBlock.length && localBlock.some((_, index) =>
        historicBlock.every((line, i) => line.trim() === localBlock[index + i]?.trim()));
      if (local !== undefined && sameBlock) { observedHunks++; continue; }

      const knownTranslationSeen = translations.length > 0 && translations.every((item) =>
        localCandidates.some((candidate) => candidate.context === item.context && candidate.text === item.text));
      const coveredHanLines = hanLines.every(({ line }) => translations.some((item) => item.line === line));
      if (knownTranslationSeen && historicBlock.length === 1 && edit.old.size === 1 &&
          oldCandidates.length === 1 && translations.length === 1) {
        const skeleton = lineSkeleton(old.get(file), oldCandidates[0]);
        if (skeleton && skeleton === lineSkeleton(historic.get(file), translations[0])) {
          observedHunks++;
          continue;
        }
      }
      const oldBlock = lines(old.get(file)).slice(edit.old.start, endAt(edit.old));
      const anchorStillPresent = oldBlock.length > 0 && upstreamLines.some((_, index) =>
        oldBlock.every((value, i) => value.trim() === upstreamLines[index + i]?.trim()));
      const upstreamTouchesAnchor = changes.some((change) => overlaps(edit.old, change.old));
      const textSeenElsewhere = hanLines.some(({ text }) => localLines.some((line, i) =>
        line.trim() === text && !contains(localRange, i)));
      const removed = !upstream.has(file) || (edit.old.size > 0 && changes.some((change) =>
        change.next.size === 0 && change.old.start <= edit.old.start && endAt(change.old) >= endAt(edit.old)) &&
        !anchorStillPresent && !textSeenElsewhere);
      const category = removed ? 'REMOVED'
        : upstreamTouchesAnchor || localBlock.some(hasHan) || textSeenElsewhere || local === undefined || !edit.old.size
          ? 'AMBIGUOUS' : 'MISSING_AT_ANCHOR';
      const sameSkeletons = translations.every((item) => {
        const skeleton = lineSkeleton(historic.get(file), item);
        return skeleton && oldCandidates.some((candidate) => candidate.context === item.context &&
          skeleton === lineSkeleton(old.get(file), candidate));
      });
      const kind = historicBlock.some((line) => /\$(?:\{|[\w_])/.test(line)) ? 'interpolation'
        : historicBlock.length !== edit.old.size || !coveredHanLines || !sameSkeletons ? 'structural-or-unscanned' : 'copy';
      sections[category].push({
        file, kind, asset: !assetCount ? 'no-exact-context-memory-match'
          : assetCount !== translations.length || !coveredHanLines ? 'partial-context-memory-match' : 'exact-context-memory-match',
        base: location(edit.old), history: location(edit.next), upstream: location(targetRange), worktree: location(localRange),
        historicalHanLines: hanLines.map(({ line }) => line + 1),
        historicalCandidates,
      });
    }
  }
  const counts = Object.fromEntries(Object.entries(sections).map(([key, rows]) => [key, {
    hunks: rows.length, files: new Set(rows.map((item) => item.file)).size,
    hanLines: rows.reduce((total, row) => total + row.historicalHanLines.length, 0),
    noExactAssetMatch: rows.filter((item) => item.asset === 'no-exact-context-memory-match').length,
    partialAssetMatch: rows.filter((item) => item.asset === 'partial-context-memory-match').length,
    interpolation: rows.filter((item) => item.kind === 'interpolation').length,
    structuralOrUnscanned: rows.filter((item) => item.kind === 'structural-or-unscanned').length,
  }]));
  const stats = {
    from, history: published, to, overlappingFiles: overlap.length, layerBFiles: files.length,
    layerCFiles, outsideScope, historicalHanHunks, observedHunks, counts,
  };
  if (output) {
    const report = [
      '# 历史译文残留复核', '',
      `基线 \`${from}\`；旧译提交 \`${published}\`；目标 \`${to}\`。`, '',
      '仅扫描上游及旧译都改动的 Layer B 文件；检测含汉字的旧译新增行，包括历史扫描器未识别的行。', '',
      '按 Git 差异块统计。行映射及译文检测均为启发式；位置改写、移动、替代文案及扫描遗漏需人工核查。未扫描未含汉字的纯结构差异。', '',
      `交集 ${overlap.length} 个文件；Layer B ${files.length} 个；旧译含汉字 ${historicalHanHunks} 块，实测已有 ${observedHunks} 块。`, '',
      ...Object.entries(counts).map(([key, value]) =>
        `- ${key}: ${value.hunks} 块，${value.files} 个文件，${value.hanLines} 个历史汉字行；` +
        `插值 ${value.interpolation} 块、结构变化或未识别 ${value.structuralOrUnscanned} 块、` +
        `未找到精确位置词条 ${value.noExactAssetMatch} 块，仅部分匹配 ${value.partialAssetMatch} 块。`),
      '', '## Layer C（优先核查）', '', ...layerCFiles.map((file) => `- ${file}`),
      '', '## 其他交集（脚本不扫描）', '', ...outsideScope.map((file) => `- ${file}`),
      ...Object.entries(sections).flatMap(([key, rows]) => ['', `## ${key}`, '', ...rows.map((row) =>
        `- ${row.file} · ${row.kind} · ${row.asset} · 基线:${row.base} · 旧译:${row.history} · ` +
        `上游:${row.upstream} · 工作树:${row.worktree} · 历史汉字行:${row.historicalHanLines.join(', ')}` +
        `${row.historicalCandidates.length ? ` · 扫描候选：${row.historicalCandidates.map(({ line, text, hasAsset }) =>
          `${line} ${JSON.stringify(text)}${hasAsset ? '' : '（无精确词条）'}`).join('、')}` : ''}`)]), '',
    ];
    fs.writeFileSync(output, report.join('\n'));
  }
  console.log(JSON.stringify({ ...stats, ...(!output && { sections }) }, null, 2));
});
