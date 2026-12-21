#!/usr/bin/env node
// 0.14 Transfers: Resume anyway, Done while seeding, Open on finished cards, one merged list, Type a link first.
// Needs Node 22.18+ (runs the TypeScript source directly).
process.removeAllListeners('warning');
const fs = require('fs');
const path = require('path');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

async function main() {
  const m = await import('../components/transfers/model.ts');
  const copy = await import('../utils/downloadCopy.ts');
  const base = { downloadSpeedBytes: 0, uploadSpeedBytes: 2048, downloadedBytes: 1000, totalSizeBytes: 1000, includedBytes: 1000, progressPercent: 100, etaSeconds: -1 };
  const t = (id, state, pausedBy = null, extra = {}) => ({ id, name: id, state, pausedBy, ratio: 0, ...base, ...extra });
  const d = (id, state, extra = {}) => ({ id, name: id, state, pausedBy: null, size: 1000, downloaded: 0, downBps: 0, eta: -1, addedAt: 0, ...extra });

  // Done while seeding
  const seeding = m.torrentStatus(t('a', 'SEEDING'), '—');
  check('seeding has the localized done and seeding status', seeding.lead === '已完成 · 做种中', seeding.lead);
  check('seeding keeps the upload speed slot', seeding.slot === 'upload' && /↑/.test(seeding.value || ''), String(seeding.value));
  const metered = m.torrentStatus(t('a', 'PAUSED', 'seed_metered'), '—');
  check('seed_metered keeps the Wi-Fi hold alongside Done', metered.lead === '已完成 · 等待 Wi-Fi 后做种', metered.lead);
  check('seeding counts in Done', m.matchesFilter(t('a', 'SEEDING'), 'done'));
  check('seeding still counts in Seeding', m.matchesFilter(t('a', 'SEEDING'), 'seeding'));
  check('seed_metered counts in Done, not Paused', m.matchesFilter(t('a', 'PAUSED', 'seed_metered'), 'done') && !m.matchesFilter(t('a', 'PAUSED', 'seed_metered'), 'paused'));
  const r = m.finishedTransfers([t('a', 'COMPLETED'), t('b', 'SEEDING'), t('c', 'PAUSED', 'seed_limit'), t('d', 'PAUSED', 'user'), t('e', 'DOWNLOADING')], [d('x', 'finished'), d('y', 'paused')]);
  check('finishedTransfers includes seeding torrents', JSON.stringify(r.torrents) === '["a","b","c"]', JSON.stringify(r.torrents));
  const cf = m.clearFinishedCopy(2);
  check('Clear finished says seeding stops and files stay', cf.title === '清除 2 个已完成的传输任务？' && cf.confirm === '清除' && /做种的任务会停止/.test(cf.body) && /文件会保留/.test(cf.body), cf.body);

  // Resume anyway
  for (const by of ['wifi_only', 'battery', 'charging_only', 'schedule']) check(`${by} can resume anyway`, m.canResumeAnyway(by));
  for (const by of ['user', 'seed_limit', 'storage_full', 'no_peers', null]) check(`${by} cannot resume anyway`, !m.canResumeAnyway(by));
  check('wifi_only label uses mobile data in Chinese', m.resumeAnywayLabel('wifi_only') === '使用移动数据继续下载');
  check('battery label is Chinese', m.resumeAnywayLabel('battery') === '仍要继续');
  check('explainer line exists in Chinese', copy.WIFI_ANYWAY_NOTE === '仅对此下载生效。「仅 Wi-Fi」设置仍会开启。');
  const dl = copy.downloadActions(d('x', 'paused', { pausedBy: 'wifi_only' }));
  check('link paused for Wi-Fi offers resumeAnyway', dl.some((a) => a.kind === 'resumeAnyway' && a.label === '使用移动数据继续下载'), JSON.stringify(dl));
  const dl2 = copy.downloadActions(d('x', 'paused', { pausedBy: 'battery' }));
  check('link paused for battery offers Resume anyway', dl2.some((a) => a.kind === 'resumeAnyway' && a.label === '仍要继续'));

  // Open on finished cards
  check('seed_limit card action is Open', m.torrentCardAction(t('a', 'PAUSED', 'seed_limit'))?.kind === 'open');
  check('seed_metered card action is Resume anyway-free (no action)', m.torrentCardAction(t('a', 'PAUSED', 'seed_metered')) === null || m.torrentCardAction(t('a', 'PAUSED', 'seed_metered')).kind !== 'resume');
  check('wifi_only card action is resumeAnyway', m.torrentCardAction(t('a', 'PAUSED', 'wifi_only'))?.kind === 'resumeAnyway');
  check('user pause card action is resume', m.torrentCardAction(t('a', 'PAUSED', 'user'))?.kind === 'resume');

  // One merged list, sorted by the current sort
  const items = m.mergeTransfers(
    [t('slow', 'DOWNLOADING', null, { downloadSpeedBytes: 100 }), t('fast', 'DOWNLOADING', null, { downloadSpeedBytes: 5000 })],
    [d('link', 'downloading', { downBps: 1000 })],
    { key: 'downSpeed', dir: 'desc' },
  );
  check('a link between torrents by speed', items.map((i) => i.key).join() === 't:fast,d:link,t:slow', items.map((i) => i.key).join());
  const byName = m.mergeTransfers([t('b', 'DOWNLOADING')], [d('a', 'downloading'), d('c', 'finished')], { key: 'name', dir: 'asc' });
  check('name sort interleaves', byName.map((i) => i.key).join() === 'd:a,t:b,d:c');

  // Static checks
  const index = read('app/(tabs)/index.tsx');
  check('index no longer renders the notice banner', !/\{notice \?/.test(index) && !/dismissNotice/.test(index));
  check('index feeds one list (only the work rows sit above the transfers)', /ListHeaderComponent=\{listHeader\}/.test(index) && /mergeTransfers/.test(index));
  check('Clear finished reachable from every filter (sort sheet)', /onClearFinished=/.test(index) && /onClearFinished/.test(read('components/transfers/SortSheet.tsx')));
  const card = read('components/TransferCard.tsx');
  const dsheet = read('app/download/[id].tsx');
  const dhook = read('components/transfers/useDownloadActions.ts');
  const detail = read('app/torrent/[id].tsx');
  check('torrent card uses resumeAnyway', /resumeAnyway/.test(card) || /onResumeAnyway/.test(card));
  check('torrent detail uses resumeAnyway', /resumeAnyway/.test(detail));
  check('link page uses resumeDownloadAnyway (through the shared handlers)', /resumeDownloadAnyway/.test(dhook) && /actions\.run/.test(dsheet));
  check('link page shows the explainer', /WIFI_ANYWAY_NOTE/.test(dsheet));
  check('link page no longer hides Pause and Resume', !/a\.kind !== 'resume'/.test(dsheet));
  const empty = read('components/transfers/TeachingEmptyState.tsx');
  // 0.15: one primary "Add a link" (the add screen has Paste); the separate Paste link button is gone.
  check('empty state primary is Add a link', /label="添加链接"/.test(empty) && /onAdd/.test(empty));
  check('empty state has no separate Paste link button', !/Paste link/.test(empty));
  const pills = read('components/FilterPills.tsx');
  check('filter pills have a fade edge', /fade/i.test(pills));
  check('seeding is no longer plain "Seeding" on the card', !/line\('Seeding'/.test(read('components/transfers/model.ts')));

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\nux-014 transfers tests passed');
}
main();
