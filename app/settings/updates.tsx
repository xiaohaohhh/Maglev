import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import Constants from 'expo-constants';
import { touch } from '../../constants/theme';
import { Button, ListRow, SectionHeader, Toggle } from '../../components/ui';
import { Caption, Card, SettingsPage } from '../../components/settings/SettingsParts';
import { highlightCopy, listsCopy } from '../../constants/copy';
import { RELEASES_PAGE_URL } from '../../utils/update';
import { useUpdatePrefs } from '../../utils/prefs/update';
import { useListPrefs } from '../../utils/prefs/lists';
import { checkListsNow, setListsAutoCheck, useListsState } from '../../utils/lists';
import { newestUpdate, useFilterStatus } from '../../utils/filters';
import { adBusy, sourcesBusy, type AdState, type SourcesState } from '../../utils/lists/machine';
import { relativeTime } from '../../utils/feeds';

const LISTS_CAPTION = 'Ad block list, search sources and trackers.';

/** The result line under the "Search sources and trackers" row, or null before any check. */
function sourcesResult(st: SourcesState): string | null {
  switch (st.kind) {
    case 'checking':
    case 'verifying':
      return listsCopy.checking;
    case 'unchanged':
      return listsCopy.values.upToDate;
    case 'applied':
      return st.changed > 0 ? listsCopy.values.updatedSources(st.changed) : listsCopy.values.updated;
    case 'rejected':
      return listsCopy.hints.rejected;
    case 'failed':
      return st.why === 'blocked' ? listsCopy.hints.blocked : listsCopy.values.failed;
    default:
      return null;
  }
}

/**
 * The result line under the "Filter lists" row, or null before any check or when the automatic check skipped it. A
 * Check now that found no browser to block for (Downloading, then Skipped with a reason) says why nothing was updated.
 */
function adResult(st: AdState): string | null {
  switch (st.kind) {
    case 'downloading':
      return listsCopy.checking;
    case 'notModified':
      return listsCopy.values.upToDate;
    case 'updated':
      return listsCopy.values.updated;
    case 'failed':
      return st.why === 'blocked' ? listsCopy.hints.blocked : st.why === 'invalid' ? listsCopy.hints.rejected : listsCopy.values.failed;
    case 'skipped':
      return st.reason === 'noBrowser' ? listsCopy.hints.noBrowser : null;
    default:
      return null;
  }
}

export default function UpdatesSettings() {
  const appVersion = Constants.expoConfig?.version ?? '—';
  const [prefs, setPrefs] = useUpdatePrefs();
  const lists = useListsState();
  const [listPrefs] = useListPrefs();
  const filterStatus = useFilterStatus();

  // The filter lists' "Updated" line: the newest list in use, from native's status (it moves only when one goes live).
  const newestFilters = newestUpdate(filterStatus);
  const adLine = newestFilters != null ? listsCopy.adList.updated(relativeTime(newestFilters)) : null;
  // The time of the last check that got an answer wins: the file's own date only moves when a new file is published.
  const sourcesStamp = listPrefs.sourcesFile ? Date.parse(listPrefs.sourcesFile.generatedAt) || listPrefs.lastListCheckAt : null;
  const sourcesLine = listPrefs.lastSourcesOkAt
    ? listsCopy.sources.checked(relativeTime(listPrefs.lastSourcesOkAt))
    : listPrefs.appliedSerial > 0 && sourcesStamp
      ? listsCopy.sources.updated(relativeTime(sourcesStamp))
      : listsCopy.sources.builtIn;
  // A bare "Updated" result under a line that already starts with "Updated 3 h ago" says the same thing twice.
  const lines = (...parts: (string | null)[]) =>
    parts.filter((part, i) => part && !(i > 0 && part === listsCopy.values.updated && parts[0]?.startsWith(listsCopy.values.updated))).join('\n');

  return (
    <SettingsPage title="Updates">
      <Stack.Screen options={{ headerShown: false }} />
      <SectionHeader title="App" />
      <Card>
        <ListRow title="App version" value={appVersion} />
        <ListRow title="查看中文版发布" icon="github" onPress={() => void Linking.openURL(RELEASES_PAGE_URL)} />
        <ListRow
          title={highlightCopy.settingTitle}
          subtitle={highlightCopy.settingSubtitle}
          accessory={
            <Toggle
              value={prefs.showHighlights}
              onValueChange={(showHighlights) => setPrefs({ showHighlights })}
              accessibilityLabel={highlightCopy.settingTitle}
            />
          }
        />
      </Card>
      <SectionHeader title="Lists" />
      <Caption>{LISTS_CAPTION}</Caption>
      <Card>
        <ListRow
          title={listsCopy.autoUpdate}
          subtitle={listsCopy.hints.autoUpdateSubtitle}
          accessory={
            <Toggle
              value={listPrefs.listsAutoCheck}
              onValueChange={setListsAutoCheck}
              accessibilityLabel={listsCopy.autoUpdate}
            />
          }
        />
        <ListRow
          title={listsCopy.adList.title}
          subtitle={lines(adLine, adResult(lists.ad))}
          accessory={
            <View style={s.checkNow}>
              <Button
                fullWidth
                // Dots only while it checks: the row's own line already says Checking, and the label would wrap beside the dots.
                label={adBusy(lists) ? '' : listsCopy.checkNow}
                variant="secondary"
                loading={adBusy(lists)}
                onPress={() => void checkListsNow('ad')}
                accessibilityLabel={`${listsCopy.checkNow}: ${listsCopy.adList.title}`}
              />
            </View>
          }
        />
        <ListRow
          title={listsCopy.sources.title}
          subtitle={lines(sourcesLine, sourcesResult(lists.sources))}
          accessory={
            <View style={s.checkNow}>
              <Button
                fullWidth
                label={sourcesBusy(lists) ? '' : listsCopy.checkNow}
                variant="secondary"
                loading={sourcesBusy(lists)}
                onPress={() => void checkListsNow('sources')}
                accessibilityLabel={`${listsCopy.checkNow}: ${listsCopy.sources.title}`}
              />
            </View>
          }
        />
      </Card>
    </SettingsPage>
  );
}

const s = StyleSheet.create({
  // A fixed width, so the button keeps its size (and the row text its width) while it shows the loading dots.
  checkNow: { width: touch.min * 3 },
});
