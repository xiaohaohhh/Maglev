#!/usr/bin/env node
// 0.14 UX: Search rows and preview, Feeds focus refresh and "new" markers, plain settings wording.
// Static checks on the sources plus pure helpers. Needs Node 22.18+ (runs TypeScript directly).

process.removeAllListeners('warning');

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

// --- Search: row, badge, preview -----------------------------------------------------------
const row = read('components/search/ResultRow.tsx');
const search = read('app/(tabs)/search.tsx');
check('sharing helper exists', exists('components/search/sharing.ts'));
if (exists('components/search/sharing.ts')) {
  const s = require('../components/search/sharing.ts');
  check('0 sharing reads in Chinese', s.sharingBadge(0) === '0 人分享');
  check('1 sharing reads in Chinese', s.sharingBadge(1) === '分享人数较少：1 人');
  check('the hint explains that a torrent relies on its sharers', /种子通过分享者提供的内容进行下载/.test(s.sharingHint(0)) && /种子通过分享者提供的内容进行下载/.test(s.sharingHint(1)) && s.sharingHint(5) === null);
  check('1 seeder is flagged low', typeof s.sharingBadge(1) === 'string' && s.isLowShare(1));
  check('12 seeders has no badge', s.sharingBadge(12) === null && !s.isLowShare(12));
  check('unknown counts are not flagged', s.sharingBadge(undefined) === null && !s.isLowShare(undefined));
  check('plain words include sharing and downloading counts in Chinese', s.sharingWords(12, 3) === '12 人分享，3 人下载');
  check('plain words with no activity counts in Chinese', s.sharingWords(0, 0) === '0 人分享，0 人下载');
  check('plain words for unknown counts are Chinese', s.sharingWords(undefined, undefined) === '分享人数未知');
  check('hide-no-one filter drops 0 only', s.passesResultFilter({ seeders: 0 }, { hideDead: true, minBytes: 0 }) === false && s.passesResultFilter({ seeders: 5 }, { hideDead: true, minBytes: 0 }) === true);
  check('hide-no-one keeps unknown counts', s.passesResultFilter({ seeders: undefined }, { hideDead: true, minBytes: 0 }) === true);
  check('min size filter', s.passesResultFilter({ seeders: 5, sizeBytes: 10 }, { hideDead: false, minBytes: 100 }) === false);
  check('max size filter drops big files, keeps unknown sizes', s.passesResultFilter({ seeders: 5, sizeBytes: 200 }, { hideDead: false, minBytes: 0, maxBytes: 100 }) === false && s.passesResultFilter({ seeders: 5 }, { hideDead: false, minBytes: 0, maxBytes: 100 }) === true);
}
check('row shows the zero-seeder badge', /sharingBadge/.test(row));
check('row is dimmed for low sharing', /isLowShare/.test(row) && /opacity/.test(row));
check('whole row opens the preview (onOpen)', /onOpen/.test(row) && /Pressable/.test(row));
check('row keeps the quick add', /添加 \$\{name\}/.test(row) && /onAdd/.test(row));
check('row label says sharing, not seeds', !/seeds/.test(row.replace(/\/\*[\s\S]*?\*\//g, '')));
check('preview sheet exists', exists('components/search/ResultPreviewSheet.tsx'));
if (exists('components/search/ResultPreviewSheet.tsx')) {
  const p = read('components/search/ResultPreviewSheet.tsx');
  check('preview has Add and Open page', /'添加'/.test(p) && /label="打开页面"/.test(p));
}
check('search wires the preview', /ResultPreviewSheet/.test(search));
check('added feedback offers to view the transfer', /useAddedTray\(/.test(search) && /accessibilityLabel="在传输中查看"[\s\S]*?>查看</.test(read('components/search/AddedTray.tsx')));
const sortSheet = read('components/search/SortFilterSheet.tsx');
check('sort labels use Chinese sharing wording', /seeders: '分享人数最多'/.test(sortSheet) && /分享人数较多/.test(sortSheet));
check('header filter is labelled 搜索来源', /accessibilityLabel=\{`搜索来源，已启用/.test(search));
check('sort sheet has a result filter', /onValueChange=\{onHideNoShareChange\}/.test(sortSheet) && /SortFilterSheet/.test(search));
check('search uses oneTapAddNote', /oneTapAddNote/.test(search) && /MobileDataSheet/.test(search));
check('mobile data sheet exists', exists('components/search/MobileDataSheet.tsx'));

// --- Feeds ---------------------------------------------------------------------------------
const feeds = read('app/(tabs)/feeds.tsx');
check('feeds refreshes on focus (throttled)', /useFocusEffect/.test(feeds) && /REFRESH_MIN_MS/.test(feeds) && /2 \* 60/.test(feeds));
check('feeds has no Alert.alert', !/Alert\.alert/.test(feeds) && !/\bAlert\b/.test(feeds));
check('remove feed asks in a sheet', /<Sheet visible=\{!!removing\}[\s\S]{0,120}title=\{`移除/.test(feeds));
check('leaving the tab no longer marks everything seen', !/Leaving the tab marks everything shown as seen/.test(feeds));
check('Mark all seen exists', /label="全部标为已读"/.test(feeds));
check('opening an item marks it seen', /markSeen/.test(feeds));
check('feeds uses oneTapAddNote', /oneTapAddNote/.test(feeds) && /MobileDataSheet/.test(feeds));

// --- Wording -------------------------------------------------------------------------------
const screen = read('components/ui/Screen.tsx');
check('Screen title is not upper-cased', !/textTransform/.test(screen) && !/toUpperCase/.test(screen));
const settingsDir = path.join(root, 'app/settings');
const caps = [];
for (const f of fs.readdirSync(settingsDir)) {
  const src = fs.readFileSync(path.join(settingsDir, f), 'utf8');
  for (const m of src.matchAll(/SettingsPage title="([^"]+)"/g)) if (m[1] === m[1].toUpperCase() && /[A-Z]{2}/.test(m[1])) caps.push(`${f}: ${m[1]}`);
}
check('settings page titles are sentence case', caps.length === 0, caps.join('; '));
const queue = read('components/settings/QueueSection.tsx');
check('queue: seeding rows use Chinese wording', /进行中的下载/.test(queue) && /同时做种数量/.test(queue) && /做种直到上传达体积的 N 倍/.test(queue));
const copy = read('constants/copy.ts');
check('copy: empty transfers title', /none: \{ title: '暂无下载'/.test(copy));
check('copy: Wi-Fi wait title', /waitingForNetwork: \{ title: '等待 Wi-Fi' \}/.test(copy));

console.log(failed ? `\nux-014 search/feeds: ${failed} failed` : '\nux-014 search/feeds: all passed');
process.exit(failed ? 1 : 0);
