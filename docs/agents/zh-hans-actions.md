# 中文版 GitHub Actions 启用说明

- 保持 `main` 为上游镜像，将 fork 的默认分支设为 `zh-hans`。GitHub 只从默认分支运行定时工作流，并要求手动触发的工作流已存在于默认分支。
- `sync/*` → `zh-hans` 的 PR 自动运行严格汉化检查并构建 arm64 `com.maglev.pr`；在 `sync/*` 上也可手动运行 CI，保留 `apk=true`。测试包使用公开测试签名，从 CI 的 APK 产物下载；不使用正式发布密钥。
- 在仓库的 Actions 设置中允许 GitHub Actions 创建 PR。监控只使用内置 `GITHUB_TOKEN`，从上游正式 tag 创建新分支和 Draft PR。纯上游的 Draft 分支尚未有汉化资产，严格门禁不应通过；移植工程补丁、更新基线并完成本地汉化后再运行 CI。内置令牌创建的 PR 可能需要维护者批准运行；如果 GitHub 拒绝创建含新工作流的 ref，则由维护者创建同步分支，不能改用额外令牌绕过限制。
- 同步上游 `main` 前，先在 fork 暂停 CI，并禁用 Pages、Pull a release。`main` 上运行的是镜像里的工作流，不能依赖 `zh-hans` 上的条件保护它；镜像推送完成后恢复 CI，把日常验证留给 `zh-hans` 与 `sync/*`。
- 正式发布仅从已进入 `zh-hans` 历史的 tag 触发。为 `release-signing` 环境设置 Secrets `MAGLEV_KEYSTORE_B64`、`MAGLEV_KEYSTORE_PASSWORD`、`MAGLEV_KEY_ALIAS`、`MAGLEV_KEY_PASSWORD`，将公开签名证书的 64 位十六进制 SHA-256 注册为环境变量 `MAGLEV_RELEASE_CERT_SHA256`（GitHub Actions Variable）。限制环境只允许授权的正式 tag，并保护 tag 创建权限。正式 APK 使用 fork 自己的固定签名，否则已安装中文版不能覆盖升级。
- 未启用应用内 APK 更新时，留空 `MAGLEV_UPDATE_KEY`，发布仍会验证四个 APK 的包名、ABI、签名、16 KB 对齐和 SHA-256，并且不上传更新清单。如将来启用，先完成更新源和公钥迁移、配置 APK 签名证书 pin，满足旧版可达性检查，再设置该 Secret。设置密钥本身不会打开应用内更新。
- 首次推送和验证只推分支，不使用 `--tags`。本地 `v1.7` 是上游 tag，不能作为汉化产物的 tag 推送；正式发版前单独确认 fork tag 指向汉化提交且版本号与 `app.json` 一致。
