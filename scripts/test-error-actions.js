#!/usr/bin/env node
// Error banner mapping must match the table rows exactly.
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

function same(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

async function main() {
  const { actionsFor, debridActionsFor } = await import('../components/detail/errorActions.ts');
  const { engineErrorBody } = await import('../utils/addErrorNotice.ts');
  const none = {};
  check('native English error text is mapped to Chinese in the UI', engineErrorBody('DISK_FULL', 'Not enough space.') === '存储空间不足，请腾出空间后重试。' && engineErrorBody('INTERNAL', 'boom') === '操作失败，请重试。');
  check('a Chinese native detail is preserved', engineErrorBody('COPY_FAILED', '无法保存文件。') === '无法保存文件。');

  const rows = [
    ['DISK_FULL', none, { message: '存储空间已满。', primary: 'freeSpace', secondary: 'move' }],
    ['PERMISSION', none, { message: 'Maglev 无法写入此文件夹。', primary: 'pickFolder' }],
    ['FILES_MISSING', none, { message: '部分文件缺失。', primary: 'filesMissing' }],
    ['storage_unavailable', { pausedBy: 'storage_unavailable' }, { message: '下载文件夹不可用。', primary: 'none', secondary: 'move' }],
    ['storage_full', { pausedBy: 'storage_full' }, { message: '存储空间已满。', primary: 'freeSpace', secondary: 'move' }],
    ['NETWORK', none, { message: '暂时无法连接到节点。', primary: 'retry' }],
    ['TRACKER', none, { message: '暂时无法连接到节点。', primary: 'retry' }],
    ['INTERNAL', none, { message: '出了点问题。', primary: 'retry', secondary: 'recheck' }],
    ['SOMETHING_NEW', none, { message: '出了点问题。', primary: 'retry', secondary: 'recheck' }],
  ];

  for (const [code, ctx, expected] of rows) {
    const got = actionsFor(code, ctx);
    check(`${code} maps to its table row`, same(got, expected), JSON.stringify(got));
  }

  check('unknown code uses INTERNAL row', same(actionsFor('???', none), actionsFor('INTERNAL', none)));

  // Debrid: every code in the design's error table has a message and a way out, and an unknown code reads as DEBRID_UNKNOWN.
  const debrid = [
    ['DEBRID_SIGN_IN', { message: 'TorBox 已退出你的登录', primary: 'signIn', secondary: 'maglev' }],
    ['DEBRID_CONFIRM', { message: 'TorBox 需要确认此次登录', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_ACCOUNT_CLOSED', { message: 'TorBox 已关闭此账号', primary: 'disconnect', secondary: 'maglev' }],
    ['DEBRID_PLAN', { message: 'TorBox 方案不支持此操作', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_PLAN_NO_APPS', { message: '无法在应用中使用你的 TorBox 方案', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_TOO_LARGE', { message: '超出你的 TorBox 方案', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_LIMIT', { message: '你的 TorBox 账号已满', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_QUOTA', { message: '已用完今天的 TorBox 下载额度', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_UNAVAILABLE', { message: 'TorBox 暂无响应', primary: 'maglev' }],
    ['DEBRID_FAILED', { message: 'TorBox 无法获取此种子', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_REFUSED', { message: 'TorBox 拒绝此种子', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_NETWORK_REFUSED', { message: 'TorBox 不允许使用此网络', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_GONE', { message: '此种子已不在 TorBox 上', primary: 'resend', secondary: 'maglev' }],
    ['DEBRID_OTHER_ACCOUNT', { message: '这是用另一个 TorBox 账号发送的', primary: 'resend', secondary: 'remove' }],
    ['DEBRID_UNKNOWN', { message: 'TorBox 项有问题', primary: 'retry', secondary: 'maglev' }],
  ];
  for (const [code, expected] of debrid) {
    const got = debridActionsFor(code, 'torbox');
    check(`${code} maps to its debrid row`, same(got, expected), JSON.stringify(got));
  }
  check('unknown debrid code reads as DEBRID_UNKNOWN', same(debridActionsFor('DEBRID_NEW_THING', 'torbox'), debridActionsFor('DEBRID_UNKNOWN', 'torbox')));
  check('every debrid code offers Download with Maglev or a way out', debrid.every(([c]) => debridActionsFor(c, 'alldebrid').primary));

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\nerror-actions tests passed');
}
main();
