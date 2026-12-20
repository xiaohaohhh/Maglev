#!/usr/bin/env node
// Search > Sort and filter sheet: sections, captions, toggle, footer, and that picking a sort keeps the sheet open.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
function check(name, cond) {
  if (cond) console.log(`  ok   ${name}`);
  else { failed++; console.error(`  FAIL ${name}`); }
}

const comp = read('components/search/SortFilterSheet.tsx');
const search = read('app/(tabs)/search.tsx');

for (const [t, c] of [
  ['分享人数最多', '优先显示分享人数较多的结果，通常下载更快。'],
  ['最新添加', '优先显示最近添加的结果。'],
  ['最大', '优先显示体积较大的文件。'],
  ['名称', '按名称从前到后排列。'],
]) {
  check(`sort title "${t}"`, comp.includes(`'${t}'`));
  check(`sort caption "${c}"`, comp.includes(c));
}
for (const s of ['排序方式', '来源', '大小']) check(`分区标题“${s}”`, comp.includes(`title="${s}"`) || comp.includes(`'${s}'`));
check('来源说明已中文化', comp.includes('显示单一来源的结果。'));
check('size caption', comp.includes('未知大小的文件始终显示。'));
check('size section uses the range slider', /<RangeSlider\b/.test(comp) && comp.includes('sizeLabel('));
check('size chips are gone', !comp.includes('Over 100 MB') && !comp.includes('MIN_SIZES'));
check('dirty covers the size filter and a changed no-one-sharing switch', /hasSizeFilter\(sizeFilter\)/.test(comp) && /!hideNoShare/.test(comp) && !/\|\| hideNoShare;/.test(comp));
check('隐藏无人分享的种子开关', comp.includes('隐藏无人分享的种子'));
check('隐藏无人分享种子的说明', comp.includes('这类任务很少能完成。'));
check('Toggle used', /<Toggle\b/.test(comp));
check('底部结果数量', comp.includes('显示 ${shownCount} / ${totalCount} 个结果'));
check('完成按钮', comp.includes('label="完成"'));
check('重置按钮', comp.includes('label="重置"') && comp.includes('ghost'));
check('Reset only when not default', /showReset|isDirty|dirty/.test(comp));
check('search.tsx resets the size filter to none', /setSizeFilter\(\{\}\)/.test(search));
check('radiogroup roles', (comp.match(/accessibilityRole="radiogroup"/g) || []).length >= 2);
const sortBlock = (comp.match(/SORT_ORDER\.map[\s\S]*?\n\s+\)\)\}/) || [''])[0];
check('sort block found', sortBlock.length > 20);
check('selecting a sort does not close', !/onClose/.test(sortBlock));
check('sheet passes returnFocusRef', comp.includes('returnFocusRef'));
check('content scrolls', comp.includes('ScrollView'));
check('no hex colours', !/#[0-9a-fA-F]{6}\b/.test(comp));

check('search.tsx renders SortFilterSheet', /<SortFilterSheet\b/.test(search));
check('search.tsx no old inline hide chip', !search.includes('Hide no one sharing'));
check('search.tsx no inline "Sort and filter" Sheet', !/<Sheet[^>]*title="Sort and filter"/.test(search));
// The sheet's hide toggle and Settings > Search sources > Hide dead torrents are one saved setting.
check('sheet hide toggle reads the saved hideDead pref', /const hideNoShare = prefs\.hideDead;/.test(search));
check('sheet hide toggle writes the saved hideDead pref', /updatePrefs\(\{ hideDead \}\)/.test(search));
check('no separate session-only hide state', !/\[hideNoShare, setHideNoShare\] = useState/.test(search));

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nall sort-filter checks passed');
