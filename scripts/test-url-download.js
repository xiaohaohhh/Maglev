#!/usr/bin/env node
// URL downloads: link parsing, card copy and actions, and the simulator's
// validation and transitions. The Rust side is covered by `cargo test` (http_dl/*).
// Needs Node 22.18+ (runs the TypeScript source directly via type stripping).

process.removeAllListeners('warning');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function main() {
  const link = await import('../modules/maglev-engine/src/downloadLink.ts');
  const copy = await import('../utils/downloadCopy.ts');
  const { MockDownloads, mockSizeFor } = await import('../modules/maglev-engine/src/MaglevMockDownloads.ts');

  // ---- links ----
  console.log('links');
  for (const good of ['https://x.test/a.zip', 'http://x.test:8080/a/b.bin?token=1', 'HTTPS://X.TEST/Path']) {
    check(`accepts ${good}`, link.parseDownloadUrl(good).ok === true);
  }
  for (const bad of ['ftp://x.test/a', 'magnet:?xt=urn:btih:abc', 'file:///etc/passwd', 'javascript:alert(1)', 'x.test/a.zip', '', 'https://', 'https:///a', 'https://x.test/a b']) {
    check(`refuses ${JSON.stringify(bad)}`, link.parseDownloadUrl(bad).ok === false);
  }
  check('display drops credentials, query and fragment', link.displayUrl('https://me:secret@files.test:8443/a/b.zip?token=abc#x') === 'https://files.test:8443/a/b.zip');
  check('display of a bare host has a slash', link.displayUrl('https://x.test') === 'https://x.test/');
  check('torrent links are not download links', link.isDownloadLink('https://x.test/a.torrent') === false && link.isDownloadLink('https://x.test/a.torrent?x=1') === false);
  check('plain web links are download links', link.isDownloadLink('https://x.test/movie.mkv') === true);
  check('magnets are not download links', link.isDownloadLink('magnet:?xt=urn:btih:' + 'a'.repeat(40)) === false);
  check('extracts a link from shared text', link.extractHttpUrl('Look at this: https://x.test/a.zip, nice') === 'https://x.test/a.zip');
  check('extract finds nothing in plain text', link.extractHttpUrl('no links here') === null);
  check('name from url decodes and drops the query', link.nameFromUrl('https://x.test/dir/My%20Song.mp3?x=1') === 'My Song.mp3');
  check('name from a bare host is download', link.nameFromUrl('https://x.test/') === 'download');
  check('sanitiser strips paths and bad characters', link.sanitizeFileName('../../a:b*c.txt') === 'a_b_c.txt');
  check('sanitiser never returns empty', link.sanitizeFileName('...') === 'download');

  // ---- card copy ----
  console.log('copy');
  const base = {
    id: 'dl_1', urlDisplay: 'https://x.test/a.bin', name: 'a.bin', state: 'downloading', pausedBy: null, size: 1000,
    downloaded: 250, downBps: 100, eta: 8, segmentsActive: 1, resumable: true, folder: '/d', addedAt: 1, error: null,
  };
  const d = (patch) => ({ ...base, ...patch });
  check('storage full copy', copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_full' })).lead === '存储空间已满');
  check('link expired copy', copy.downloadStatus(d({ state: 'needs_link' })).lead === '链接已过期 · 粘贴新链接');
  check('file changed copy', copy.downloadStatus(d({ state: 'error', error: { code: 'FILE_CHANGED', message: 'x' } })).lead === '链接指向了不同的文件 · 重新开始');
  check('not a file copy', copy.downloadStatus(d({ state: 'error', error: { code: 'NOT_A_FILE', message: 'x' } })).lead === '此链接指向网页，而不是文件');
  check('checksum copy', copy.downloadStatus(d({ state: 'error', error: { code: 'CHECKSUM_MISMATCH', message: 'x' } })).lead === '文件校验未通过');
  check('HTTP status never leaks the raw server message', copy.downloadStatus(d({ state: 'error', error: { code: 'HTTP_STATUS', message: 'The server returned an error (500).' } })).lead === '无法连接服务器，请稍后重试。');
  check('audio extraction explains a missing sound track', copy.downloadStatus(d({ state: 'error', error: { code: 'MUX_FAILED', message: 'This video has no sound track' } })).lead === '此视频没有音轨。');
  check('audio conversion explains insufficient space', copy.downloadStatus(d({ state: 'error', error: { code: 'MUX_FAILED', message: 'Not enough space. Free up some storage, then try again.' } })).lead === '存储空间不足，请清理空间后重试。');
  check('unknown mux errors stay localized', copy.downloadStatus(d({ state: 'error', error: { code: 'MUX_FAILED', message: 'Unexpected platform details' } })).lead === '无法处理音视频，请重试。');
  check('wifi pause copy', copy.downloadStatus(d({ state: 'paused', pausedBy: 'wifi_only' })).lead === '等待 Wi-Fi');
  check('done copy has the size', /^已完成/.test(copy.downloadStatus(d({ state: 'finished', downloaded: 1000 })).text) && copy.downloadStatus(d({ state: 'finished', downloaded: 1000 })).slot === 'size');
  check('downloading shows speed on the right, time left and percent on the left', /\/s$/.test(copy.downloadStatus(d({}), '8 秒').value) && copy.downloadStatus(d({}), '8 秒').lead === '剩余 8 秒' && copy.downloadStatus(d({}), '8 秒').pct === '25%');
  check('no time left and no speed: Downloading, percent, amount on the right', (() => { const s = copy.downloadStatus(d({ downBps: 0, eta: -1 })); return s.lead === '正在下载' && s.pct === '25%' && /^250(\.0)? B \/ 1000(\.0)? B$/.test(s.value) && s.slot === 'amount' && !/ of /.test(s.lead); })());
  check('progress is a fraction', copy.downloadProgress(d({})) === 0.25 && copy.downloadProgress(d({ size: null })) === 0 && copy.downloadProgress(d({ state: 'finished' })) === 1);

  console.log('actions');
  check('downloading pauses', copy.downloadAction(d({}))?.kind === 'pause');
  check('queued pauses', copy.downloadAction(d({ state: 'queued' }))?.kind === 'pause');
  check('user pause resumes', copy.downloadAction(d({ state: 'paused', pausedBy: 'user' }))?.kind === 'resume');
  check('storage full pause offers Resume first, then Free up space', copy.downloadAction(d({ state: 'paused', pausedBy: 'storage_full' }))?.kind === 'resume');
  check('rule pause offers Resume anyway (0.14)', copy.downloadAction(d({ state: 'paused', pausedBy: 'schedule' }))?.kind === 'resumeAnyway');
  check('governance pause with nothing to override or change has no button', copy.downloadAction(d({ state: 'paused', pausedBy: 'network_unvalidated' })) === null && copy.downloadAction(d({ state: 'paused', pausedBy: 'offline' })) === null);
  check('a background stop offers a plain Resume', copy.downloadAction(d({ state: 'paused', pausedBy: 'fgs_timeout' }))?.kind === 'resume');
  check('needs link offers a new link', copy.downloadAction(d({ state: 'needs_link' }))?.kind === 'newLink');
  // A file a debrid job started never offers a pasted link: its job gets a fresh one from the service.
  const kid = (o) => d({ debridJobId: 'dj_1', ...o });
  check('debrid child waiting for a link never says to paste one', !/粘贴新链接/.test(copy.downloadStatus(kid({ state: 'needs_link' })).lead));
  check('debrid child waiting says it is getting a fresh link from TorBox', copy.downloadStatus(kid({ state: 'needs_link' }), undefined, {}, { debrid: { service: 'torbox' } }).lead === '正在从 TorBox 获取新链接');
  check('debrid child says the job\'s stop when the job stopped', copy.downloadStatus(kid({ state: 'needs_link' }), undefined, {}, { debrid: { service: 'torbox', stoppedTitle: 'TorBox 已退出登录' } }).lead === 'TorBox 已退出登录');
  check('debrid child offers a fresh link, never newLink', eq(copy.downloadActions(kid({ state: 'needs_link' })).map((a) => a.kind), ['freshLink']) && copy.downloadAction(kid({ state: 'needs_link' })).label === '获取新链接');
  check('debrid child refused as a site asks for a fresh link too', eq(copy.downloadActions(kid({ state: 'error', error: { code: 'LINK_REFUSED', message: '' } })).map((a) => a.kind), ['freshLink']));
  check('debrid child never needsNewLink and has no caption', !copy.needsNewLink(kid({ state: 'needs_link' })) && copy.downloadCaption(kid({ state: 'needs_link', error: { code: 'AUTH_REQUIRED', message: '' } })) === null);
  check('a debrid child that is running keeps its ordinary actions', copy.downloadAction(kid({ state: 'downloading' }))?.kind === 'pause');
  check('file changed offers restart', copy.downloadAction(d({ state: 'error', error: { code: 'FILE_CHANGED', message: '' } }))?.kind === 'restart');
  check('other errors offer retry', copy.downloadAction(d({ state: 'error', error: { code: 'NETWORK', message: '' } }))?.kind === 'retry');
  check('finished offers only Open', copy.downloadAction(d({ state: 'finished' }))?.kind === 'open');
  check('remove copy differs for a finished download', copy.removeCopy(d({ state: 'finished' })).keepLabel === '移除（保留文件）' && copy.removeCopy(d({})).keepLabel.includes('部分文件'));

  // ---- recovery copy and actions ----
  console.log('recovery');
  const err = (code, extra) => d({ state: 'error', error: { code, message: 'x', ...extra } });
  const kinds = (x) => copy.downloadActions(x).map((a) => a.kind).join(',');
  check('auth needs sign-in label', copy.downloadStatus(d({ state: 'needs_link', error: { code: 'AUTH_REQUIRED', message: '' } })).lead === '需要登录 · 粘贴新链接');
  check('not a file offers Remove, not Retry', kinds(err('NOT_A_FILE')) === 'remove');
  check('checksum offers Remove, not Retry', kinds(err('CHECKSUM_MISMATCH')) === 'remove');
  check('permission offers Pick folder again then Retry', kinds(err('PERMISSION')) === 'pickFolder,retry' && copy.downloadStatus(err('PERMISSION')).lead === '无法写入文件夹' && copy.downloadStatus(err('PERMISSION')).text.includes('Maglev 无法写入此文件夹。'));
  check('network offers Retry', kinds(err('NETWORK')) === 'retry');
  check('5xx and 404 both offer Retry', kinds(err('HTTP_STATUS', { httpStatus: 503 })) === 'retry' && kinds(err('HTTP_STATUS', { httpStatus: 404 })) === 'retry' && kinds(err('HTTP_STATUS', { httpStatus: 429 })) === 'retry');
  check('unknown code is a generic retry', kinds(err('WHATEVER')) === 'retry' && copy.downloadStatus(d({ state: 'error', error: null })).lead === '出了点问题，请重试。');
  check('offline pause', copy.downloadStatus(d({ state: 'paused', pausedBy: 'offline' })).lead === '未连接网络' && copy.downloadAction(d({ state: 'paused', pausedBy: 'offline' })) === null);
  check('folder gone pause offers Pick folder again', copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_unavailable' })).lead === '文件夹不可用' && copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_unavailable' })).tone === 'danger' && /SD 卡/.test(copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_unavailable' })).text) && kinds(d({ state: 'paused', pausedBy: 'storage_unavailable' })) === 'pickFolder');
  check('folder gone error', copy.downloadStatus(err('STORAGE_UNAVAILABLE')).lead === '文件夹不可用' && /SD 卡/.test(copy.downloadStatus(err('STORAGE_UNAVAILABLE')).text) && kinds(err('STORAGE_UNAVAILABLE')) === 'pickFolder');
  check('too big for the card', copy.downloadStatus(err('FILE_TOO_LARGE')).lead === '此文件超过存储卡格式支持的大小（4 GB），请改用手机存储空间。' && kinds(err('FILE_TOO_LARGE')) === 'pickFolder');
  check('local redirect is blocked, Remove only', copy.downloadStatus(err('LOCAL_REDIRECT')).lead === '链接跳转到了本地网络中的设备，Maglev 已停止打开。' && kinds(err('LOCAL_REDIRECT')) === 'remove');
  check('policy block opens settings', copy.downloadStatus(err('BLOCKED')).lead === '仅 Wi-Fi 或仅 VPN 设置阻止了此次下载。' && kinds(err('BLOCKED')) === 'openNetworkSettings,retry');
  check('wifi pause offers mobile data and the setting', kinds(d({ state: 'paused', pausedBy: 'wifi_only' })) === 'resumeAnyway,openNetworkSettings' && copy.downloadActions(d({ state: 'paused', pausedBy: 'wifi_only' }))[1].route === '/settings/network');
  check('battery pause offers Resume anyway', copy.downloadAction(d({ state: 'paused', pausedBy: 'battery' }))?.label === '仍要继续');
  check('settings actions have routes', copy.actionRoute('pickFolder') === '/settings/storage' && copy.actionRoute('openNetworkSettings') === '/settings/network' && copy.actionRoute('retry') === null);
  const pv = (code, status) => copy.probeErrorView(code, 'm', status);
  check('probe: page and sign-in say Paste another link', pv('NOT_A_FILE').primary === 'pasteAnother' && pv('AUTH_REQUIRED').primary === 'pasteAnother');
  check('probe: page copy is exact', pv('NOT_A_FILE').body === '此链接指向网页，而不是文件。请在网页上长按下载按钮，选择“复制链接地址”，然后粘贴到这里。');
  check('probe: sign-in copy is exact', pv('AUTH_REQUIRED').body === '此网站要求登录。请在浏览器中登录网站，重新复制下载链接并粘贴到这里。');
  check('probe: network and 5xx keep Try again, 404 does not', pv('NETWORK').primary === 'retry' && pv('HTTP_STATUS', 502).primary === 'retry' && pv('HTTP_STATUS', 404).primary === 'pasteAnother');

  check('probe: blocked offers settings and Add anyway, not Try again', pv('BLOCKED').primary === 'blocked' && /前往设置/.test(pv('BLOCKED').body) && /允许下载后会自动开始/.test(pv('BLOCKED').body) && pv('blocked').primary === 'blocked');
  check('probe: other codes are not blocked', pv('BLOCKED_X').primary === 'retry');
  check('paused tags: storage_unavailable is a folder problem, storage_full is a full disk', copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_unavailable' })).lead !== copy.downloadStatus(d({ state: 'paused', pausedBy: 'storage_full' })).lead && kinds(d({ state: 'paused', pausedBy: 'storage_unavailable' })) === 'pickFolder' && kinds(d({ state: 'paused', pausedBy: 'storage_full' })) === 'resume,freeSpace' && !copy.isGovernancePause('storage_unavailable') && !copy.isGovernancePause('storage_full'));

  check('LAN_ADDRESS copy and actions', copy.downloadStatus(err('LAN_ADDRESS')).lead === '此地址指向本地网络中的设备。' && kinds(err('LAN_ADDRESS')) === 'allowDevice,remove' && copy.downloadAction(err('LAN_ADDRESS')).label === '允许此设备' && /只允许信任的设备/.test(copy.downloadCaption(err('LAN_ADDRESS'))));
  check('LAN_ADDRESS matches exactly', kinds(err('LAN_ADDRESS_X')) === 'retry' && kinds(err('LOCAL_REDIRECT')) === 'remove');
  check('probe: LAN_ADDRESS offers Allow this device', pv('LAN_ADDRESS').primary === 'allowDevice' && /允许访问/.test(pv('LAN_ADDRESS').body));
  check('allow device failures stay Chinese', /找不到此设备/.test(copy.allowDeviceFailureText('NETWORK')) && /已不需要/.test(copy.allowDeviceFailureText('INVALID_STATE')) && copy.allowDeviceFailureText('NOT_FOUND', 'No such download.') === '此下载已不存在。' && copy.allowDeviceFailureText('INTERNAL', 'ENOSPC') === '无法允许此设备。' && copy.allowDeviceFailureText('INTERNAL', '无法连接到此设备。') === '无法连接到此设备。');

  // ---- torrents, pasted text and the share marker ----
  console.log('routing');
  const mag = 'magnet:?xt=urn:btih:' + 'a'.repeat(40);
  check('magnet is a torrent source', link.isTorrentSource(mag) && link.isTorrentSource('https://x.test/a.torrent?x=1') && !link.isTorrentSource('https://x.test/a.zip'));
  check('paste extracts the link from text', link.normalizeIncoming('Get it here https://x/a.zip') === 'https://x/a.zip');
  check('paste keeps a magnet whole', link.normalizeIncoming(mag + '&tr=http://t.test/announce') === mag + '&tr=http://t.test/announce');
  check('share route carries the marker', link.sharedDownloadRoute('https://x.test/a.zip?b=1') === '/add-download?url=https%3A%2F%2Fx.test%2Fa.zip%3Fb%3D1&from=share');
  check('share marker opens only with a link', link.isShareOpen({ url: 'https://x/a', from: 'share' }) && !link.isShareOpen({ url: 'https://x/a' }) && !link.isShareOpen({ from: 'share' }) && !link.isShareOpen({ url: 'https://x/a', from: 'other' }));
  for (const forged of [
    '/add-download?url=https%3A%2F%2Fevil.test%2Fa&from=share',
    'maglev://add-download?url=https%3A%2F%2Fevil.test%2Fa&from=share',
    '/add-download?from=share&url=x',
    '/add-download?url=x&%66rom=share',
    '/add-download?url=x&FROM=share',
    '/add-download?url=x&from=share&from=share#h',
  ]) {
    const out = link.stripShareMarker(forged);
    check(`forged marker is stripped: ${forged}`, !/from/i.test(out.replace(/^[^?]*/, '').replace(/https?%3A[^&]*/i, '')) && out.includes('url=') );
  }
  check('strip leaves other params and plain paths alone', link.stripShareMarker('/add-download?url=x&y=1') === '/add-download?url=x&y=1' && link.stripShareMarker('/settings/storage') === '/settings/storage');
  check('strip removes an empty query', link.stripShareMarker('/add-download?from=share') === '/add-download');
  check('a url value containing from=share is kept', link.stripShareMarker('/add-download?url=' + encodeURIComponent('https://x/a?from=share')).includes('url=https%3A%2F%2Fx%2Fa%3Ffrom%3Dshare'));

  // ---- simulator ----
  console.log('simulator');
  let blocked = null;
  let changes = 0;
  const m = new MockDownloads({ blockedReason: () => blocked, folder: () => '/storage/Download/Maglev', changed: () => changes++ });
  const find = (id) => m.snapshots().find((s) => s.id === id);
  const run = (n) => { for (let i = 0; i < n; i++) m.step(1); };

  check('ftp is INVALID_SOURCE', (await m.add('ftp://x.test/a', {})).code === 'INVALID_SOURCE');
  check('magnet is INVALID_SOURCE', (await m.add('magnet:?xt=urn:btih:abc', {})).code === 'INVALID_SOURCE');
  check('segments 0 is INVALID_ARGUMENT', (await m.add('https://x.test/a.bin', { segments: 0 })).code === 'INVALID_ARGUMENT');
  check('segments 33 is INVALID_ARGUMENT', (await m.add('https://x.test/a.bin', { segments: 33 })).code === 'INVALID_ARGUMENT');
  check('segments 32 is accepted', (await m.add('https://x.test/b.bin', { segments: 32 })).ok === true);
  check('a checksum is UNSUPPORTED', (await m.add('https://x.test/a.bin', { expectedHash: { alg: 'sha256', hex: 'ab' } })).code === 'UNSUPPORTED');
  check('probe 404 is HTTP_STATUS with the status', eq(
    (({ code, httpStatus }) => ({ code, httpStatus }))(await m.probeUrl('https://x.test/404/a.bin', {})),
    { code: 'HTTP_STATUS', httpStatus: 404 },
  ));
  check('probe of a page is NOT_A_FILE', (await m.probeUrl('https://x.test/index.html', {})).code === 'NOT_A_FILE');
  check('probe of a signed-in link is AUTH_REQUIRED', (await m.probeUrl('https://x.test/auth/a.bin', {})).code === 'AUTH_REQUIRED');
  check('probe offline is NETWORK', (await m.probeUrl('https://offline.test/a.bin', {})).code === 'NETWORK');
  const probe = await m.probeUrl('https://x.test/a.bin?token=1', {});
  check('probe ok gives name, size, resume and a clean display', probe.ok && probe.name === 'a.bin' && probe.size === mockSizeFor('https://x.test/a.bin') && probe.resumable === true && probe.urlDisplay === 'https://x.test/a.bin');
  check('probe of a server without resume', (await m.probeUrl('https://x.test/noresume/a.bin', {})).resumable === false);

  const a = await m.add('https://x.test/a.bin', {});
  check('add resolves first', a.ok && find(a.id).state === 'resolving');
  check('duplicate link is refused with the id', (await m.add('https://x.test/a.bin', {})).id === a.id);
  run(1);
  check('probe ok then downloading', find(a.id).state === 'downloading' && find(a.id).size === mockSizeFor('https://x.test/a.bin'));
  run(2);
  check('bytes and speed move', find(a.id).downloaded > 0 && find(a.id).downBps > 0 && find(a.id).eta > 0);
  check('pause is user pause', m.pause(a.id).ok && find(a.id).state === 'paused' && find(a.id).pausedBy === 'user');
  blocked = 'wifi_only';
  blocked = null;
  run(2);
  check('user pause wins over governance clearing', find(a.id).state === 'paused');
  check('resume queues then downloads', m.resume(a.id).ok && find(a.id).state === 'queued');
  run(1);
  check('resumed download continues', find(a.id).state === 'downloading');
  const heldBefore = find(a.id).downloaded;
  blocked = 'wifi_only';
  run(1);
  check('governance pauses with its tag', find(a.id).state === 'paused' && find(a.id).pausedBy === 'wifi_only' && find(a.id).downloaded >= heldBefore);
  blocked = null;
  run(2);
  check('governance clear resumes by itself', find(a.id).state === 'downloading');
  check('pause of an unknown id is NOT_FOUND', m.pause('dl_nope').code === 'NOT_FOUND');
  check('retry of a healthy download is INVALID_STATE', m.retry(a.id).code === 'INVALID_STATE');

  // run to the end
  run(400);
  check('finishes (verifying, then finished)', find(a.id).state === 'finished');
  check('finished card is done', copy.downloadProgress(find(a.id)) === 1);

  // errors
  const nf = await m.add('https://x.test/404/gone.bin', {});
  run(1);
  check('probe 404 on add is Error(HTTP_STATUS)', find(nf.id).state === 'error' && find(nf.id).error.code === 'HTTP_STATUS' && find(nf.id).error.httpStatus === 404);
  const page = await m.add('https://x.test/page.html', {});
  run(1);
  check('a page is Error(NOT_A_FILE)', find(page.id).error.code === 'NOT_A_FILE');
  const auth = await m.add('https://x.test/auth/private.bin', {});
  run(1);
  check('probe 403 needs a link', find(auth.id).state === 'needs_link' && find(auth.id).error.code === 'AUTH_REQUIRED');
  check('retry re-probes', m.retry(nf.id).ok && find(nf.id).state === 'resolving');

  // link expiry and a new link
  const ex = await m.add('https://x.test/expire/big.bin?sig=1', {});
  run(1);
  const exSize = find(ex.id).size;
  run(400);
  check('an expiring link needs a new link half way', find(ex.id).state === 'needs_link' && find(ex.id).downloaded > 0);
  check('a new link for a refresh only works in needs_link', (await m.refreshUrl(a.id, 'https://x.test/a.bin', {})).code === 'INVALID_STATE');
  check('a different file is FILE_CHANGED', (await m.refreshUrl(ex.id, 'https://x.test/expire/other.bin', {})).code === 'FILE_CHANGED' && find(ex.id).state === 'error');
  check('retry after FILE_CHANGED starts from zero', m.retry(ex.id).ok && find(ex.id).downloaded === 0);
  run(1);
  const ex2 = await m.add('https://y.test/expire/same.bin?sig=1', {});
  run(1);
  run(400);
  check('second expiring link expires', find(ex2.id).state === 'needs_link');
  check('the same file under a new query is accepted', (await m.refreshUrl(ex2.id, 'https://y.test/expire/same.bin?sig=2', {})).ok && find(ex2.id).state === 'queued');
  run(400);
  check('the refreshed download finishes', find(ex2.id).state === 'finished');
  void exSize;

  const ch = await m.add('https://x.test/changed/file.bin', {});
  run(1);
  run(400);
  check('a changed file is Error(FILE_CHANGED)', find(ch.id).state === 'error' && find(ch.id).error.code === 'FILE_CHANGED');
  check('restart shows the restart action', copy.downloadAction(find(ch.id)).kind === 'restart');

  // options
  const paused = await m.add('https://x.test/paused.bin', { paused: true });
  run(2);
  check('paused option starts paused', find(paused.id).state === 'paused' && find(paused.id).pausedBy === 'user');
  const lim = await m.add('https://x.test/limited.bin', { downLimitBps: 1000 });
  check('limit option is accepted', lim.ok && m.setLimits(lim.id, { downLimitBps: 500 }).ok);
  check('limit on an unknown id is NOT_FOUND', m.setLimits('dl_nope', { downLimitBps: 1 }).code === 'NOT_FOUND');

  // remove
  check('remove drops the row', m.remove(paused.id, true).ok && !find(paused.id));
  check('remove of an unknown id is NOT_FOUND', m.remove('dl_nope', false).code === 'NOT_FOUND');
  check('the simulator told the app about its changes', changes > 0);

  // ---- unknown size, stall, open, sign-in ----
  console.log('unknown size, stall, open');
  const unk = d({ size: null, downloaded: 120 * 1024 * 1024, downBps: 1000, eta: -1 });
  check('unknown size is indeterminate with bytes so far', copy.isIndeterminate(unk) && copy.downloadStatus(unk).lead === '正在下载' && !copy.downloadStatus(unk).pct && /\/s$/.test(copy.downloadStatus(unk).value), JSON.stringify(copy.downloadStatus(unk)));
  check('unknown size without speed shows the downloaded bytes on the right', (() => { const s = copy.downloadStatus({ ...unk, downBps: 0 }); return /^120(\.0)? MB$/.test(s.value) && s.slot === 'amount'; })());
  check('known size is not indeterminate', !copy.isIndeterminate(d({})));
  check('unknown size label has bytes, not a percent', /已下载/.test(copy.downloadProgressLabel(unk)) && copy.downloadProgressLabel(d({})) === '25%');
  check('finished with no size is not unknown', !copy.isSizeUnknown(d({ state: 'finished', size: null })));
  check('stalled shows a Chinese wait message', copy.downloadStatus(d({ stalled: true })).lead === '等待服务器响应' && copy.downloadCaption(d({ stalled: true })) === '等待服务器响应');
  check('not stalled has no caption', copy.downloadCaption(d({ stalled: false })) === null && copy.downloadCaption(d({})) === null);
  check('stalled error reads plainly and retries', copy.downloadStatus(err('STALLED')).lead === '服务器已停止发送数据。' && kinds(err('STALLED')) === 'retry');
  check('finished offers Open', kinds(d({ state: 'finished' })) === 'open' && copy.downloadAction(d({ state: 'finished' })).label === '打开');
  check('NO_APP text', copy.openFailureText('NO_APP', 'x') === '手机上没有可以打开此文件的应用。');
  check('other open errors get the plain line, never the engine text', ['INTERNAL', 'ENGINE_UNAVAILABLE', 'WHATEVER', undefined].every((c) => copy.openFailureText(c) === '无法打开此文件。'));
  check('AUTH_REQUIRED error asks for the link again', copy.downloadStatus(err('AUTH_REQUIRED')).lead === '此链接需要重新登录。请重新粘贴链接。' && kinds(err('AUTH_REQUIRED')) === 'newLink' && copy.needsNewLink(err('AUTH_REQUIRED')));
  check('unknown errors return a generic Chinese message', kinds(err('STALLED_X')) === 'retry' && copy.downloadStatus(err('STALLED_X')).lead === '出了点问题，请重试。');

  const held = d({ state: 'paused', pausedBy: 'user', existing: { kind: 'finished', own: true, checked: true, size: 10, height: null, durationSecs: null, tracks: [] } });
  check('a file already there says so and offers Choose, never Resume', copy.downloadStatus(held).text.startsWith("文件已存在 · 请选择") && kinds(held) === 'chooseExisting' && copy.downloadAction(held).label === '选择');
  check('without a file already there a user pause still offers Resume', kinds(d({ state: 'paused', pausedBy: 'user' })) === 'resume');

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\nurl-download tests passed');
}
main();
