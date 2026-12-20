import assert from 'node:assert/strict';
import test from 'node:test';
import { approvedMatch, isLayerB, isLayerC, placeholders, scan, scopedKey, validateEntry } from './common.mjs';

test('TSX renders only copy, preserving interpolation order and JSX syntax', () => {
  const file = 'components/Notice.tsx';
  const source = 'const x = <Text testID="Leave this" title="Hello &amp; welcome">{`Hello ${first()} and ${second()}`}</Text>;';
  const items = scan(file, source);
  assert.deepEqual(items.map(({ text }) => text), ['Hello & welcome', 'Hello ${first()} and ${second()}']);
  assert.equal(items[0].render('你好，<Maglev>'), '"你好，&lt;Maglev&gt;"');
  assert.equal(items[1].render('你好 ${first()} 和 ${second()}'), '`你好 ${first()} 和 ${second()}`');
  assert.throws(() => items[1].render('你好 ${second()} 和 ${first()}'), /order/);
});

test('Kotlin keeps IDs intact, preserves interpolation, escapes quote and dollar', () => {
  const file = 'modules/maglev-engine/android/src/main/Notifications.kt';
  const source = 'val channel = NotificationChannel("downloading", "Downloading $name", 2)';
  const [item] = scan(file, source);
  assert.equal(scan(file, source).length, 1);
  assert.equal(item.text, 'Downloading $name');
  assert.equal(item.render('正在下载${name}，共 $5'), '"正在下载${name}，共 \\$5"');
  assert.throws(() => item.render('正在下载'), /interpolation/);
});

test('a normal global entry cannot be used in an unreviewed safety slot', () => {
  const file = 'components/DeleteSheet.tsx';
  const [item] = scan(file, 'const x = <Button label="Continue" />;');
  const record = { zh: '继续', status: 'approved', risk: 'normal', placeholders: [] };
  assert.equal(approvedMatch({ Continue: record }, file, item), null);
  assert.ok(approvedMatch({ [scopedKey(file, item)]: { ...record, risk: 'high_risk' } }, file, item));
});

test('the gate validates repeated placeholders, protected terms and review status', () => {
  const en = 'Open Maglev ${format({ n: 1 })} %s %s';
  const entry = { zh: '打开 Maglev ${format({ n: 1 })} %s %s', placeholders: placeholders(en), status: 'approved', risk: 'normal' };
  assert.equal(validateEntry(en, entry), '');
  assert.match(validateEntry(en, { ...entry, zh: entry.zh.slice(0, -3) }), /placeholder/);
  assert.match(validateEntry(en, { ...entry, zh: entry.zh.replace('Maglev', '应用') }), /protected/);
  assert.match(validateEntry(en, { ...entry, status: 'needs_review' }), /unreviewed/);
  assert.equal(validateEntry(en, { ...entry, status: 'needs_review' }, true), '');
});

test('layer C and generated Android output are outside the write scope', () => {
  for (const file of ['utils/settingsIndex.ts', 'scripts/test-future.js', 'release-notes/1.7.md']) {
    assert.ok(isLayerC(file));
    assert.equal(isLayerB(file), false);
  }
  assert.equal(isLayerB('android/app/src/main/Foo.kt'), false);
});

test('preview opts into draft and review entries without bypassing risk scope', () => {
  const file = 'components/DeleteSheet.tsx';
  const [item] = scan(file, 'const x = <Button label="Continue" />;');
  const entry = { zh: '继续', status: 'needs_review', risk: 'high_risk', placeholders: [] };
  const memory = { [scopedKey(file, item)]: entry };
  assert.equal(approvedMatch(memory, file, item), null);
  assert.ok(approvedMatch(memory, file, item, true));
  assert.equal(approvedMatch({ Continue: entry }, file, item, true), null);
  assert.match(validateEntry(scopedKey(file, item), entry), /unreviewed/);
});
