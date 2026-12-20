#!/usr/bin/env node
// Settings regroup (0.25): General / Finding things / Downloads / Network and power / App, a Downloads page,
// Speed and sharing, Power with battery rows only, redirect pages gone, search index in step with the pages.
// Needs Node 22.18+ (imports the TypeScript index directly via type stripping).
process.removeAllListeners('warning');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
let failed = 0;
const check = (name, ok, extra) => {
  if (ok) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
};

async function main() {
  console.log('Settings regroup');
  const list = read('app/(tabs)/settings.tsx');
  const at = (s) => list.indexOf(s);

  // Main list: groups, order, rows.
  const groups = ['应用', '常规', '查找内容', '传输', '网络与电源'];
  const gpos = groups.map((g) => at(`<SectionHeader title="${g}"`));
  check('all five group titles exist', gpos.every((p) => p > 0));
  check('groups run in the agreed order', gpos.every((p, i) => i === 0 || p > gpos[i - 1]));
  check('no leftover connection group', !/SectionHeader title="连接"/.test(list));
  const end = at('</ScrollView>');
  const jsx = groups.map((g, i) => list.slice(gpos[i], i + 1 < groups.length ? gpos[i + 1] : end));
  const listOf = (name) => {
    const m = list.match(new RegExp(`const ${name}\\b[^=]*=([\\s\\S]*?);\\r?\\n`));
    return m ? m[1] : '';
  };
  const titlesIn = (src) => [...src.matchAll(/title: ([^,]+),/g)].map((m) => m[1].replace(/['"]/g, ''));
  const orderOf = (g, listName, expected) => {
    const rows = titlesIn(listOf(listName));
    check(`${g} renders ${listName}`, jsx[groups.indexOf(g)].includes(`${listName}.map`));
    check(`${g} rows are ${expected.join(', ')}`, JSON.stringify(rows) === JSON.stringify(expected), rows.join(', '));
  };
  orderOf('常规', 'generalRows', ['外观', '助手', '浏览器', '通知', '备份与恢复']);
  orderOf('查找内容', 'findRows', ['搜索来源', '自动下载', '字幕']);
  orderOf('网络与电源', 'networkRows', ['网络', '电源']);
  orderOf('应用', 'appRows', ['关于', '更新']);
  {
    const d = jsx[groups.indexOf('传输')];
    const p = ['{...downloadsRow}', '{...speedRow}', '<StorageRow', '{...scheduleRow}', '{...watchRow}'].map((x) => d.indexOf(x));
    check('传输分组按添加、速度、存储、计划和追更顺序排列', p.every((x, i) => x >= 0 && (i === 0 || x > p[i - 1])));
  }
  check('添加与完成行打开下载设置', /title: '添加与完成'[^}]*route: 'downloads'/.test(listOf('downloadsRow')));
  const icons = [...list.matchAll(/icon: '([a-z-]+)', title: '添加与完成'/g)].map((m) => m[1]);
  const gen = read('components/icons.generated.ts');
  check('Downloads row icon exists in the icon set', icons.length === 1 && gen.includes(`"${icons[0]}":`), icons.join());
  check('速度行标题已中文化', /title: '速度与做种'.*route: 'speed'/.test(listOf('speedRow')));
  check('Watches row sits with Downloads, not Finding things', !listOf('findRows').includes('watchCopy'));

  // Downloads page.
  check('app/settings/downloads.tsx exists', exists('app/settings/downloads.tsx'));
  const dl = exists('app/settings/downloads.tsx') ? read('app/settings/downloads.tsx') : '';
  const dpos = ['添加下载', '链接下载', '下载完成后'].map((t) => dl.indexOf(`<SectionHeader title="${t}"`));
  check('downloads.tsx has the three sections in order', dpos.every((p, i) => p > 0 && (i === 0 || p > dpos[i - 1])));
  check('downloads.tsx title is 添加与完成', /<SettingsPage title="添加与完成"/.test(dl));
  check('downloads.tsx has Add without asking and clipboard row', /quickShareCopy\.setting\.title/.test(dl) && /<ClipboardSetting/.test(dl));
  check('downloads.tsx renders Parts then Retry', dl.indexOf('<PartsSection') > 0 && dl.indexOf('<RetrySection') > dl.indexOf('<PartsSection'));
  check('downloads.tsx has completion and restart choices', /完成后关闭/.test(dl) && /重启后继续/.test(dl) && /autoExitOnComplete/.test(dl) && /resumeAfterRestart/.test(dl));
  check('Link downloads sits between Adding and When downloads finish', dl.indexOf('<PartsSection') > dpos[1] && dl.indexOf('<RetrySection') < dpos[2]);
  check('layout registers settings/downloads', read('app/_layout.tsx').includes('name="settings/downloads"'));

  // Moved rows are gone from their old pages.
  const storage = read('app/settings/storage.tsx');
  check('storage.tsx no longer holds the adding rows', !/ClipboardSetting/.test(storage) && !/quickShareCopy/.test(storage) && !/Adding downloads/.test(storage));
  const speed = read('app/settings/speed.tsx');
  check('speed.tsx title is 速度与做种', /<SettingsPage title="速度与做种"/.test(speed) && !/Speed & queue/.test(speed));
  check('speed.tsx keeps Speed and Queue only', /<SpeedSection/.test(speed) && /<QueueSection/.test(speed) && !/PartsSection|RetrySection/.test(speed));
  const power = read('app/settings/power.tsx');
  check('power.tsx has the charging and low-battery settings', /仅充电时/.test(power) && /低于时暂停/.test(power));
  check('power.tsx no longer holds the lifecycle rows', !/Close when done|Resume after restart|autoExitOnComplete|resumeAfterRestart/.test(power));

  // Redirect pages gone.
  const layout = read('app/_layout.tsx');
  for (const f of ['bandwidth', 'queue']) {
    check(`settings/${f}.tsx is deleted`, !exists(`app/settings/${f}.tsx`));
    check(`layout no longer registers settings/${f}`, !layout.includes(`name="settings/${f}"`));
  }

  // Assistant knows the page.
  check('assistant can open the Downloads page', /downloads/.test(read('utils/assistant/tools.ts')) && /downloads: '\/settings\/downloads'/.test(read('utils/assistant/chatView.ts')) && /downloads: '添加与完成'/.test(read('utils/assistant/toolRunner.ts')));
  check('assistant names the Speed page in Chinese', /speed: '速度与做种'/.test(read('utils/assistant/toolRunner.ts')));

  // Search index.
  const { SETTINGS_INDEX } = await import('../utils/settingsIndex.ts');
  const byId = new Map(SETTINGS_INDEX.map((e) => [e.id, e]));
  check('settings search section subtitles are localized', SETTINGS_INDEX.every((e) => !e.section || /[\u3400-\u9fff]/.test(e.section)));
  check('Stats search title matches the visible menu action', byId.get('stats-forget')?.title === '清除历史');
  check('every index entry points at an existing page', SETTINGS_INDEX.every((e) => e.route || exists(`app/settings/${e.page}.tsx`)), SETTINGS_INDEX.filter((e) => !e.route && !exists(`app/settings/${e.page}.tsx`)).map((e) => e.id).join());
  const needSection = SETTINGS_INDEX.filter((e) => ['speed', 'downloads'].includes(e.page) && !(e.section && e.section.length));
  check('every speed and downloads entry has a section', needSection.length === 0, needSection.map((e) => e.id).join());
  const pageSrc = (p) => [`app/settings/${p}.tsx`, 'components/settings/SpeedSection.tsx', 'components/settings/QueueSection.tsx', 'components/settings/PartsSection.tsx', 'components/settings/RetrySection.tsx'].filter(exists).map(read).join('\n') + (p === 'speed' ? read('constants/copy.ts') : ''); // Speed and sharing's Boost mode header comes from the copy file
  const orphan = SETTINGS_INDEX.filter((e) => ['speed', 'downloads', 'storage', 'network', 'feeds', 'scheduling', 'search-providers'].includes(e.page) && e.section && !pageSrc(e.page).includes(e.section));
  check('every section on pages with literal headers appears in that page', orphan.length === 0, orphan.map((e) => `${e.id}:${e.section}`).join());
  const moved = {
    'downloads-add-without-asking': '添加下载',
    'downloads-offer-links': '添加下载',
    'downloads-parts': '链接下载',
    'downloads-retry': '链接下载',
    'downloads-keep-trying': '链接下载',
    'downloads-close-when-done': '下载完成后',
    'downloads-resume-restart': '下载完成后',
  };
  for (const [id, section] of Object.entries(moved)) {
    const e = byId.get(id);
    check(`${id} points to downloads / ${section}`, !!e && e.page === 'downloads' && e.pageTitle === '添加与完成' && e.section === section);
  }
  check('storage-hide-gallery is not under 添加下载', byId.get('storage-hide-gallery')?.section !== '添加下载');
  check('no entry still says Speed & queue', !SETTINGS_INDEX.some((e) => e.pageTitle === 'Speed & queue'));
  check('speed entries say Speed and sharing', SETTINGS_INDEX.filter((e) => e.page === 'speed').every((e) => e.pageTitle === '速度与做种'));

  // Fixtures and flows.
  for (const f of ['.maestro/settings-roundtrip.yaml', '.maestro/settings-screens.yaml']) {
    check(`${f} says Speed and sharing`, !/Speed & queue/.test(read(f)) && /Speed and sharing/.test(read(f)));
  }

  console.log(failed ? `\nsettings regroup: ${failed} failed` : '\nsettings regroup: all passed');
  process.exit(failed ? 1 : 0);
}
main();
