import fs from 'node:fs';
import ts from 'typescript';
import {
  approvedMatch, changedPaths, englishCandidate, isLayerB, main, options, readJson, renderChanges, scan, sourceFile,
  trackedPaths, validateEntry,
} from './common.mjs';

main(() => {
  const { root, from, to, 'dry-run': dry, 'include-draft': includeDraft } =
    options({ root: 'value', from: 'value', to: 'value', 'dry-run': 'boolean', 'include-draft': 'boolean' });
  const memory = readJson('zh-Hans.json');
  for (const [key, entry] of Object.entries(memory)) {
    const error = validateEntry(key, entry, true);
    if ((entry.status === 'approved' || includeDraft) && error) throw new Error(`Invalid translation (${error}): ${key}`);
  }
  const changed = from ? new Set(changedPaths(root, from, to)) : null;
  const plans = [];
  let slots = 0;
  for (const file of trackedPaths(root).filter((file) => isLayerB(file) && (!changed || changed.has(file)))) {
    let target;
    try { target = sourceFile(root, file); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    const before = fs.readFileSync(target, 'utf8');
    const replacements = [];
    for (const item of scan(file, before)) {
      if (!englishCandidate(item)) continue;
      const match = approvedMatch(memory, file, item, includeDraft);
      if (!match) continue;
      const entry = match[1];
      const replacement = item.render(entry.zh);
      if (replacement !== before.slice(item.start, item.end)) replacements.push({ item, replacement });
    }
    if (!replacements.length) continue;
    const after = renderChanges(before, replacements);
    if (!file.endsWith('.kt') && ts.createSourceFile(file, after, ts.ScriptTarget.Latest, true).parseDiagnostics.length) {
      throw new Error(`Invalid TypeScript/JavaScript after rendering: ${file}`);
    }
    plans.push({ target, file, before, after, count: replacements.length });
    slots += replacements.length;
  }
  if (!dry) {
    for (const plan of plans) {
      if (fs.readFileSync(plan.target, 'utf8') !== plan.before) throw new Error(`Source changed during scan: ${plan.file}`);
    }
    for (const plan of plans) fs.writeFileSync(plan.target, plan.after);
  }
  console.log(JSON.stringify({
    dryRun: Boolean(dry), files: plans.length, appliedSlots: slots,
    ...(dry ? { changes: plans.map(({ file, count }) => ({ file, count })) } : {}),
  }, null, 2));
});
