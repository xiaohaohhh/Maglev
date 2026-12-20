import fs from 'node:fs';
import {
  blobs, changedPaths, englishCandidate, git, isLayerB, main, options, readJson, scan, sourceFile, validateEntry,
} from './common.mjs';

main(() => {
  const { root, from, to, 'allow-draft': allowDraft } =
    options({ root: 'value', from: 'value', to: 'value', 'allow-draft': 'boolean' });
  const memory = readJson('zh-Hans.json');
  const problems = [];
  for (const [key, entry] of Object.entries(memory)) {
    const problem = validateEntry(key, entry, allowDraft);
    if (problem) problems.push(`Dictionary (${problem}): ${key}`);
  }
  if (from) {
    try { git(root, 'merge-base', '--is-ancestor', to, 'HEAD'); } catch {
      throw new Error('The target worktree must descend from --to');
    }
    const files = changedPaths(root, from, to).filter(isLayerB);
    const before = blobs(root, from, files);
    const after = blobs(root, to, files);
    for (const [file, newSource] of after) {
      const old = new Map(scan(file, before.get(file)).map((item) => [item.context, item.text]));
      const newCopy = scan(file, newSource).filter((item) => item.highConfidence && englishCandidate(item) &&
        old.get(item.context) !== item.text);
      if (!newCopy.length) continue;
      let work;
      try { work = fs.readFileSync(sourceFile(root, file), 'utf8'); } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        problems.push(`Missing changed source: ${file}`);
        continue;
      }
      const candidates = new Set(newCopy.map((item) => `${item.context}\0${item.text}`));
      const originals = new Set(newCopy.map((item) => item.text));
      for (const item of scan(file, work)) {
        if (candidates.has(`${item.context}\0${item.text}`) || (item.highConfidence && originals.has(item.text))) {
          problems.push(`Untranslated: ${file}:${item.context}: ${item.text}`);
        }
      }
    }
  }
  for (const problem of problems.slice(0, 30)) console.error(problem);
  if (problems.length) throw new Error(`${problems.length} localization issue(s)`);
  console.log(`PASS: ${Object.keys(memory).length} entries${from ? ', changed source checked' : ''}.`);
});
