# Debrid

_Messages shown when using a debrid service with torrents._

Messages shown when a debrid service stops or refuses a torrent. Every stopped job can fall back to downloading directly. The messages use TorBox as the example service; yours shows its own name.

Related: [Debrid services](/maglev/docs/guides/debrid)

## Messages

### TorBox 已退出你的登录

重新登录才能继续。

Code: DEBRID_SIGN_IN

### TorBox 需要确认此次登录

打开 TorBox 发给你的邮件，再试。

Code: DEBRID_CONFIRM

### TorBox 已关闭此账号

断开它，或改为直接下载。

Code: DEBRID_ACCOUNT_CLOSED

### TorBox 方案不支持此操作

改为直接下载。

Code: DEBRID_PLAN

### 无法在应用中使用你的 TorBox 方案

直接下载，或切换到 TorBox 的付费方案。

Code: DEBRID_PLAN_NO_APPS

### 超出你的 TorBox 方案

此种子超过 TorBox 方案的大小限制，请改为直接下载。

Code: DEBRID_TOO_LARGE

### 你的 TorBox 账号已满

它的活动下载全在占用。等其中一个完成再试。

Code: DEBRID_LIMIT

### 已用完今天的 TorBox 下载额度

稍后再试，或直接下载。

Code: DEBRID_QUOTA

### TorBox 暂无响应

Maglev 会自动重试。

Code: DEBRID_UNAVAILABLE

### TorBox 无法获取此种子

可能已无人分享。

Code: DEBRID_FAILED

### TorBox 拒绝此种子

改为直接下载。

Code: DEBRID_REFUSED

### TorBox 不允许使用此网络

请关闭 VPN 或尝试其他网络。

Code: DEBRID_NETWORK_REFUSED

### 此种子已不在 TorBox 上

它在那边被移除了。

Code: DEBRID_GONE

### 这是用另一个 TorBox 账号发送的

用你当前账号重新发送。

Code: DEBRID_OTHER_ACCOUNT

### TorBox 项有问题

出了点问题。重试，或直接下载。

Code: DEBRID_UNKNOWN
