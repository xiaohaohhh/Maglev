import { placeholders, readJson, validateEntry, writeJson } from './common.mjs';

const memory = readJson('zh-Hans.json');
const rows = [
  ['utils/downloadCopy.ts', 'local-blocked', 'A redirect tried to send Maglev to a device on your network, so it stopped.', '跳转试图让 Maglev 访问你所在网络内的设备，Maglev 已停止访问。'],
  ['utils/downloadCopy.ts', 'lan-device', 'This address points to a device on your network.', '此地址指向你所在网络内的设备。'],
  ['utils/downloadCopy.ts', 'lan-allow', "If it's your own server, allow this device. Only do this for devices you trust.", '如果这是你自己的服务器，可以允许访问此设备。仅对你信任的设备执行此操作。'],
  ['utils/downloadCopy.ts', 'wifi-once', 'Just this one. Wi-Fi only stays on.', '仅对此下载生效。「仅 Wi-Fi」设置仍会开启。'],
  ['components/detail/sheets.tsx', 'remove-data', "Deletes ${formatBytes(bytes)} from your phone and stops downloading ${count === 1 ? 'it' : 'them'}. Other files keep going.", '将从手机中删除 ${formatBytes(bytes)} 的数据，并停止下载所选文件。其他文件将继续下载。'],
];
for (const [file, label, en, zh] of rows) {
  const key = `${file}::${label}::${en}`;
  if (Object.hasOwn(memory, key)) throw new Error(`Already registered: ${key}`);
  const entry = { zh, status: 'draft', risk: 'high_risk', placeholders: placeholders(zh), sourceOnly: true };
  const error = validateEntry(key, entry, true);
  if (error) throw new Error(`${key}: ${error}`);
  memory[key] = entry;
}
writeJson('zh-Hans.json', Object.fromEntries(Object.keys(memory).sort().map((key) => [key, memory[key]])));
