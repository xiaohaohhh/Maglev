# Video sites

_Messages Maglev shows when reading or downloading from a video site, and what to do._

Find the message Maglev showed while checking or downloading a video link.

Related: [Videos and audio](/maglev/docs/guides/video-and-audio) · [Sign in for account-only videos](/maglev/docs/guides/sign-in)

## Messages

### 这里没有 Maglev 可读取的视频。请在 Maglev 浏览器中打开页面查找视频。

Maglev's video reader did not recognize a supported video on this link.

**What to do:** Open the link in Maglev's **Browser** tab, play the video, and check **Find videos**.

Code: SITE_NOT_SUPPORTED

### 此网站仅向已登录的用户显示此视频。

The site hides this video behind an account check.

**What to do:** Sign in under **Settings → Video sites → Sites that use your account**, then try again. Private tabs do not send account cookies.

Code: SITE_NEEDS_LOGIN

### 无法读取此视频，请重试。

Maglev could not finish reading the video details from this site.

**What to do:** Tap **Try again**. If it still fails, run **Settings → Video sites → Update now**.

Code: SITE_FAILED

### 此帖子中没有视频。请在 Maglev 浏览器中打开查看。

This link points to a post without a downloadable video (for example text or images only).

**What to do:** Open the page in Maglev's **Browser** tab to see what is on the page.

Code: SITE_NO_VIDEO

### 此网站提供的视频格式暂不支持保存。请在 Maglev 浏览器中打开，查找其他可下载版本。

The site only offered video formats Maglev cannot save right now.

**What to do:** Update video support under **Settings → Video sites**, or open the page in Maglev's **Browser** tab.

Code: SITE_NO_FORMAT

### 此版本不支持视频网站功能。

Video site support is missing or disabled in this build of Maglev.

**What to do:** Install an official release APK from [Install Maglev](/maglev/docs/start/install).

Code: VIDEO_SITES_UNAVAILABLE

### 视频网站已拒绝应用自带的旧版解析器。Maglev 会在连接 Wi-Fi 后自动更新，你也可以点按“立即更新”。

The bundled video reader is older than what the site currently requires.

**What to do:** Connect to Wi-Fi and let Maglev update automatically, or tap **Update now** in **Settings → Video sites**.

Code: VIDEO_SITES_OUTDATED

### 此网站将视频拆成小片段传输。请在 Maglev 浏览器中打开并播放，再到“查找视频”中点按视频。

This site delivers the video in small stream pieces instead of one direct file.

**What to do:** Open the page in Maglev's **Browser** tab, press play, then tap the video inside **Find videos**.

Code: SITE_STREAM_ONLY

### 此视频受到网站保护，Maglev 无法保存。

The video uses DRM protection so it cannot be saved.

**What to do:** Maglev does not bypass DRM protection.

Code: SITE_PROTECTED

### 视频可能是私有内容、已删除，或在你所在地区被屏蔽。

The video may be private, deleted, or blocked in your region.

**What to do:** Open the link in a browser to verify it is still public and available.

Code: SITE_UNAVAILABLE

### 请在视频发布后重试。

This video or premiere has not started yet.

**What to do:** Wait until it is published, then try again.

Code: SITE_UPCOMING

### 直播结束后，Maglev 就能保存。

This is an active live stream.

**What to do:** Wait until the stream ends and try again.

Code: STREAM_LIVE

### 播放列表为空，或其中的视频均已设为私密或被移除。

The playlist has no public videos Maglev can read.

**What to do:** Check in a browser that the playlist is public and contains videos.

Code: PLAYLIST_EMPTY

### 网站未及时响应，请重试。

The website took too long to respond.

**What to do:** Check your internet connection and tap **Try again**.

Code: READ_TIMEOUT

### Maglev 不会读取本地网络地址上的视频。

Maglev does not fetch video pages from addresses on your home network.

**What to do:** Use a public internet link, or open local addresses directly if needed.

Code: LAN_ADDRESS

### 暂时无法下载 Snapchat 内容。Maglev 会自动更新视频解析器，请稍后重试。

Snapchat changed its site and the reader cannot read it right now.

**What to do:** Wait for Maglev's automatic video-support update, then try again later.

Code: SITE_SNAPCHAT_DOWN

### 无法保存 Snapchat 故事和个人主页。

Snapchat stories and profiles are not supported.

**What to do:** Try a direct Spotlight video link instead.

Code: SITE_SNAPCHAT_STORY

### 你的账号无法观看此视频。视频可能仅限会员观看或已设为私密。

Your signed-in account does not have permission to view this video.

**What to do:** Confirm in a browser that your account can watch it.

Code: SITE_SIGN_IN_REFUSED

### 即使使用你的账号，YouTube 仍拒绝播放此视频。重新登录也无济于事，请稍后重试。

The site blocked the request even with your account signed in.

**What to do:** Try another network or turn off your VPN, then retry.

Code: SITE_BLOCKED_WITH_SIGN_IN

### YouTube 正在限制你的账号或连接，最长可能持续一小时。请稍后重试。

The site temporarily slowed down requests from your account or network.

**What to do:** Wait a while before trying again, or turn off your VPN.

Code: SITE_RATE_LIMITED

### 请关闭无痕浏览后再使用账号。在此手机上，关闭无痕浏览也会退出 Maglev 浏览器中的所有网站账号。

Private browsing tabs never send or save account cookies.

**What to do:** Use a normal tab or **Settings → Video sites → Sites that use your account**.

Code: SIGN_IN_PRIVATE

### 此手机上的 Maglev 浏览器无法共享登录状态。

Maglev could not complete sign-in for this site in its built-in browser.

**What to do:** Import a cookies file in **Settings → Video sites → Sites that use your account** only if you trust the source.

Code: SIGN_IN_BROWSER_UNSUPPORTED

### 此网站仅向已登录的用户显示此视频。

No saved sign-in session was found for this site.

**What to do:** Sign in under **Settings → Video sites → Sites that use your account**.

Code: SIGN_IN_MISSING

### Maglev 无法再打开已导入的 Cookie 文件。

The selected cookies file could not be read.

**What to do:** Pick a valid cookies `.txt` file and try again.

Code: SIGN_IN_FILE_UNREADABLE

### Maglev 暂时无法使用你的账号，请重试。

Account sign-in support is not available right now.

**What to do:** Restart Maglev or check for an app update.

Code: SIGN_IN_UNAVAILABLE

### 请连接互联网后重试。

Maglev could not reach the site over your current connection.

**What to do:** Check your Wi-Fi, mobile data, or VPN and tap **Try again**.

Code: NETWORK

### YouTube 所需的 Maglev 组件无法在这部手机上运行。重新安装 Maglev 可能解决此问题。

The helper needed to read this site's page stopped unexpectedly.

**What to do:** Try again, and update video support under **Settings → Video sites**.

Code: SITE_JS_ENGINE_FAILED

### 此网站暂时不允许 Maglev 读取此页面。请在 Maglev 浏览器中打开。

Code: SITE_BLOCKS_READER
