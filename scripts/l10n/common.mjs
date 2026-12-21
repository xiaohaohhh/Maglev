import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scanTs } from './ts-scan.mjs';
import { scanKotlin } from './kotlin.mjs';

export const directory = fileURLToPath(new URL('../../l10n/', import.meta.url));
export const readJson = (name) => JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8'));
export const writeJson = (name, value) => fs.writeFileSync(path.join(directory, name), `${JSON.stringify(value, null, 2)}\n`);
export const git = (root, ...args) => execFileSync('git', args, {
  cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
});
export const splitPaths = (output) => output.split('\0').filter(Boolean);
export const resolveCommit = (root, ref) => git(root, 'rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`).trim();
export const changedPaths = (root, from, to) => splitPaths(git(root, 'diff', '--no-renames', '--name-only', '-z', from, to));
export const trackedPaths = (root) => splitPaths(git(root, 'ls-files', '-z'));
export const treePaths = (root, ref) => splitPaths(git(root, 'ls-tree', '-r', '--name-only', '-z', ref));

// Batch reads keep Windows process startup from dominating a scan of hundreds of files.
export function blobs(root, ref, files) {
  const result = new Map();
  for (let begin = 0; begin < files.length; begin += 100) {
    const batch = files.slice(begin, begin + 100);
    if (batch.some((name) => /[\r\n]/.test(name))) throw new Error('Newline in Git path');
    const buffer = execFileSync('git', ['cat-file', '--batch'], {
      cwd: root, input: `${batch.map((name) => `${ref}:${name}`).join('\n')}\n`, maxBuffer: 64 * 1024 * 1024,
    });
    let offset = 0;
    for (const name of batch) {
      const end = buffer.indexOf(10, offset);
      if (end === -1) throw new Error(`Missing Git response for ${name}`);
      const header = buffer.toString('utf8', offset, end);
      offset = end + 1;
      if (header.endsWith(' missing')) continue;
      const match = /^[a-f0-9]+ blob (\d+)$/.exec(header);
      if (!match) throw new Error(`Expected a blob: ${name}`);
      const size = Number(match[1]);
      result.set(name, buffer.toString('utf8', offset, offset + size));
      offset += size + 1;
    }
  }
  return result;
}

export function options(schema) {
  const out = {};
  const args = process.argv.slice(2);
  while (args.length) {
    const flag = args.shift();
    if (!flag.startsWith('--') || !Object.hasOwn(schema, flag.slice(2))) throw new Error(`Unknown option: ${flag}`);
    const name = flag.slice(2);
    if (Object.hasOwn(out, name)) throw new Error(`Repeated option: ${flag}`);
    out[name] = schema[name] === 'boolean' ? true : args.shift();
    if (!out[name] || (typeof out[name] === 'string' && out[name].startsWith('--'))) throw new Error(`Missing value: ${flag}`);
  }
  out.root = git(path.resolve(out.root ?? fileURLToPath(new URL('../..', import.meta.url))), 'rev-parse', '--show-toplevel').trim();
  if (Boolean(out.from) !== Boolean(out.to)) throw new Error('Use --from and --to together');
  if (out.from) {
    out.from = resolveCommit(out.root, out.from);
    out.to = resolveCommit(out.root, out.to);
  }
  return out;
}

const layerC = readJson('layer-c-files.json');
const ignored = new Set(readJson('ignore.json').strings);
const glossary = readJson('glossary.json');
const controlled = new Set(layerC.files);
const patterns = (layerC.patterns ?? []).map((item) => new RegExp(item));
export const isLayerC = (file) => controlled.has(file) || layerC.prefixes.some((prefix) => file.startsWith(prefix)) ||
  patterns.some((pattern) => pattern.test(file));
export const isLayerB = (file) => !isLayerC(file) && (file === 'plugins/withShareIntents.js' ||
  /^(?:app|components|constants|utils)\/.*\.(?:tsx?|jsx?)$/.test(file) ||
  /^modules\/maglev-engine\/android\/src\/main\/.*\.kt$/.test(file));
export const hasHan = (value) => /\p{Script=Han}/u.test(value);
export const scopedKey = (file, candidate) => `${file}::${candidate.context}::${candidate.text}`;
export const rawEnglish = (key) => key.startsWith('@') || !key.includes('::') ? key : key.slice(key.indexOf('::', key.indexOf('::') + 2) + 2);

export function scan(file, source) {
  if (!source || !isLayerB(file)) return [];
  return (file.endsWith('.kt') ? scanKotlin : scanTs)(source, file).filter((item) => !ignored.has(item.text));
}

// Expressions are opaque. Balance braces while ignoring quotes and comments within them.
export function placeholders(text, kotlin = false) {
  const result = [];
  const pattern = kotlin ? /\$\{|\$[\p{L}_][\p{L}\p{N}_]*|\{[\w.:-]+\}|%(?:(?:\d+)\$)?[sd]|\n|\\n/gu
    : /\$\{|\{[\w.:-]+\}|%(?:(?:\d+)\$)?[sd]|\n|\\n/g;
  for (let match; (match = pattern.exec(text));) {
    const token = match[0];
    if (token === '${') {
      let depth = 1, quote = '', i = pattern.lastIndex;
      for (; i < text.length && depth; i++) {
        const c = text[i], next = text[i + 1];
        if (quote) {
          if (c === '\\') i++;
          else if (c === quote) quote = '';
        } else if (c === '/' && next === '*') {
          const end = text.indexOf('*/', i + 2);
          if (end < 0) break;
          i = end + 1;
        } else if (c === '/' && next === '/') {
          const end = text.indexOf('\n', i + 2);
          if (end < 0) break;
          i = end;
        } else if (c === "'" || c === '"' || c === '`') quote = c;
        else if (c === '{') depth++;
        else if (c === '}') depth--;
      }
      if (depth) throw new Error('Unbalanced interpolation');
      result.push(text.slice(match.index, i));
      pattern.lastIndex = i;
    } else if (token === '\n') result.push('\n');
    else if (kotlin && token.startsWith('$')) result.push(`\${${token.slice(1)}}`);
    else result.push(token);
  }
  return result.sort();
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const protectedRules = glossary.protected.map((word) => [word, new RegExp(
  `(?<![A-Za-z0-9_])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_])`, 'g',
)]);

export function validateEntry(key, entry, allowDraft = false) {
  if (entry?.archived) return '';
  if (!entry || typeof entry.zh !== 'string' || !entry.zh.trim() ||
      !Array.isArray(entry.placeholders) || !['normal', 'high_risk'].includes(entry.risk) ||
      !['approved', 'draft', 'needs_review'].includes(entry.status)) return 'invalid entry shape';
  if (!allowDraft && entry.status !== 'approved') return `unreviewed: ${entry.status}`;
  const en = rawEnglish(key);
  const kotlin = entry.syntax === 'kotlin' || (key.includes('.kt::') && key !== en);
  try {
    const expected = placeholders(en, kotlin);
    const actual = placeholders(entry.zh, kotlin);
    const expressionRewrite = entry.placeholderMode === 'expression';
    if (expressionRewrite) return '';
    const expectedValues = expressionRewrite ? expected.filter((token) => !token.includes('===')).sort() : expected;
    const actualValues = expressionRewrite ? actual.filter((token) => !token.includes('===')).sort() : actual;
    const savedValues = [...entry.placeholders].sort();
    if ((!expressionRewrite && !same(expected, actual)) ||
        (expressionRewrite && expected.filter((token) => token.startsWith('${')).length !== actual.filter((token) => token.startsWith('${')).length) ||
        !same(expectedValues, actualValues) ||
        !same(expectedValues, savedValues)) {
      return 'placeholder mismatch';
    }
  } catch (error) {
    return error.message;
  }
  for (const [word, rule] of protectedRules) {
    if ((en.match(rule)?.length ?? 0) > (entry.zh.match(rule)?.length ?? 0)) return `protected term missing: ${word}`;
  }
  if (Object.hasOwn(glossary.terms, en) && !entry.zh.includes(glossary.terms[en])) return `preferred term missing: ${glossary.terms[en]}`;
  return '';
}

export function riskOf(file, context, en, zh) {
  return /permission|security|onboarding|delete(sheet|files|dialog)|removeFiles|privateBrowsing|disclaimer|unsafe|allowLocal/i.test(`${file}/${context}`) ||
    /\b(?:permission|unsafe|untrusted|unverified|malware|disclaimer|at your own risk|cannot be undone|permanently|(?:delete|erase|wipe)\b.{0,30}\b(?:data|files?|settings)|only (?:if you|allow|trust))\b|权限|不可信|安全风险|恶意|不可恢复|无法撤销|永久删除|免责声明|仅允许.*信任/i.test(`${en}\n${zh}`)
    ? 'high_risk' : 'normal';
}

export function englishCandidate(item) {
  try {
    if (hasHan(item.text)) return false;
    let prose = item.text;
    for (const token of item.kotlinInterpolations ?? placeholders(item.text)) {
      if (token.startsWith('$')) prose = prose.replace(token, ' ');
    }
    return /[A-Za-z]{2}/.test(prose);
  } catch {
    return false;
  }
}

export function matches(memory, file, item) {
  const key = scopedKey(file, item);
  if (Object.hasOwn(memory, key)) return [key, memory[key]];
  if (Object.hasOwn(memory, item.text)) return [item.text, memory[item.text]];
  return null;
}

export function approvedMatch(memory, file, item, includeDraft = false) {
  const match = matches(memory, file, item);
  if (!match || (match[1].status !== 'approved' &&
      !(includeDraft && ['draft', 'needs_review'].includes(match[1].status))) || match[1].archived ||
      Boolean(match[1].syntax === 'kotlin') !== file.endsWith('.kt')) return null;
  if (riskOf(file, item.context, item.text, match[1].zh) === 'high_risk' &&
      (match[0] !== scopedKey(file, item) || match[1].risk !== 'high_risk')) return null;
  return match;
}

export function renderChanges(source, replacements) {
  let result = source;
  let boundary = source.length;
  for (const { item, replacement } of [...replacements].sort((a, b) => b.item.start - a.item.start)) {
    if (item.end > boundary || item.start < 0 || item.start >= item.end) throw new Error('Overlapping or invalid source spans');
    result = result.slice(0, item.start) + replacement + result.slice(item.end);
    boundary = item.start;
  }
  return result;
}

export function sourceFile(root, file) {
  const target = path.join(root, file);
  const local = path.relative(fs.realpathSync(root), fs.realpathSync(target));
  if (local.split(path.sep).join('/') !== file || fs.lstatSync(target).isSymbolicLink()) {
    throw new Error(`Refusing to follow an alias or symbolic link: ${file}`);
  }
  return target;
}

export function main(run) {
  try {
    run();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
