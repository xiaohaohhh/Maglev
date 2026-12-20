#!/usr/bin/env node
// 0.15 accessibility and polish: source checks for TalkBack focus, announcements, roles, tokens and motion.
process.removeAllListeners('warning');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');

let failed = 0;
function check(name, cond) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}`);
  }
}

const sheet = strip(read('components/ui/Sheet.tsx'));
const search = strip(read('app/(tabs)/search.tsx'));
const transfers = read('app/(tabs)/index.tsx');
const iconButton = strip(read('components/ui/IconButton.tsx'));
const tabs = strip(read('components/tabs/TabsSection.tsx'));
const detail = strip(read('app/torrent/[id].tsx'));
const ticket = strip(read('components/settings/StarTicket.tsx'));
const shell = strip(read('components/settings/TicketShell.tsx'));
const chip = strip(read('components/ui/Chip.tsx'));
const theme = read('constants/theme.ts');
const press = read('components/ui/PressableScale.tsx');
const row = strip(read('components/search/ResultRow.tsx'));
const icons = strip(read('components/settings/AppIconSection.tsx'));

console.log('Sheet');
check('Sheet calls setAccessibilityFocus', /setAccessibilityFocus/.test(sheet));
check('Sheet takes returnFocusRef', /returnFocusRef/.test(sheet));
check('Sheet moves focus to its title', /ref=\{titleRef\}/.test(sheet));
check('Sort sheet returns focus to its button', /returnFocusRef=\{sortBtnRef\}/.test(search));
check('IconButton can hand its pressable back for focus return', /pressableRef\?: React\.Ref/.test(iconButton) && /pressableRef=\{pressableRef\}/.test(iconButton));
check('Transfers More sheet returns focus to its button', /returnFocusRef=\{moreRef\}/.test(transfers) && /pressableRef=\{moreRef\}/.test(transfers));

console.log('Search announcements');
check('announces a removed recent search in Chinese', /announce\(`已从最近搜索中移除 \$\{text\}`\)/.test(search));
check('announces Added', /onAnnounce: announce/.test(search));
check('announces the search count in Chinese', /announce\(`正在搜索 \$\{eligible\.length\} 个来源`\)/.test(search));
check('announces result counts in Chinese', /'没有结果'/.test(search) && /`\$\{shown\.length\} 个结果`/.test(search));
check('announces the one-day hide action in Chinese', /announce\("隐藏一天"\)/.test(search));
check('recents card is labelled in Chinese', /accessibilityLabel="最近搜索"/.test(search));
check('fix line is one element', /accessible accessibilityLabel=\{fixLine\}/.test(search));
check('no live region left in search', !/accessibilityLiveRegion/.test(search));
check('category group is a labelled radiogroup in Chinese', /accessibilityRole="radiogroup" accessibilityLabel="分类"/.test(search));
check('category chips use localized radio labels', /role="radio" label=\{CATEGORY_LABEL/.test(search) && /all: '全部'/.test(read('components/search/meta.ts')) && /movies: '电影'/.test(read('components/search/meta.ts')));
check('recents and fix banner use Reveal', /<Reveal visible=\{showRecents\}>/.test(search) && /<Reveal visible animate=/.test(search));

console.log('Tabs, detail, ticket, chip');
check('TabsSection announces tab moves in Chinese', /移至第 \$\{to \+ 1\} 项，共 \$\{count\} 项/.test(tabs));
check('peer and tracker keys do not use the render index', !/keyExtractor=\{\(item, i\)/.test(detail) && !/\}-\$\{i\}`/.test(detail));
check('StarTicket burst hidden from a11y', /s\.burst\}[^>]*accessibilityElementsHidden[^>]*no-hide-descendants/.test(ticket));
check('StarTicket text is full strength on light', /dark \? 0\.7 : 1/.test(shell) && /dark \? 0\.8 : 1/.test(shell));
check('Chip has a radio role with checked state', /role\?: 'button' \| 'radio'/.test(chip) && /checked: selected/.test(chip));

console.log('Tokens and motion');
check('every palette has an outline token', (theme.match(/outline: 'rgba\((255, 255, 255|0, 0, 0), 0\.1\)'/g) || []).length === 3);
check('light outline is black 10%', /border: '#DAD9CF'[^\n]*outline: 'rgba\(0, 0, 0, 0\.1\)'/.test(theme));
check('app icon preview uses the outline token', /borderColor: c\.outline/.test(icons));
const scale = Number((theme.match(/pressScale:\s*([0-9.]+)/) || [])[1]);
check(`press scale ${scale} is within 0.95-0.97`, scale >= 0.95 && scale <= 0.97);
check('PressableScale defaults to the token', /scaleTo = motion\.pressScale/.test(press));
check('progress and count text use tabular-nums', /summary: \{[^}]*tabular-nums/.test(search) && /age: \{[^}]*tabular-nums/.test(row));

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nall passed');
