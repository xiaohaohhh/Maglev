#!/usr/bin/env node
// Settings tab grouping (0.14): four titled groups, About alone, Speed and sharing, Notifications page.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const check = (name, ok) => {
  if (ok) console.log(`ok   ${name}`);
  else {
    failed++;
    console.log(`FAIL ${name}`);
  }
};

const index = read('app/(tabs)/settings.tsx');
const at = (s) => index.indexOf(s);

// Group titles, in order.
const titles = ['应用', '常规', '查找内容', '传输', '网络与电源'];
const tpos = titles.map((t) => at(`<SectionHeader title="${t}"`));
check('all five group titles exist', tpos.every((p) => p > 0));
check('groups run App, General, Finding things, Transfers, Network and power', tpos.every((p, i) => i === 0 || p > tpos[i - 1]));

const endPos = at('</ScrollView>');
const jsx = Object.fromEntries(titles.map((t, i) => [t, index.slice(tpos[i], i + 1 < titles.length ? tpos[i + 1] : endPos)]));
const listOf = (name) => {
  const m = index.match(new RegExp(`const ${name}\\b[^=]*=([\\s\\S]*?);\\r?\\n`));
  return m ? m[1] : '';
};
const expected = {
  '常规': ['generalRows', ['外观', '助手', '浏览器', '通知', '备份与恢复']],
  '查找内容': ['findRows', ['搜索来源', '自动下载', '字幕']],
  '传输': [null, ['添加与完成', '速度与做种', '存储', '计划任务']],
  '网络与电源': ['networkRows', ['网络', '电源']],
  '应用': ['appRows', ['关于', '更新']],
};
for (const [g, [list, rows]] of Object.entries(expected)) {
  if (list) check(`${g} renders ${list}`, jsx[g].includes(`${list}.map`));
  for (const r of rows) {
    const where = list ? listOf(list) : listOf('downloadsRow') + listOf('speedRow') + listOf('scheduleRow');
    const ok = r === '存储' ? /<StorageRow/.test(jsx[g]) : where.includes(`title: '${r}'`);
    check(`${r} is in ${g}`, ok);
  }
}
check('Transfers renders its setting rows in order', (() => {
  const d = jsx['传输'];
  const p = ['{...downloadsRow}', '{...speedRow}', '<StorageRow', '{...scheduleRow}', '{...watchRow}'].map((x) => d.indexOf(x));
  return p.every((x, i) => x >= 0 && (i === 0 || x > p[i - 1]));
})());
check('App group is 关于、更新 then Stats, with no sections of their own', /appRows[^=]*=\s*\[\s*\{[^}]*title: '关于'[\s\S]*?title: '更新'/.test(index) && /<SettingsRow key=\{r\.route\} \{\.\.\.r\} \/>\s*\)\)\}\s*<StatsRow \/>/.test(index) && !/SectionHeader title="关于"/.test(index));
check('NeedsAttention banners sit above the groups', at('<NeedsAttention />') > 0 && at('<NeedsAttention />') < tpos[0]);
check('Interface row is titled 外观, route kept', /title: '外观'[^}]*route: 'interface'/.test(index));
check('merged row shows limits and queue', /`\$\{limits\} · \$\{queue\}`/.test(index) && /route: 'speed'/.test(index));
check('Notifications row uses the bell icon', /icon: 'bell', title: '通知'/.test(index));
check('old Bandwidth and Torrents & queue rows are gone', !/title: 'Bandwidth'/.test(index) && !/Torrents & queue/.test(index));

// Appearance page.
const iface = read('app/settings/interface.tsx');
  check('interface.tsx page title is 外观', /SettingsPage title="外观"/.test(iface));
check('interface.tsx no longer holds the notification rows', !/Finished-download alerts/.test(iface) && !/Live progress in status bar/.test(iface));

// Notifications page.
const notif = read('app/settings/notifications.tsx');
check('notifications.tsx has both moved rows', /下载完成提醒/.test(notif) && /状态栏实时进度/.test(notif));
check('notifications.tsx uses SettingsPage and Card', /<SettingsPage title="通知"/.test(notif) && /Card/.test(notif));
check('notifications.tsx keeps the API 36 gate', /Platform\.Version/.test(notif));

// Speed and sharing.
const speed = read('app/settings/speed.tsx');
check('speed.tsx renders SpeedSection under a Speed header', /<SectionHeader title="速度"/.test(speed) && /<SpeedSection/.test(speed));
check('speed.tsx renders QueueSection under a Queue header', /<SectionHeader title="队列"/.test(speed) && /<QueueSection/.test(speed));
check('speed section holds the limits', /下载限制/.test(read('components/settings/SpeedSection.tsx')) && /每个种子的连接数/.test(read('components/settings/SpeedSection.tsx')));
check('queue section holds the queue', /进行中的下载/.test(read('components/settings/QueueSection.tsx')) && /上传到文件大小的指定倍数后停止/.test(read('components/settings/QueueSection.tsx')));
for (const f of ['bandwidth', 'queue']) {
  check(`${f}.tsx redirect page is gone (0.25)`, !fs.existsSync(path.join(root, `app/settings/${f}.tsx`)));
}

// Routes registered.
const layout = read('app/_layout.tsx');
for (const r of ['speed', 'notifications', 'interface', 'downloads']) check(`layout registers settings/${r}`, layout.includes(`name="settings/${r}"`));

// Assistant knows the new sections.
check('assistant open_screen lists speed and notifications', /'speed'/.test(read('utils/assistant/tools.ts')) && /notifications: '\/settings\/notifications'/.test(read('utils/assistant/chatView.ts')) && /speed: '\/settings\/speed'/.test(read('utils/assistant/chatView.ts')));

// No leftover copy.
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const stale = ['app', 'components', 'constants', 'utils'].flatMap(walk).filter((f) => /\.(tsx?|js)$/.test(f) && /When to download/.test(fs.readFileSync(path.join(root, f), 'utf8')));
check('no "When to download" string', stale.length === 0);

console.log(failed ? `\nsettings groups: ${failed} failed` : '\nsettings groups: all passed');
process.exit(failed ? 1 : 0);
