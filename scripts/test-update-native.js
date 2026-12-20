#!/usr/bin/env node
// Static contracts for the fork's disabled updater and the dormant upstream implementation.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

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
/** Body of the Kotlin function whose declaration line matches `re`, by brace counting. */
function body(src, re) {
  const m = re.exec(src);
  if (!m) return '';
  let i = src.indexOf('{', m.index);
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}' && --depth === 0) return src.slice(i, j + 1);
  }
  return src.slice(i);
}

const dir = 'modules/maglev-engine/android/src/main/java/com/maglev/engine/update/';
const upd = read(dir + 'AppUpdater.kt');
const rcv = read(dir + 'UpdateInstallReceiver.kt');
const src = read(dir + 'InstallSource.kt');
const rep = read(dir + 'UpdateReplacedReceiver.kt');
const pick = read(dir + 'UpdatePicker.kt');
const feed = read(dir + 'ReleaseFeed.kt');
const store = read(dir + 'UpdateStore.kt');
const audit = read(dir + 'UpdateAudit.kt');
const worker = read(dir + 'UpdateCheckWorker.kt');
const dlog = read('modules/maglev-engine/android/src/main/java/com/maglev/engine/DebugLog.kt');
const mod = read('modules/maglev-engine/android/src/main/java/com/maglev/engine/MaglevEngineModule.kt');
const manifest = read('modules/maglev-engine/android/src/main/AndroidManifest.xml');

console.log('[who updates]');
check('installer comes from getInstallSourceInfo on API 30+, getInstallerPackageName below', /Build\.VERSION_CODES\.R/.test(src) && /getInstallSourceInfo\(context\.packageName\)\.installingPackageName/.test(src) && /getInstallerPackageName/.test(src));
for (const id of ['org.fdroid.fdroid', 'org.fdroid.basic', 'com.looker.droidify', 'com.machiav3lli.fdroid', 'in.sunilpaulmathew.izzyondroid']) check(`${id} is fdroid`, src.includes(`"${id}"`));
check('Obtainium and its sub-packages, and Play', /dev\.imranr\.obtainium/.test(src) && /startsWith\("\$OBTAINIUM\."\)/.test(src) && /com\.android\.vending/.test(src));
check('module exposes getInstallSource with managedBy', /AsyncFunction\("getInstallSource"\)/.test(mod) && /"managedBy" to InstallSource\.managedBy\(installer\)/.test(mod));

for (const id of ['app.accrescent.client']) check(`${id} is accrescent`, src.includes(`"${id}"`) && /installer == ACCRESCENT -> "accrescent"/.test(src));
for (const id of ['com.aurora.store', 'com.sec.android.app.samsungapps', 'com.amazon.venezia', 'com.xiaomi.market', 'com.huawei.appmarket', 'com.heytap.market', 'com.oppo.market']) check(`${id} is store`, src.includes(`"${id}"`));
check('store installers map to "store"', /installer in STORES -> "store"/.test(src));
check('a sideload installer (system installer, browser, shell, Maglev) stays unmanaged', !/"com\.android\.packageinstaller"|"com\.android\.shell"|"com\.maglev"/.test(src) && /else -> null/.test(src));
check('the bridge type preserves Accrescent and store installer results', /'accrescent' \| 'store'/.test(read('modules/maglev-engine/src/MaglevEngine.types.ts')));

