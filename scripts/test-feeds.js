#!/usr/bin/env node
// Feed rule contract tests.
// Runs every vector in scripts/fixtures/feeds/rule-vectors.json against utils/feedRules.ts.
// Needs Node 22.18+ (runs the TypeScript sources directly via type stripping).

process.removeAllListeners('warning');

const fs = require('fs');
const path = require('path');

const vectors = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'feeds', 'rule-vectors.json'), 'utf8'));
const { isInvalidPattern, matchItem, showName } = require('../utils/feedRules.ts');
const { feedErrorCopy, feedBackgroundErrorCopy } = require('../utils/feedErrorCopy.ts');

let passed = 0;
let failed = 0;
for (const [message, want] of [
  ['Could not read My feed.', '无法读取订阅源“My feed”。'],
  ['Could not read 中文订阅.', '无法读取订阅源“中文订阅”。'],
  ['无法读取订阅源“新闻”。', '无法读取订阅源“新闻”。'],
  ['Unexpected failure', '无法读取订阅源，请检查网络后重试。'],
]) {
  if (feedBackgroundErrorCopy(message) === want) passed++;
  else { failed++; console.error(`  FAIL background feed error: ${message}`); }
}
const settings = fs.readFileSync(path.join(__dirname, '..', 'app', 'settings', 'feeds.tsx'), 'utf8');
const worker = fs.readFileSync(path.join(__dirname, '..', 'modules', 'maglev-engine', 'android', 'src', 'main', 'java', 'com', 'maglev', 'engine', 'feeds', 'FeedWorker.kt'), 'utf8');
if (settings.includes('feedBackgroundErrorCopy(status.lastError)') && (worker.match(/无法读取订阅源/g) || []).length === 2 && !worker.includes('Could not read ${feed.name}')) passed++;
else { failed++; console.error('  FAIL background worker and settings use localized errors'); }
for (const [message, want] of [
  ['This address is not an RSS or Atom feed.', '此地址不是 RSS 或 Atom 订阅源。'],
  ['The feed took too long to respond.', '订阅源响应超时，请稍后重试。'],
  ['The feed server answered 404.', '订阅源服务器返回错误（404）。'],
  ['Network request failed', '无法加载此订阅源，请检查网络后重试。'],
]) {
  if (feedErrorCopy(new Error(message)) === want) passed++;
  else { failed++; console.error(`  FAIL feed error: ${message}`); }
}
for (const v of vectors) {
  const got = matchItem(v.rule, v.title, v.seenEpisodes);
  const ok = got.match === v.expect.match && got.episode === v.expect.episode &&
    (v.expect.key === undefined || got.key === v.expect.key);
  if (ok) {
    passed++;
    console.log(`  ok   ${v.note}`);
  } else {
    failed++;
    console.error(`  FAIL ${v.note}: expected ${JSON.stringify(v.expect)}, got ${JSON.stringify(got)}`);
  }
}
const names = [
  ['The.Show.2019.S01E02.1080p.WEB-DL.x264', 'the show'],
  ['The Show S01E02 720p', 'the show'],
  ['1080p.WEB-DL.Show.S01E02', 'show'],
  ['[SubsPlease] Frieren - 12v2 (1080p) [ABCD1234].mkv', 'frieren'],
  ['ubuntu-26.04-desktop-amd64.iso', ''],
  ['1923 S01E01', '1923'],
  ['Show 2024 S01E01', 'show'],
  ['2024 S01E01', '2024'],
  ['1080p.S01E02', '1080p'],
];
for (const [title, want] of names) {
  if (showName(title) === want) passed++;
  else {
    failed++;
    console.error(`  FAIL showName(${title}): expected ${JSON.stringify(want)}, got ${JSON.stringify(showName(title))}`);
  }
}
const editor = fs.readFileSync(path.join(__dirname, '..', 'components', 'feeds', 'RuleEditorSheet.tsx'), 'utf8');
if (editor.includes('每个词都要出现。高级用法：用 /正则表达式/ 匹配标题，例如 /1080p|2160p/。')) {
  passed++;
  console.log('  ok   rule editor explains regex syntax in Chinese');
} else {
  failed++;
  console.error('  FAIL rule editor explains regex syntax in Chinese');
}
if (editor.includes('placeholder="例如：1080p"')) {
  passed++;
  console.log('  ok   rule exclusion placeholder is localized');
} else {
  failed++;
  console.error('  FAIL rule exclusion placeholder is localized');
}
const regex = '/1080p|2160p/';
if (!isInvalidPattern(regex) && matchItem({ include: regex, exclude: '', episodes: 'all' }, 'Show.2160p').match) {
  passed++;
  console.log('  ok   regex example matches a release title');
} else {
  failed++;
  console.error('  FAIL regex example matches a release title');
}
console.log(`\nfeeds: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
