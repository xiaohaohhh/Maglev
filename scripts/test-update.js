#!/usr/bin/env node
// In-app updates: tag parsing, asset choice per ABI, state machine U1,
// the 24 h gate, managed sources, skipped versions, network and safe-to-install rules, issue URL. Pure plus a fake
// fetch. Needs Node 22.18+ (runs the TypeScript source directly).
process.removeAllListeners('warning');

const Module = require('module');
const fs0 = require('fs');

let passed = 0;
let failed = 0;
function check(name, cond, extra) {
  if (cond) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

const SHA = 'a'.repeat(64);
const asset = (tag, abi, over = {}) => ({
  name: `Maglev-${tag}-${abi}.apk`,
  browser_download_url: `https://github.com/Kaos599/Maglev/releases/download/${tag}/Maglev-${tag}-${abi}.apk`,
  digest: `sha256:${SHA}`,
  size: 12345,
  ...over,
});
const release = (tag, over = {}) => ({
  tag_name: tag,
  html_url: `https://github.com/Kaos599/Maglev/releases/tag/${tag}`,
  body: '## What\'s new\n- one',
  draft: false,
  prerelease: false,
  assets: ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'universal'].map((a) => asset(tag, a)),
  ...over,
});

(async () => {
  Module.registerHooks({
    resolve(spec, ctx, next) {
      if (spec === 'expo-sqlite/kv-store') return { url: `stub:${spec}`, shortCircuit: true, format: 'commonjs' };
      if (spec === 'maglev-engine' || (spec === '../lists/index.ts' && ctx.parentURL.endsWith('/utils/update/index.ts'))) {
        return { url: `stub:${spec}`, shortCircuit: true, format: 'module' };
      }
      return next(spec, ctx);
    },
    load(url, ctx, next) {
      if (url === 'stub:maglev-engine') {
        return { format: 'module', shortCircuit: true, source: `
          export const calls = [];
          export const maglevEngine = { configureUpdates: async (...args) => { calls.push(args); } };
        ` };
      }
      if (url === 'stub:../lists/index.ts') {
        return { format: 'module', shortCircuit: true, source: `
          export const calls = [];
          export function startListUpdates() { calls.push('start'); return () => calls.push('stop'); }
        ` };
      }
      if (url === 'stub:expo-sqlite/kv-store') {
        return { format: 'commonjs', shortCircuit: true, source: 'module.exports = { default: { getItemSync: () => null, setItemSync() {} } };' };
      }
      return next(url, ctx);
    },
  });
  const c = await import('../utils/update/check.ts');
  const m = await import('../utils/update/machine.ts');
  const r = await import('../utils/update/rules.ts');
  const prefs = await import('../utils/prefs/update.ts');
  const runtime = await import('../utils/update/index.ts');

  console.log('[tags]');
  check('v0.23 parses', JSON.stringify(c.parseTag('v0.23')) === '{"major":0,"minor":23,"patch":0}');
  check('v1.0.1 parses with a patch', JSON.stringify(c.parseTag('v1.0.1')) === '{"major":1,"minor":0,"patch":1}');
  check('beta, four-part, bare and junk tags are ignored', ['v0.23-beta', 'v0.23.1-beta', 'v1.0.1.2', '0.23', 'v1', 'vx.y', '', null, 7].every((t) => c.parseTag(t) === null));
  check('minor and major compare', c.isNewer('v0.22', '0.21') && c.isNewer('v1.0', '0.99') && c.isNewer('v0.10', '0.9'));
  check('same or older is not newer', !c.isNewer('v0.21', '0.21') && !c.isNewer('v0.20', '0.21') && !c.isNewer('v0.9', '0.10'));
  check('a beta tag is never newer', !c.isNewer('v0.22-beta', '0.21') && !c.isNewer('v0.33-beta', '1.0'));
  check('patch ordering: 1.0 < 1.0.1 < 1.0.2 < 1.1 = 1.1.0 < 1.10', c.isNewer('v1.0.1', '1.0') && c.isNewer('v1.0.2', '1.0.1') && c.isNewer('v1.1', '1.0.2') && c.isNewer('v1.10', '1.1.0') && !c.isNewer('v1.1', '1.1.0') && !c.isNewer('v1.1.0', '1.1') && !c.isNewer('v1.0', '1.0.1') && !c.isNewer('v1.0.1', '1.0.1') && !c.isNewer('v1.1', '1.10'));
  check('a dev or pull request build is older than its own release, never newer than a later one', c.isNewer('v1.4', '1.4-dev.7') && c.isNewer('v1.4', '1.4-pr.12') && c.isNewer('v1.4.1', '1.4-dev.7') && !c.isNewer('v1.3.5', '1.4-dev.7') && !c.isNewer('v1.4', '1.5-dev.1') && !c.isNewer('v1.4', '1.4-nightly.7') && !c.isNewer('v1.4', '1.4-dev'));

  console.log('\n[assets]');
  check('ABI digits', c.abiForVersionCode(214) === 'arm64-v8a' && c.abiForVersionCode(211) === 'armeabi-v7a' && c.abiForVersionCode(213) === 'x86_64' && c.abiForVersionCode(210) === 'universal');
  check('unknown digit or junk has no ABI', c.abiForVersionCode(215) === null && c.abiForVersionCode(-1) === null && c.abiForVersionCode(null) === null && c.abiForVersionCode(2.5) === null);
  for (const [vc, abi] of [[214, 'arm64-v8a'], [211, 'armeabi-v7a'], [213, 'x86_64'], [210, 'universal']]) {
    const info = c.parseRelease(release('v0.22'), { version: '0.21', versionCode: vc });
    check(`versionCode ${vc} picks ${abi}`, !!info && info.apkUrl.endsWith(`-${abi}.apk`) && info.sha256 === SHA && info.version === '0.22' && info.tag === 'v0.22' && info.size === 12345);
  }
  const noDigest = release('v0.22', { assets: [asset('v0.22', 'arm64-v8a', { digest: null })] });
  check('a missing digest means no update for this phone', c.parseRelease(noDigest, { version: '0.21', versionCode: 214 }) === null);
  check('a malformed digest means no update', c.parseRelease(release('v0.22', { assets: [asset('v0.22', 'arm64-v8a', { digest: 'sha1:abc' })] }), { version: '0.21', versionCode: 214 }) === null);
  check('a missing ABI asset means no update', c.parseRelease(release('v0.22', { assets: [asset('v0.22', 'universal')] }), { version: '0.21', versionCode: 214 }) === null);
  check('a wrongly named asset is skipped', c.parseRelease(release('v0.22', { assets: [asset('v0.22', 'arm64-v8a', { name: 'app-arm64.apk' })] }), { version: '0.21', versionCode: 214 }) === null);
  check('digest hex is lowercased', c.parseRelease(release('v0.22', { assets: [asset('v0.22', 'arm64-v8a', { digest: `sha256:${'A'.repeat(64)}` })] }), { version: '0.21', versionCode: 214 }).sha256 === SHA);
  check('not newer gives null', c.parseRelease(release('v0.21'), { version: '0.21', versionCode: 214 }) === null);
  check('draft and prerelease give null', c.parseRelease(release('v0.22', { draft: true }), { version: '0.21', versionCode: 214 }) === null && c.parseRelease(release('v0.22', { prerelease: true }), { version: '0.21', versionCode: 214 }) === null);
  check('notes are capped at 4,000 characters', c.parseRelease(release('v0.22', { body: 'x'.repeat(9000) }), { version: '0.21', versionCode: 214 }).notes.length === 4000);
  check('plain notes drop markdown', c.plainNotes('## Hi\n- **bold** [site](http://x)\n\n\n\nend') === 'Hi\n• bold site\n\nend');

  console.log('\n[offline release parsing]');
  const inst = { version: '0.21', versionCode: 214 };
  const list = [release('v0.24.1-rc'), release('v0.22'), release('v0.23'), release('v0.25', { draft: true }), release('v0.26', { prerelease: true }), release('v0.27', { assets: [asset('v0.27', 'universal')] })];
  const got = c.pickRelease(list, inst);
  check('offers the highest release it can install, skipping unreadable tags, drafts, prereleases and releases with no APK for this phone', got && got.version === '0.23');
  check('up to date gives null', c.pickRelease([release('v0.21'), release('v0.20')], inst) === null && c.pickRelease([], inst) === null);
  check('the old JS fallback transport is absent', !('checkForUpdate' in c));

  console.log('\n[24 h gate and managed sources]');
  const NOW = 1_800_000_000_000;
  const H = 3600_000;
  check('never checked is due', m.autoCheckDue({ now: NOW, lastCheckAt: null, autoCheck: true, managedBy: null }));
  check('23 h ago is not due', !m.autoCheckDue({ now: NOW, lastCheckAt: NOW - 23 * H, autoCheck: true, managedBy: null }));
  check('24 h ago is due', m.autoCheckDue({ now: NOW, lastCheckAt: NOW - 24 * H, autoCheck: true, managedBy: null }));
  check('a clock set back is due', m.autoCheckDue({ now: NOW, lastCheckAt: NOW + H, autoCheck: true, managedBy: null }));
  check('the toggle off is never due', !m.autoCheckDue({ now: NOW, lastCheckAt: null, autoCheck: false, managedBy: null }));
  for (const by of ['fdroid', 'obtainium', 'play']) check(`managed by ${by} is never due`, !m.autoCheckDue({ now: NOW, lastCheckAt: null, autoCheck: true, managedBy: by }));

  console.log('\n[U1 transitions]');
  const info = c.parseRelease(release('v0.22'), inst);
  const run = (events, from = m.initialState) => events.reduce((s, e) => m.reduce(s, e), from);
  const kind = (s) => s.kind;
  const found = [{ type: 'check' }, { type: 'checked', info, skippedVersion: null, manual: false }];
  check('Idle -> Checking', kind(run([{ type: 'check' }])) === 'checking');
  check('Checking -> UpToDate', kind(run([{ type: 'check' }, { type: 'checked', info: null, skippedVersion: null, manual: true }])) === 'upToDate');
  check('Checking -> Available', kind(run(found)) === 'available');
  check('a stale find goes back to Checking; Downloading ignores it', (() => { const av = run(found); return kind(m.reduce(av, { type: 'stale' })) === 'checking' && kind(m.reduce(m.reduce(av, { type: 'download' }), { type: 'stale' })) === 'downloading'; })());
  check('Checking -> CheckFailed', kind(run([{ type: 'check' }, { type: 'checkFailed' }])) === 'checkFailed');
  check('CheckFailed can check again', kind(run([{ type: 'check' }, { type: 'checkFailed' }, { type: 'check' }])) === 'checking');
  check('a check is ignored while checking', kind(run([{ type: 'check' }, { type: 'check' }])) === 'checking');
  check('Available -> Waiting in ask mode', kind(run([...found, { type: 'route', mode: 'ask', unmetered: true }])) === 'waiting');
  check('Available -> Downloading in download mode on Wi-Fi', kind(run([...found, { type: 'route', mode: 'download', unmetered: true }])) === 'downloading');
  check('Available -> Downloading in auto mode on Wi-Fi', kind(run([...found, { type: 'route', mode: 'auto', unmetered: true }])) === 'downloading');
  check('Available -> WaitingForWifi on mobile data', kind(run([...found, { type: 'route', mode: 'download', unmetered: false }])) === 'waitingForWifi');
  check('WaitingForWifi -> Downloading', kind(run([...found, { type: 'route', mode: 'download', unmetered: false }, { type: 'wifi' }])) === 'downloading');
  check('the user can start a download from Available, Waiting and WaitingForWifi', ['ask', 'download'].every((mode) => kind(run([...found, { type: 'route', mode, unmetered: false }, { type: 'download' }])) === 'downloading') && kind(run([...found, { type: 'download' }])) === 'downloading');
  const dl = [...found, { type: 'download' }];
  check('progress updates bytes and total', (() => { const s = run([...dl, { type: 'progress', bytes: 10, total: 100 }]); return s.bytes === 10 && s.total === 100; })());
  check('progress with unknown total keeps the known one', run([...dl, { type: 'progress', bytes: 10, total: 0 }]).total === info.size);
  check('Downloading -> Ready(path)', (() => { const s = run([...dl, { type: 'downloaded', path: '/x.apk' }]); return s.kind === 'ready' && s.path === '/x.apk'; })());
  check('Downloading -> DownloadFailed(code) -> Available', (() => { const f = run([...dl, { type: 'downloadFailed', code: 'NETWORK' }]); return f.kind === 'downloadFailed' && f.code === 'NETWORK' && kind(m.reduce(f, { type: 'dismissFailure' })) === 'available'; })());
  const ready = [...dl, { type: 'downloaded', path: '/x.apk' }];
  const inst1 = run([...ready, { type: 'readyRoute', mode: 'auto', safe: true }]);
  check('Ready -> Installing (silent) in auto mode when safe', inst1.kind === 'installing' && inst1.silent === true);
  check('Ready -> ReadyAsk in auto mode when not safe', kind(run([...ready, { type: 'readyRoute', mode: 'auto', safe: false }])) === 'readyAsk');
  check('Ready -> ReadyAsk in download and ask modes even when safe', ['download', 'ask'].every((mode) => kind(run([...ready, { type: 'readyRoute', mode, safe: true }])) === 'readyAsk'));
  check('ReadyAsk -> Installing when auto finds a safe moment', kind(run([...ready, { type: 'readyRoute', mode: 'auto', safe: false }, { type: 'readyRoute', mode: 'auto', safe: true }])) === 'installing');
  const tapped = run([...ready, { type: 'readyRoute', mode: 'download', safe: true }, { type: 'install' }]);
  check('ReadyAsk -> Installing on a tap (not silent)', tapped.kind === 'installing' && tapped.silent === false);
  check('Installing -> NeedsPermission', kind(run([{ type: 'installStatus', status: 'needs_permission' }], tapped)) === 'needsPermission');
  const perm = run([{ type: 'installStatus', status: 'needs_permission' }], tapped);
  const back = m.reduce(perm, { type: 'permissionReturned' });
  check('NeedsPermission -> Installing once on return', back.kind === 'installing' && back.retried === true);
  check('a second permission miss does not retry again', (() => { const p2 = m.reduce(back, { type: 'installStatus', status: 'needs_permission' }); return p2.kind === 'needsPermission' && m.reduce(p2, { type: 'permissionReturned' }) === p2; })());
  check('Installing -> NeedsUser', kind(run([{ type: 'installStatus', status: 'needs_user' }], tapped)) === 'needsUser');
  check('started keeps Installing', kind(run([{ type: 'installStatus', status: 'started' }], tapped)) === 'installing');
  check('Installing -> Done', kind(run([{ type: 'installed' }], tapped)) === 'done');
  check('NeedsUser -> Done', kind(run([{ type: 'installed' }], run([{ type: 'installStatus', status: 'needs_user' }], tapped))) === 'done');
  check('Installing -> InstallFailed, then a tap installs again', (() => { const f = run([{ type: 'installFailed', code: 'INSTALL_FAILED' }], tapped); return f.kind === 'installFailed' && kind(m.reduce(f, { type: 'install' })) === 'installing'; })());
  check('Restore: a file from an earlier run is Ready', kind(run([{ type: 'restore', info, path: '/x.apk' }])) === 'ready');
  check('Restore of an available release: check, checked(manual), route puts it back in Waiting, WaitingForWifi or Downloading', kind(run([{ type: 'check' }, { type: 'checked', info, skippedVersion: null, manual: true }, { type: 'route', mode: 'ask', unmetered: true }])) === 'waiting' && kind(run([{ type: 'check' }, { type: 'checked', info, skippedVersion: null, manual: true }, { type: 'route', mode: 'download', unmetered: false }])) === 'waitingForWifi' && kind(run([{ type: 'check' }, { type: 'checked', info, skippedVersion: null, manual: true }, { type: 'route', mode: 'download', unmetered: true }])) === 'downloading');
  check('Restore is ignored after a check started', kind(run([{ type: 'check' }, { type: 'restore', info, path: '/x.apk' }])) === 'checking');
  check('events that do not apply change nothing', (() => { const s = m.initialState; return m.reduce(s, { type: 'downloaded', path: '/x' }) === s && m.reduce(s, { type: 'installed' }) === s && m.reduce(s, { type: 'install' }) === s && m.reduce(s, { type: 'skip' }) === s; })());

  console.log('\n[skippedVersion]');
  const skipped = run([{ type: 'check' }, { type: 'checked', info, skippedVersion: '0.22', manual: false }]);
  check('the automatic check ignores a skipped version', skipped.kind === 'skipped' && skipped.version === '0.22');
  check('the manual check still shows it', kind(run([{ type: 'check' }, { type: 'checked', info, skippedVersion: '0.22', manual: true }])) === 'available');
  check('a newer version than the skipped one shows', kind(run([{ type: 'check' }, { type: 'checked', info, skippedVersion: '0.21', manual: false }])) === 'available');
  check('Available, Waiting, Ready and ReadyAsk can be skipped', [found, [...found, { type: 'route', mode: 'ask', unmetered: true }], ready, [...ready, { type: 'readyRoute', mode: 'ask', safe: true }]].every((evs) => { const s = m.reduce(run(evs), { type: 'skip' }); return s.kind === 'skipped' && s.version === '0.22'; }));
  check('Downloading cannot be skipped', kind(m.reduce(run(dl), { type: 'skip' })) === 'downloading');
  check('a skipped state can be checked again', kind(m.reduce(skipped, { type: 'check' })) === 'checking');

  console.log('\n[managed]');
  for (const by of ['accrescent', 'store']) check(`managed by ${by} is never due`, !m.autoCheckDue({ now: NOW, lastCheckAt: null, autoCheck: true, managedBy: by }));
  const copy = fs0.readFileSync(require('path').join(__dirname, '../constants/copy.ts'), 'utf8');
  check('retained store copy identifies Accrescent and Maglev', /managedBy:[\s\S]{0,400}Accrescent[\s\S]{0,180}Maglev/.test(copy));
  for (const by of ['fdroid', 'obtainium', 'play']) check(`Any -> Managed(${by})`, [m.initialState, run(found), run(ready), tapped].every((s) => { const x = m.reduce(s, { type: 'managed', by }); return x.kind === 'managed' && x.by === by; }));
  const managed = m.reduce(m.initialState, { type: 'managed', by: 'play' });
  check('Managed is final: no check, download or install', ['check', 'download', 'install', 'wifi'].every((t) => m.reduce(managed, { type: t }) === managed) && m.reduce(managed, { type: 'route', mode: 'auto', unmetered: true }) === managed);

  console.log('\n[network and safe-to-install]');
  const wifi = { connected: true, metered: false, vpn: false };
  const mobile = { connected: true, metered: true, vpn: false };
  const free = { wifiOnly: false, vpnOnly: false };
  check('offline blocks everything', !r.networkAllows({ ...wifi, connected: false }, free) && !r.networkAllows(null, free));
  check('mobile data is fine unless Wi-Fi only is on', r.networkAllows(mobile, free) && !r.networkAllows(mobile, { wifiOnly: true, vpnOnly: false }));
  check('VPN only blocks a link with no VPN', !r.networkAllows(wifi, { wifiOnly: false, vpnOnly: true }) && r.networkAllows({ ...wifi, vpn: true }, { wifiOnly: false, vpnOnly: true }));
  check('automatic downloads need an unmetered link', r.autoDownloadAllowed(wifi, free) && !r.autoDownloadAllowed(mobile, free));
  const facts = (over = {}) => ({ now: NOW, lastUploadAt: null, torrents: [], downloads: [], ...over });
  check('idle is safe', r.safeToInstall(facts()));
  check('a downloading torrent is not safe', !r.safeToInstall(facts({ torrents: [{ state: 'DOWNLOADING', upBps: 0 }] })));
  check('a torrent moving files is not safe', !r.safeToInstall(facts({ torrents: [{ state: 'MOVING' }] })));
  check('seeding with upload is not safe', !r.safeToInstall(facts({ torrents: [{ state: 'SEEDING', upBps: 5 }] })));
  check('seeding with no upload is safe', r.safeToInstall(facts({ torrents: [{ state: 'SEEDING', upBps: 0 }] })));
  check('upload in the last 60 s is not safe, older is', !r.safeToInstall(facts({ lastUploadAt: NOW - 59_000 })) && r.safeToInstall(facts({ lastUploadAt: NOW - 61_000 })));
  check('a running plain or stream download is not safe', ['downloading', 'resolving', 'verifying'].every((state) => !r.safeToInstall(facts({ downloads: [{ state }] }))));
  check('an open player screen is not safe', !r.safeToInstall(facts({ playerOpen: true })) && r.safeToInstall(facts({ playerOpen: false })));
  const fs = require('fs');
  const types = fs.readFileSync(require('path').join(__dirname, '../modules/maglev-engine/src/MaglevEngine.types.ts'), 'utf8');
  check('telemetry carries plain and stream downloads in `downloads`', /interface TelemetryEvent \{[^}]*downloads\?: DownloadSnapshot\[\]/s.test(types));
  check('every running download state blocks an install', ['resolving', 'downloading', 'verifying'].every((state) => !r.safeToInstall(facts({ downloads: [{ state }] }))));
  // A tick at the very end of the quiet window once cleared the timer set for it and set none, since the window had
  // ended, while the install already read as safe on that tick: nothing woke the automatic install again.
  const wake = (over = {}) => r.quietWake({ waiting: true, lastUploadAt: 0, now: 59_000, timerFor: null, ...over });
  check('the quiet-window timer: set a little after the window ends, kept by a tick at its very end, set again for a new upload',
    wake() === 1_250 && wake({ now: 60_000, timerFor: 0 }) === 'keep' && wake({ now: 60_100, timerFor: 0 }) === 'keep' &&
    wake({ lastUploadAt: 60_000, now: 60_000, timerFor: 0 }) === 60_250 &&
    wake({ waiting: false, timerFor: 0 }) === 'clear' && wake({ lastUploadAt: null }) === 'clear' && wake({ now: 61_000 }) === 'clear');
  check('paused and finished transfers are safe', r.safeToInstall(facts({ torrents: [{ state: 'PAUSED' }, { state: 'COMPLETED' }], downloads: [{ state: 'paused' }, { state: 'finished' }] })));

  console.log('\n[prefs]');
  const d = prefs.defaultUpdatePrefs();
  check('defaults: download mode, auto check on', d.updateMode === 'download' && d.updateAutoCheck === true && d.lastCheckAt === null && d.skippedVersion === null && d.pending === null);
  check('junk falls back to defaults', JSON.stringify(prefs.normalizeUpdatePrefs({ updateMode: 'x', updateAutoCheck: 'no', lastCheckAt: 'now', skippedVersion: 3, pending: 7, refused: 'x' })) === JSON.stringify({ ...d, updateAutoCheck: true }));
  check('modes and the toggle are kept', prefs.normalizeUpdatePrefs({ updateMode: 'auto', updateAutoCheck: false }).updateMode === 'auto' && prefs.normalizeUpdatePrefs({ updateAutoCheck: false }).updateAutoCheck === false);
  check('showHighlights defaults on, only false turns it off, and toNativeConfig never reads it', d.showHighlights === true && prefs.normalizeUpdatePrefs({ showHighlights: 'no' }).showHighlights === true && prefs.normalizeUpdatePrefs({ showHighlights: false }).showHighlights === false && !/showHighlights/.test(fs.readFileSync(require('path').join(__dirname, '../modules/maglev-engine/src/toNativeConfig.ts'), 'utf8')));
  const pend = prefs.normalizeUpdatePrefs({ pending: { info, path: '/x.apk' } }).pending;
  check('a pending update survives normalizing', pend && pend.path === '/x.apk' && pend.info.sha256 === SHA && pend.info.version === '0.22');
  check('a pending update without a good hash is dropped', prefs.normalizeUpdatePrefs({ pending: { info: { ...info, sha256: 'zz' }, path: '/x.apk' } }).pending === null);
  check('available and notifiedVersion default to null and survive normalizing', d.available === null && d.notifiedVersion === null && (() => { const n = prefs.normalizeUpdatePrefs({ available: info, notifiedVersion: 'ready:0.22' }); return n.available && n.available.sha256 === SHA && n.notifiedVersion === 'ready:0.22'; })());
  check('an available update without a good hash is dropped', prefs.normalizeUpdatePrefs({ available: { ...info, sha256: 'zz' } }).available === null);
  check('round-trips through update', prefs.updateUpdatePrefs({ updateMode: 'ask', skippedVersion: '0.23', lastCheckAt: NOW }).updateMode === 'ask' && prefs.getUpdatePrefs().skippedVersion === '0.23' && prefs.getUpdatePrefs().lastCheckAt === NOW);

  console.log('\n[report a bug]');
  const url = c.buildIssueUrl({ version: '0.21', android: '14', device: 'Google Pixel 8 & Co/x?' });
  check('opens the bug form with every value encoded', url === 'https://github.com/Kaos599/Maglev/issues/new?template=bug.yml&version=0.21&android=14&device=Google%20Pixel%208%20%26%20Co%2Fx%3F');
  check('a hostile value cannot add a parameter', !/[?&]evil=/.test(c.buildIssueUrl({ version: '1&evil=1', android: '#', device: '"><b>' })) && c.buildIssueUrl({ version: '1&evil=1', android: '#', device: 'a' }).includes('version=1%26evil%3D1'));

  check('device name does not repeat the maker', c.deviceLabel('motorola', 'motorola edge 60 pro') === 'motorola edge 60 pro' && c.deviceLabel('Google', 'Pixel 8') === 'Google Pixel 8' && c.deviceLabel('samsung', 'SM-S918B') === 'samsung SM-S918B' && c.deviceLabel(undefined, 'X1') === 'X1' && c.deviceLabel('OnePlus', '') === 'OnePlus');

  console.log('\n[hardening]');
  const au = await import('../utils/update/audit.ts');
  const cp = require('path');
  // A failed check in the dormant rules waits an hour.
  check('a failed automatic check is due again after an hour, not before; a success still waits 24 h', !m.autoCheckDue({ now: NOW, lastCheckAt: NOW - 30 * H, lastFailAt: NOW - 59 * 60_000, autoCheck: true, managedBy: null }) && m.autoCheckDue({ now: NOW, lastCheckAt: NOW - 30 * H, lastFailAt: NOW - 61 * 60_000, autoCheck: true, managedBy: null }) && !m.autoCheckDue({ now: NOW, lastCheckAt: NOW - 2 * H, lastFailAt: NOW - 61 * 60_000, autoCheck: true, managedBy: null }) && m.autoCheckDue({ now: NOW, lastCheckAt: null, lastFailAt: null, autoCheck: true, managedBy: null }));
  check('lastCheckFailedAt defaults to null and survives normalizing', prefs.defaultUpdatePrefs().lastCheckFailedAt === null && prefs.normalizeUpdatePrefs({ lastCheckFailedAt: NOW }).lastCheckFailedAt === NOW && prefs.normalizeUpdatePrefs({ lastCheckFailedAt: 'x' }).lastCheckFailedAt === null);
  // 6: tapped Download on mobile data with Wi-Fi only waits for Wi-Fi
  check('Downloading -> WaitingForWifi (holdForWifi); only from Downloading', kind(run([...dl, { type: 'holdForWifi' }])) === 'waitingForWifi' && kind(m.reduce(run(found), { type: 'holdForWifi' })) === 'available');
  check('and WaitingForWifi downloads when Wi-Fi returns', kind(run([...dl, { type: 'holdForWifi' }, { type: 'wifi' }])) === 'downloading');
  check('Wi-Fi only waits, VPN only and offline fail', r.blockedDownloadOutcome('wifiOnly') === 'waitForWifi' && r.blockedDownloadOutcome('vpnOnly') === 'fail' && r.blockedDownloadOutcome(null) === 'fail');
  // 7: every code that drops the find re-checks and offers no retry
  check('DROPS_FIND has the four codes; UPDATE_INVALID does not recheck', JSON.stringify(r.DROPS_FIND) === JSON.stringify(['UPDATE_INVALID', 'CANT_INSTALL_HERE', 'UPDATE_PULLED', 'UPDATE_SUPERSEDED']) && JSON.stringify(r.RECHECK_ON) === JSON.stringify(['CANT_INSTALL_HERE', 'UPDATE_PULLED', 'UPDATE_SUPERSEDED']));
  check('refusals expire after 24 h, are capped at eight entries and require valid hashes', (() => { const SH = 'c'.repeat(64); const l = r.addRefused([], SH, NOW); return r.isRefused(l, SH, NOW + 23 * H) && !r.isRefused(l, SH, NOW + 25 * H) && !r.isRefused(l, 'd'.repeat(64), NOW) && r.addRefused(Array.from({ length: 9 }, (_, k) => ({ sha256: String(k).repeat(64).slice(0, 64), at: NOW })), SH, NOW).length === 8; })() && prefs.defaultUpdatePrefs().refused.length === 0 && prefs.normalizeUpdatePrefs({ refused: [{ sha256: 'c'.repeat(64), at: NOW }, { sha256: 'bad', at: 1 }] }).refused.length === 1);
  // 8: a way out of Installing
  check('Installing -> ReadyAsk (installStalled), only from Installing', kind(m.reduce(tapped, { type: 'installStalled' })) === 'readyAsk' && m.reduce(tapped, { type: 'installStalled' }).path === '/x.apk' && kind(m.reduce(run(found), { type: 'installStalled' })) === 'available');
  check('stalled: no live session means stalled; a live session is never stalled by time alone; with no answer, two minutes count', r.installStalled({ live: false, since: NOW, now: NOW }) && !r.installStalled({ live: true, since: NOW - 10 * r.INSTALL_WAIT_MS, now: NOW }) && !r.installStalled({ live: null, since: NOW - 1000, now: NOW }) && r.installStalled({ live: null, since: NOW - 3 * 60_000, now: NOW }) && r.INSTALL_WAIT_MS === 120_000);
  check('install results carry a session id', /sessionId\?: number/.test(types));
  check('a session that stays live with no answer for half an hour is stalled too', r.INSTALL_LIVE_MAX_MS === 30 * 60_000 && r.installStalled({ live: true, since: NOW - 31 * 60_000, now: NOW }) && !r.installStalled({ live: true, since: NOW - 29 * 60_000, now: NOW }));
  // 2/3: the messages
  const T = new Date(2026, 11, 1, 14, 20).getTime();
  check('the retry time is local HH:mm', r.clockTime(T) === '14:20' && r.clockTime(new Date(2026, 11, 1, 9, 5).getTime()) === '09:05');
  check('retained rate-limit copy can show when to try again', /busy:.*GitHub.*\$\{time\}/.test(copy));
  // 9: audit
  check('audit fields are cleaned: 40 characters, letters, digits and _ . : + > - only', au.cleanAuditField('https://x.y/a?token=1 b') === 'https:__x.y_a_token_1_b' && au.cleanAuditField('a'.repeat(99)).length === 40 && au.auditArgs('tap', 'download', 'available', 'downloading', null)[4] === null && au.auditArgs('tap', 'e', 'a', 'b', 'NETWORK')[4] === 'NETWORK');
  const brg = fs.readFileSync(cp.join(__dirname, '../modules/maglev-engine/src/MaglevNativeBridge.ts'), 'utf8');
  const mck = fs.readFileSync(cp.join(__dirname, '../modules/maglev-engine/src/MaglevMockEngine.ts'), 'utf8');
  check('the bridge and the mock carry installStatus(consumeId) and recordUpdateEvent', /public installStatus\(consumeId: number \| null\)/.test(brg) && /public recordUpdateEvent\(/.test(brg) && /async installStatus\(_consumeId: number \| null\)/.test(mck) && /async recordUpdateEvent\(\)/.test(mck));
  {
    const types = fs.readFileSync(cp.join(__dirname, '../modules/maglev-engine/src/MaglevEngine.types.ts'), 'utf8');
    const mf = fs.readFileSync(cp.join(__dirname, 'update-manifest.js'), 'utf8');
    const mach = fs.readFileSync(cp.join(__dirname, '../utils/update/machine.ts'), 'utf8');
    const rl = fs.readFileSync(cp.join(__dirname, '../utils/update/rules.ts'), 'utf8');
    const bnd = fs.readFileSync(cp.join(__dirname, '../handbook/engine-boundary.md'), 'utf8');
    const instF = (code) => ({ kind: 'installFailed', info: { version: '9.9', sha256: 'a'.repeat(64), size: 1 }, path: '/x.apk', code });
    const dlF = (code) => ({ kind: 'downloadFailed', info: { version: '9.9', sha256: 'a'.repeat(64), size: 1 }, code });
    check('Later on a failure that dropped its find goes back to Idle (install or download); one that keeps it does not', ['UPDATE_INVALID', 'CANT_INSTALL_HERE', 'UPDATE_PULLED', 'UPDATE_SUPERSEDED'].every((c) => m.reduce(instF(c), { type: 'dismissFailure' }).kind === 'idle' && m.reduce(dlF(c), { type: 'dismissFailure' }).kind === 'idle') && m.reduce(instF('INSTALL_FAILED'), { type: 'dismissFailure' }).kind === 'installFailed' && m.reduce(dlF('NETWORK'), { type: 'dismissFailure' }).kind === 'available');
    check('the updater codes are EngineErrorCodes', ['RATE_LIMITED', 'MANAGED', 'FOREIGN_BUILD', 'CANT_INSTALL_HERE', 'UPDATE_PULLED', 'UPDATE_SUPERSEDED', 'CHECK_FIRST', 'INSTALL_BLOCKED', 'UPDATE_INVALID', 'STORAGE_FULL', 'INSTALL_FAILED', 'INSTALL_CANCELLED'].every((c) => types.includes(`| '${c}'`)));
    check('check-release loads the published tags before its local verify, like sign and verify', /cmd === 'sign' \|\| cmd === 'verify' \|\| cmd === 'check-release'\) \{\s*\/\/[^\n]*\n?[\s\S]{0,40}try \{\s*await R\.loadPublishedTags\(\);/.test(mf) || /cmd === 'sign' \|\| cmd === 'verify' \|\| cmd === 'check-release'\)[\s\S]{0,200}R\.loadPublishedTags\(\)/.test(mf));
    check('the dormant 30 min stall rule matches the machine and boundary', /INSTALL_LIVE_MAX_MS = 30 \* 60_000/.test(rl) && /no answer for thirty minutes while the session/.test(mach) && /after thirty minutes with no answer while the session stays live/.test(bnd));
  }

  console.log('\n[fork startup]');
  prefs.updateUpdatePrefs({
    updateAutoCheck: true,
    updateMode: 'auto',
    available: info,
    pending: { info, path: '/x.apk' },
    notifiedVersion: 'ready:0.22',
    showHighlights: false,
    videoSitesAuto: false,
  });
  const stop = runtime.startUpdates();
  stop();
  const { calls: apkWork } = await import('maglev-engine');
  const { calls: listLifecycle } = await import('stub:../lists/index.ts');
  const after = prefs.getUpdatePrefs();
  check('startup asks native to disable scheduled and Wi-Fi APK work', apkWork.length === 1 && apkWork[0][0].autoCheck === false && apkWork[0][1] === false);
  check('an old offer, APK path and notice leave no active update', !after.updateAutoCheck && after.available === null && after.pending === null && after.notifiedVersion === null && runtime.useUpdateState().kind === 'idle' && runtime.useManagedCheck().status === 'idle');
  check('list updates keep their lifecycle and unrelated preferences survive', listLifecycle.join(',') === 'start,stop' && !after.showHighlights && !after.videoSitesAuto);
  check('the manual link opens only the Chinese edition releases page', runtime.RELEASES_PAGE_URL === 'https://github.com/xiaohaohhh/Maglev/releases');

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