console.log('\n[fork disables in-app APK updates]');
check('the Kotlin fork gate is off and returns UPDATE_DISABLED', /const val ENABLED = false/.test(upd) && /const val DISABLED = "UPDATE_DISABLED"/.test(upd));
for (const fn of ['download', 'install']) {
  const entry = body(upd, new RegExp(`fun ${fn}\\(`));
  check(`${fn} refuses before side effects, otherwise honors MANAGED`, /^\{\s*if \(!ENABLED\) return failure\(DISABLED, DISABLED_MESSAGE\)\s*managed\(context\)\?\.let \{ return it \}/.test(entry));
}
check('MANAGED comes from InstallSource.managedBy', /InstallSource\.managedBy\(context\) != null\) failure\("MANAGED"/.test(upd));
for (const [fn, result] of [['check', 'Result.Failed'], ['checkUnsigned', 'Result.Failed'], ['recheck', 'Rechecked']]) {
  const entry = body(pick, new RegExp(`fun ${fn}\\(`));
  check(`${fn} refuses before entering the picker`, entry.replace(/\s+/g, ' ').startsWith(`{ if (!AppUpdater.ENABLED) return ${result}(AppUpdater.DISABLED)`));
}
check('the native feed and legacy fetchReleases reject with UPDATE_DISABLED before GitHub',
  /^\{\s*if \(!AppUpdater\.ENABLED\) return Result\.Failed\(AppUpdater\.DISABLED\)/.test(body(feed, /fun fetchUrl\(/)) &&
  /AsyncFunction\("fetchReleases"\)[\s\S]*?if \(!AppUpdater\.ENABLED\) \{\s*promise\.resolve\(Json\.failure\(AppUpdater\.DISABLED,[\s\S]*?ReleaseFeed\.fetch\(/.test(mod));
check('legacy package callbacks exit before opening the installer or relaunching the app',
  /if \(!AppUpdater\.ENABLED\) \{\s*UpdateSchedule\.discardDisabledWork\(app\)\s*return\s*\}\s*if \(intent\.action == ACTION_INSTALL\)/.test(rcv) &&
  /if \(!AppUpdater\.ENABLED\) \{\s*UpdateSchedule\.discardDisabledWork\(app\)\s*return\s*\}[\s\S]*?AppUpdater\.takeRelaunch/.test(rep));
check('startup and persisted APK work discard old state without scheduling new checks',
  /OnCreate \{[\s\S]*?UpdateSchedule\.discardDisabledWork\(it\)/.test(mod) &&
  /^\{\s*if \(!AppUpdater\.ENABLED\) return discardDisabledWork\(c\)/.test(body(worker, /fun apply\(/)) &&
  /^\{\s*if \(!AppUpdater\.ENABLED\) \{\s*discardDisabledWork\(c\)\s*return Outcome\.DONE/.test(body(worker, /fun runOnce\(/)));
const discard = body(worker, /fun discardDisabledWork\(/);
check('only daily and Wi-Fi APK jobs are cancelled',
  [...discard.matchAll(/wm\.cancelUniqueWork\((\w+)\)/g)].map((match) => match[1]).join(',') === 'UNIQUE_DAILY,UNIQUE_WIFI' &&
  !/cancelAllWork/.test(discard));
check('discard removes updater artifacts and abandons updater install sessions',
  /AppUpdater\.cleanup\(c, null\)/.test(discard) && /UpdateNotices\.discardAll\(c\)/.test(discard) &&
  /ReleaseFeed\.discardCache\(c\)/.test(discard) && /UpdatePicker\.discardCache\(c\)/.test(discard) &&
  /prefs\(c\)\.edit\(\)\.clear\(\)/.test(discard) && /AppUpdater\.discardDisabledInstall\(c\)/.test(discard) &&
  /installer\.mySessions\.filter \{ it\.appPackageName == PACKAGE \}/.test(upd) && /UpdateStore\.clearPending\(context\)/.test(upd));

console.log('\n[download]');
check('host rule: github.com or a host under .githubusercontent.com, no fixed list', /GITHUB_HOST = "github\.com"/.test(upd) && /GITHUB_CONTENT_SUFFIX = "\.githubusercontent\.com"/.test(upd) && !/ALLOWED_HOSTS/.test(upd) && /host == GITHUB_HOST \|\| host\.endsWith\(GITHUB_CONTENT_SUFFIX\)/.test(upd));
check('only https URLs on the default port pass', /u\.protocol != "https"/.test(upd) && /u\.port != -1 && u\.port != 443/.test(upd) && /u\.host\.lowercase\(\)/.test(upd));
check('the manual unsigned path shares the same rule: its downloads go through isAllowedUrl, and so does the manifest reader', /isAllowedUrl\(url\)/.test(upd) && /AppUpdater\.isAllowedUrl\(current\.toString\(\)\)/.test(pick));
check('the URL is checked before downloading and on every redirect hop', /if \(!isAllowedUrl\(url\)\) return failure\("UPDATE_INVALID"/.test(upd) && /if \(!isAllowedUrl\(current\.toString\(\)\)\)/.test(upd));
check('redirects are followed by hand, at most 5', /instanceFollowRedirects = false/.test(upd) && /MAX_REDIRECTS = 5/.test(upd) && /\+\+hops > MAX_REDIRECTS/.test(upd));
check('60 s read timeout, no fixed cap below GitHub\'s 2 GiB per file, and a download stops at the signed size', /READ_TIMEOUT_MS = 60_000/.test(upd) && /MAX_BYTES = 2048L \* 1024 \* 1024/.test(upd) && /bytes > MAX_BYTES \|\| bytes > limit/.test(upd) && /expectedSize > 0 && total != expectedSize/.test(upd));
check('a download needs 2.5 times its size free (getAllocatableBytes on API 26+) and resumes with If-Range on the ETag', /SPACE_FACTOR = 2\.5/.test(upd) && /getAllocatableBytes/.test(upd) && /"If-Range", ifRange/.test(upd) && /startsWith\("W\/"\)/.test(upd));
check('writes <sha256>.apk.part, then renames', /"\$sha256\.apk\.part"/.test(upd) && /part\.renameTo\(done\)/.test(upd) && /File\(context\.cacheDir, "updates"\)/.test(upd));
check('resumable with Range', /"Range", "bytes=\$from-"/.test(upd) && /206 ->/.test(upd) && /416/.test(upd));
check('progress is throttled to 4 a second', /PROGRESS_EVERY_MS = 250L/.test(upd) && /"onUpdateProgress"/.test(upd));
check('one download at a time, a second joins the first', /FutureTask/.test(upd) && /cur != null && !cur\.isDone/.test(upd));
check('own HttpURLConnection, not the transfer engine', /HttpURLConnection/.test(upd) && !/EngineHost\.(addDownload|addTorrent)/.test(upd));
check('events are declared on the module', /Events\([^)]*"onUpdateProgress"[^)]*"onUpdateResult"/.test(mod));
check('error codes: NETWORK, HTTP_STATUS, STORAGE_FULL, UPDATE_INVALID, MANAGED', ['NETWORK', 'HTTP_STATUS', 'STORAGE_FULL', 'UPDATE_INVALID', 'MANAGED'].every((c) => upd.includes(`"${c}"`)));
check('cleanup deletes everything but the pending file', /fun cleanup\(context: Context, keepPath: String\?, keepSha: String\? = null\)/.test(upd) && /AsyncFunction\("cleanupUpdates"\)/.test(mod));

console.log('\n[verify before every install]');
const verify = body(upd, /fun verify\(/);
check('SHA-256 and size of the file equal the offer\'s', /sha256Hex\(file\) != expect\.sha256\.lowercase\(\)/.test(verify) && /file\.length\(\) != expect\.size/.test(verify) && /MessageDigest\.getInstance\("SHA-256"\)/.test(upd));
check('package name is com.maglev', /PACKAGE = "com\.maglev"/.test(upd) && /archive\.packageName != PACKAGE/.test(verify));
check('versionCode equals the manifest\'s and is greater than the installed one; minSdk and ABI suit this phone', /code <= versionOf\(installed\)/.test(verify) && /code != expect\.versionCode/.test(verify) && /longVersionCode/.test(upd) && /minSdk > Build\.VERSION\.SDK_INT/.test(verify) && /Build\.SUPPORTED_ABIS/.test(verify));
check('the archive\'s signer lineage holds the installed signer, a pinned release copy', /apkContentsSigners/.test(upd) && /own = signers\(installed\)/.test(verify) && /own\.intersect\(lineage\)\.isEmpty\(\)/.test(verify) && /lineage\.isEmpty\(\)/.test(verify) && /ReleaseSigner\.check\(context\) != ReleaseSigner\.RELEASE/.test(verify));
check('lineage: signingCertificateHistory, else apkContentsSigners, else GET_SIGNATURES (below API 28 or a null signingInfo)', /signingCertificateHistory/.test(upd) && /fun archiveLineage/.test(upd) && /archiveInfo\(pm, path, PackageManager\.GET_SIGNATURES\)/.test(upd));
check('getPackageArchiveInfo with GET_SIGNING_CERTIFICATES and the API 33 overload', /GET_SIGNING_CERTIFICATES/.test(upd) && /PackageInfoFlags\.of\(flags\(\)\.toLong\(\)\)/.test(upd) && /getPackageArchiveInfo/.test(upd));
check('download verifies after the rename and deletes a bad file', /val bad = verify\(context, done, expect\)/.test(upd) && /done\.delete\(\)/.test(upd));
const install = body(upd, /fun install\(/);
check('install rechecks the release, then verifies again, before opening a session', install.indexOf('UpdatePicker.recheck(context, sha)') > -1 && install.indexOf('UpdatePicker.recheck(context, sha)') < install.indexOf('verify(context, file, expect)') && install.indexOf('verify(context, file, expect)') < install.indexOf('createSession'));
check('install only reads files inside cacheDir/updates', /inUpdatesDir\(context, path\) \?: return failure\("UPDATE_INVALID"/.test(install));
check('the message for a failed check is the contract one', /This update didn't pass Maglev's checks, so it wasn't installed\./.test(upd));

check('download() also refuses with BLOCKED when VPN only is set and no VPN is up', /requireVpn: Boolean = false/.test(upd) && /requireVpn && network\(context\)\["vpn"\] != true\) return failure\("BLOCKED"/.test(upd) && /requireVpn: Boolean, promise/.test(mod) && /size\.toLong\(\), requireVpn\)/.test(mod));
check('cleanup keeps the .apk and .apk.part of the pending or available sha', /keepSha: String\? = null/.test(upd) && /"\$sha\.apk\.part"/.test(upd) && /keepSha: String\?, promise/.test(mod));

console.log('\n[install]');
check('install takes the release sha and verifies against it, not the file name', /fun install\(context: Context, path: String, silent: Boolean, sha256: String\)/.test(upd) && !/removeSuffix\("\.apk"\)/.test(install) && /val sha = sha256\.lowercase\(\)/.test(install) && /sha256: String, promise/.test(mod));
check('every catch after createSession abandons the session', (install.match(/abandon\(installer, sessionId\)/g) || []).length === 2 && install.indexOf('sessionId = id') > install.indexOf('createSession') && /abandonSession\(id\)/.test(upd));
check('MODE_FULL_INSTALL session', /SessionParams\.MODE_FULL_INSTALL/.test(install));
const silentUse = [...install.matchAll(/USER_ACTION_NOT_REQUIRED/g)].length;
check('USER_ACTION_NOT_REQUIRED only with silent on a signed offer, API 31+', silentUse === 1 && /val quiet = silent && offer\?\.mode == UpdatePicker\.MODE_SIGNED/.test(install) && /if \(quiet && Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.S\) \{\s*params\.setRequireUserAction\(PackageInstaller\.SessionParams\.USER_ACTION_NOT_REQUIRED\)/.test(install));
check('setRequestUpdateOwnership only on API 34+', /if \(Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.UPSIDE_DOWN_CAKE\) \{[^}]*setRequestUpdateOwnership\(true\)/.test(install));
check('the status PendingIntent goes to UpdateInstallReceiver and is FLAG_MUTABLE on API 31+', /Intent\(context, UpdateInstallReceiver::class\.java\)/.test(install) && /FLAG_MUTABLE/.test(install) && /PendingIntent\.getBroadcast/.test(install) && /session\.commit\(pi\.intentSender\)/.test(install));
check('canRequestPackageInstalls() false returns needs_permission', /canRequestPackageInstalls\(\)/.test(install) && /"status" to "needs_permission"/.test(install));
check('needs_permission is checked before the session is created', install.indexOf('canRequestPackageInstalls') < install.indexOf('createSession'));
check('the permission button opens ACTION_MANAGE_UNKNOWN_APP_SOURCES for the package', /ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri\.parse\("package:\$\{context\.packageName\}"\)/.test(upd) && /AsyncFunction\("openInstallPermissionSettings"\)/.test(mod));
check('install and download run off the main thread', /ioScope\.launch \{ promise\.resolve\(Json\.camelize\(AppUpdater\.install/.test(mod) && /ioScope\.launch \{ promise\.resolve\(Json\.camelize\(AppUpdater\.download/.test(mod));

console.log('\n[receiver]');
check('handles STATUS_PENDING_USER_ACTION, SUCCESS, and failures', ['STATUS_PENDING_USER_ACTION', 'STATUS_SUCCESS', 'STATUS_FAILURE_ABORTED', 'STATUS_FAILURE_STORAGE'].every((s) => rcv.includes(s)));
check('starts the confirm intent in the foreground, else posts the Install notification', /if \(AppUpdater\.inForeground\)/.test(rcv) && /startActivity\(confirm\)/.test(rcv) && /UpdateNotices\.showConfirm/.test(rcv));
check('failures reach JS as onUpdateResult {ok:false, code, message}', /"onUpdateResult"/.test(rcv) && /linkedMapOf\("ok" to false, "code" to code, "message" to message\)/.test(rcv));
check('the receiver is declared and not exported', /<receiver\s+android:name="\.update\.UpdateInstallReceiver"\s+android:exported="false"/.test(manifest));
check('MY_PACKAGE_REPLACED posts the updated notice only for an install Maglev started', /<receiver\s+android:name="\.update\.UpdateReplacedReceiver"\s+android:exported="false">[\s\S]*?MY_PACKAGE_REPLACED/.test(manifest) && /installingVersion\(app\) \?: return/.test(rep) && /UpdateNotices\.show\(app, "updated", version\)/.test(rep));
const notices = read(dir + 'UpdateNotices.kt');
check('the ready notice Install action broadcasts to the receiver, which starts the install', /ACTION_INSTALL/.test(notices) && /PendingIntent\.getBroadcast/.test(notices) && /intent\.action == ACTION_INSTALL/.test(rcv) && /AppUpdater\.install\(app, path, false, sha\)/.test(rcv) && /goAsync\(\)/.test(rcv));
check('the Install action falls back to About when the install did not start', /UpdateNotices\.show\(app, "ready", version\)/.test(rcv) && /val action = if \(path != null && sha256 != null\) installAction\(context, version, path, sha256\) else about/.test(notices));
check('installing_version is cleared on failure, cancel and a different installed version', (rcv.match(/AppUpdater\.clearInstalling\(app\)/g) || []).length === 5 && /AppUpdater\.clearInstalling\(app\)/.test(rep) && /installed == version/.test(rep));
check('the module passes path and sha to the ready notice', /path: String\?, sha256: String\?, promise/.test(mod) && /UpdateNotices\.show\(c, kind, version, path, sha256\)/.test(mod));
check('foreground flag follows the activity', /AppUpdater\.inForeground = true/.test(mod) && /AppUpdater\.inForeground = false/.test(mod));
check('an Updates notification channel exists', /CH_UPDATES = "maglev_updates"/.test(read(dir + 'UpdateNotices.kt')) && /"Updates"/.test(read(dir + 'UpdateNotices.kt')));
check('old updater notices and all their PendingIntents are cancelled',
  /setOf\(ID_AVAILABLE, ID_READY, ID_UPDATED\)/.test(notices) && /filter \{ it\.id in ids \}/.test(notices) &&
  /contentIntent\?\.cancel\(\)/.test(notices) && /actionIntent\?\.cancel\(\)/.test(notices) && /ids\.forEach \{ nm\.cancel\(it\) \}/.test(notices));

console.log('\n[plugin and permissions]');
const plugin = require('../plugins/withSelfUpdate.js');
const m = plugin.addSelfUpdatePermissions({});
const names = m['uses-permission'].map((p) => p.$['android:name']);
check('the plugin adds REQUEST_INSTALL_PACKAGES and UPDATE_PACKAGES_WITHOUT_USER_ACTION', names.includes('android.permission.REQUEST_INSTALL_PACKAGES') && names.includes('android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION'));
check('and ENFORCE_UPDATE_OWNERSHIP, which setRequestUpdateOwnership requires', names.includes('android.permission.ENFORCE_UPDATE_OWNERSHIP'));
check('it is idempotent', plugin.addSelfUpdatePermissions(m)['uses-permission'].length === names.length);
const app = JSON.parse(read('app.json')).expo;
check('app.json registers the plugin', app.plugins.includes('./plugins/withSelfUpdate.js'));
check('app.json does not block the updater permissions', !(app.android.blockedPermissions || []).some((p) => /REQUEST_INSTALL_PACKAGES|UPDATE_PACKAGES_WITHOUT_USER_ACTION|ENFORCE_UPDATE_OWNERSHIP/.test(p)));
check('the plugin says a Play build must drop them', /PLAY BUILD/.test(read('plugins/withSelfUpdate.js')) && /PLAY BUILD/.test(read('scripts/test-manifest-permissions.js')));

console.log('\n[bridge]');
const bridge = read('modules/maglev-engine/src/MaglevNativeBridge.ts');
for (const fn of ['getInstallSource', 'downloadUpdate', 'installUpdate', 'cancelUpdateDownload', 'onUpdateProgress', 'onUpdateResult']) check(`bridge exposes ${fn}`, new RegExp(`public (async )?${fn}\\(`).test(bridge));
const mock = read('modules/maglev-engine/src/MaglevMockEngine.ts');
check('the mock never fakes a download or install', /downloadUpdate\(\)[^\n]*\{\s*return this\.updateUnavailable\(\)/.test(mock) && /installUpdate\(\)[^\n]*\{\s*return this\.updateUnavailable\(\)/.test(mock) && /managedBy: null/.test(mock));

console.log('\n[About and wiring]');
const layout = read('app/_layout.tsx');
check('_layout starts list updates and legacy APK cleanup once the engine is ready', /startUpdates\(\)/.test(layout));
const about = read('app/settings/about.tsx');
const updates = read('app/settings/updates.tsx');
const idx = read('utils/update/index.ts');
check('the Updates screen opens only the fork release page for APK updates',
  /RELEASES_PAGE_URL = 'https:\/\/github\.com\/xiaohaohhh\/Maglev\/releases'/.test(idx) && /Linking\.openURL\(RELEASES_PAGE_URL\)/.test(updates) &&
  !/updateCopy\.modes|updateAutoCheck|checkNow\(|checkAnotherWay\(|downloadUpdate\(|installUpdate\(/.test(updates));
check('About retains Report a bug', /updateCopy\.report\.title/.test(about) && /openBugReport/.test(about));
const reportBug = read('utils/update/reportBug.ts');
check('Report a bug sends version, Android release and device', /Platform\.constants/.test(reportBug) && /buildIssueUrl\(\{ version: Constants\.expoConfig\?\.version \?\? '', android, device \}\)/.test(reportBug));
check('the device name goes through deviceLabel (no repeated maker)', /deviceLabel\(c\.Manufacturer, c\.Model\)/.test(reportBug));
check('no raw hex colours in the updater UI', !/#[0-9a-fA-F]{6}\b/.test(about + updates));

console.log('\n[list updates and APK cleanup]');
check('list updates keep their own startup, toggle and manual actions',
  /startListUpdates\(\)/.test(idx) && /onValueChange=\{setListsAutoCheck\}/.test(updates) &&
  /checkListsNow\('ad'\)/.test(updates) && /checkListsNow\('sources'\)/.test(updates));
check('startup removes old APK preferences and only asks native to cancel APK work',
  /updateUpdatePrefs\(\{ updateAutoCheck: false, available: null, pending: null, notifiedVersion: null \}\)/.test(idx) &&
  /maglevEngine\.configureUpdates\(\s*\{ autoCheck: false,/.test(idx) &&
  !/\b(?:checkUpdate|checkUpdateUnsigned|checkForUpdate|fetchReleases|downloadUpdate|installUpdate)\(/.test(idx));

console.log('\n[hardening: github.com fallback, recheck, install way out, audit]');
check('REPO_SLUG sits beside REPO_ID, and release pages use it', /const val REPO_ID = \d+L\s+[^\n]*\n\s*const val REPO_SLUG = "Kaos599\/Maglev"/.test(pick) && /RELEASES_BASE = "https:\/\/github\.com\/\$REPO_SLUG\/releases"/.test(pick));
const viaGithub = body(pick, /private fun checkViaGithub\(/);
const fbManifest = body(pick, /private fun fallbackManifest\(/);
check('the fallback reads releases/latest/download for the manifest and its signature, never api.github.com', /latest\/download\/\$\{UpdateManifest\.FILE\}/.test(fbManifest) && /latest\/download\/\$\{UpdateManifest\.SIG_FILE\}/.test(fbManifest) && !/api\.github\.com/.test(viaGithub + fbManifest) && /getSmall\(/.test(fbManifest));
check('the fallback verifies with the pinned keys and builds download/<tag>/<name> addresses', /UpdateManifest\.verify\(bytes, sig\.toString/.test(fbManifest) && /\$RELEASES_BASE\/download\/\$\{m\.tag\}\/\$\{it\.name\}/.test(pick) && /TAG_RE\.matches\(m\.tag\)/.test(pick));
check('every API failure (rate limit, wait window, network, HTTP, bad list) goes to the fallback; a failed fallback returns the API failure with its retry time', (body(pick, /private fun checkSigned\(/).match(/checkViaGithub\(/g) || []).length === 2 && /Result\.Failed\(why\.code, why\.retryAt\)/.test(viaGithub));
check('the fallback joins the pulled memory, marks a good check, and is mode signed through pick', /learnPulled\(c, m\)/.test(viaGithub) && /UpdateStore\.markChecked\(c\)/.test(viaGithub) && /viaGithub = true/.test(viaGithub) && /"source" to if \(viaGithub\)/.test(pick));
const signed = body(pick, /private fun checkSigned\(/);
check('pulled is learned only from published rows: not drafts, not prereleases', /if \(row\.prerelease \|\| row\.draft\) continue\s+val m = manifests\[row\.id\] \?: continue\s+for \(p in m\.pulled\) learned/.test(signed) && !/for \(m in manifests\.values\)/.test(signed));
check('the fallback reads only the latest release, which is never a prerelease or draft, so its pulled list is learned', /never gives to a draft or a prerelease|never to a draft or a prerelease|never give[^\n]*draft/.test(pick) || /GitHub never gives to a draft or a prerelease/.test(pick));
check('the rate-limit wait window answers RATE_LIMITED without a request, so a tap inside it reaches the fallback at once', /retryAt > now && retryAt - now <= MAX_WAIT_MS\) return Result\.Failed\("RATE_LIMITED", retryAt\)/.test(feed));
const recheck = body(pick, /fun recheck\(/);
check('recheck: API first; pulled always refuses; behind the fallback the latest manifest\'s own code supersedes (even with no offer for this phone), and only the latest release being this very one (same tag, normalised) clears it, anything else waits', /Rechecked\("UPDATE_PULLED"\)/.test(recheck) && /\(res\.latestCode \?: 0L\) > was\.versionCode \/ 10 -> Rechecked\("UPDATE_SUPERSEDED"\)/.test(recheck) && /sameTag\(res\.latestTag, was\.tag\) -> Rechecked\(null\)/.test(recheck) && /else -> Rechecked\("NETWORK", res\.apiRetryAt\)/.test(recheck) && /sameTag\(m\.tag, was\.tag\) -> Rechecked\(null\)/.test(body(pick, /private fun recheckManualViaGithub\(/)) && /latestTag = m\.tag, latestCode = m\.versionCode/.test(viaGithub) && /removePrefix\("v"\)/.test(pick) && /lowercase\(\)/.test(body(pick, /fun sameTag\(/)));
check('install fails closed: with no answer that settles it from either source it is CHECK_FIRST with retryAt, whatever was downloaded or checked before; there is no grace window', /failure\("CHECK_FIRST"[^\n]*\n?\s*\.plus\("retryAt"/.test(install) && !/GRACE|checkedWithin/.test(upd + store + pick) && /else -> \{\s+UpdateAudit\.record\(context, "system", "recheck", "installing", "refused", "CHECK_FIRST"\)/.test(install));
check('install: pulled and superseded delete the file and refuse before verification', /"UPDATE_PULLED", "UPDATE_SUPERSEDED" -> \{[^}]*deleteRelease\(context, sha\)\s*return failure/.test(install) && install.indexOf('deleteRelease(context, sha)') < install.indexOf('verify(context, file, expect)') && /code \/ 10 in UpdateStore\.pulled\(context\)/.test(verify));
check('the last good check is kept for the debug log, and only when a manifest verified', /fun markChecked/.test(store) && /if \(manifests\.isNotEmpty\(\)\) UpdateStore\.markChecked\(c\)/.test(signed));
check('an install result with no JS listening is stored with its session id, time and retryAt, returned only for the install in flight, and forgotten only by the id it returned; a new install clears it', /UpdateStore\.putResult\(app, body, session, recordCleared\)/.test(rcv) && /put\("session", sessionId\)/.test(store) && /put\("retryAt"/.test(store) && /put\("at", System\.currentTimeMillis\(\)\)/.test(store) && /optInt\("session", -1\) == \(rec\?\.sessionId \?: -2\)/.test(store) && /consumeId != null && consumeId == id/.test(store) && /"result" to UpdateStore\.result\(context, consumeId\)/.test(upd) && /UpdateStore\.clearResult\(context\)\s+val offer/.test(upd) && /installStatus\(c, consumeId\?\.toLong\(\)\)/.test(mod));
check('a refusal the receiver clears the install record for is still replayed on resume: it is stored as recordCleared and returned while no install is recorded, and a new install clears it', /"CANT_INSTALL_HERE", "This update can't install on this phone\."\), recordCleared = true\)/.test(rcv) && /if \(recordCleared\) put\("recordCleared", true\)/.test(store) && /\(rec == null && o\.optBoolean\("recordCleared", false\)\)/.test(store));
check('a status about another session than the install in flight is ignored before it clears or emits anything; events name their session; the notification path reports the real one', /about >= 0 && about != \(now\?\.sessionId \?: -1\)/.test(rcv) && rcv.indexOf('STALE_SESSION') < rcv.indexOf('UpdateStore.clearSession(app)') && /"sessionId" to session\.toDouble\(\)/.test(rcv) && /\(res\["sessionId"\] as\? Number\)\?\.toInt\(\)/.test(rcv) && /"status" to "started", "sessionId" to id\.toDouble\(\)/.test(upd) && /abandon\(installer, it\) \}\s+UpdateStore\.setInstalling\(context, null\)/.test(upd));
check('a file that failed its checks is remembered natively, and the background job leaves it alone for a day', /UpdateStore\.rememberRefused\(context, sha256\)/.test(upd) && /fun isRefused/.test(store) && /UpdateStore\.isRefused\(c, release\.sha256, REFUSED_MS\)/.test(worker) && /REFUSED_MS = 24L/.test(worker) && body(worker, /fun runOnce\(/).indexOf('isRefused') < body(worker, /fun runOnce\(/).indexOf('AppUpdater.download('));
check('install abandons the session of an earlier try before creating one', install.indexOf('UpdateStore.installing(context)?.sessionId?.let { abandon(installer, it) }') > -1 && install.indexOf('abandon(installer, it)') < install.indexOf('createSession'));
check('the audit lambda no longer shadows `to`', /toState: String/.test(mod) && !/from: String, to: String/.test(mod));
check('installStatus asks PackageInstaller for the committed session; the session id is saved with the install', /getSessionInfo\(now\.sessionId\) != null/.test(upd) && /file\.absolutePath, id\)/.test(install) && /AsyncFunction\("installStatus"\)/.test(mod));
check('audit: last 40 kept in memory and in SharedPreferences, fields cleaned, printed under "Updates" in the debug log', /const val MAX = 40/.test(audit) && /putString\(KEY, arr\.toString\(\)\)/.test(audit) && /private var cache/.test(audit) && /it in "_\.:\+>-"/.test(audit) && /== Updates ==/.test(dlog) && /UpdateAudit\.dump\(c\)/.test(dlog) && /AsyncFunction\("recordUpdateEvent"\)/.test(mod));
check('audit: the worker, the install receiver, the notification install and the recheck write to it', /UpdateAudit\.record\(\s*c, "worker", "check"/.test(worker) && /"worker", "download"/.test(worker) && /"installResult"/.test(rcv) && /"notification", "install"/.test(rcv) && /"recheck"/.test(upd));

check('when the confirm screen cannot open in front, it waits in a notification and the app still hears needs_user', /catch \(e: Exception\) \{[^}]*?UpdateNotices\.showConfirm\(app, AppUpdater\.installingVersion\(app\), confirm\)\s*emit\(app, sessionOf\(intent\), mapOf\("ok" to true, "status" to "needs_user"\)\)/.test(rcv));
check('dropping a pulled offer clears the available and ready notices even with no session or install record', /droppedOffer = true[\s\S]*?if \(droppedOffer\) \{\s*UpdateNotices\.clear\(c, "available"\)\s*UpdateNotices\.clear\(c, "ready"\)/.test(pick));
check('ReleaseFeed has no unused forget()', !/fun forget\(/.test(feed));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
