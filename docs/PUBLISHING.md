# 发布与上架

本文件按 2026-12-18 查到的 [awesome-dsh-plugin 贡献指南](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) 整理。投稿规则以官方指南为准。

## 1. 仓库与代码

公开仓库已创建：<https://github.com/limbolb/dsh-content-library>（owner 是 `limbolb`，注意拼写）。

`package.json` 里已填好：

```json
"author": "limbolb",
"repository": { "type": "git", "url": "git+https://github.com/limbolb/dsh-content-library.git" },
"homepage": "https://github.com/limbolb/dsh-content-library#readme",
"bugs": { "url": "https://github.com/limbolb/dsh-content-library/issues" }
```

待办：

1. 把修正后的文件（`package.json`、`README.md`、`README.en.md`、`docs/PUBLISHING.md`）更新到 GitHub 仓库：在 `F:\个性化尝试\dsh-content-library` 执行 `git push origin main`，或在网页上重新上传这几个文件。仓库根必须保留 `package.json`、`cordis.patch.yml`、`index.js`、`client.js`、`src/`、`locale/`、`docs/`、`test/`。
2. 打开仓库 **Settings → Topics**，添加 `dsh-plugin`。

仓库创建需满 1 天才能通过投稿 CI（自动检查；满了再投即可，重新提交无影响）。

## 2. 发布 npm 包

本包没有第三方依赖、没有安装期构建脚本，适合直接发 npm。

- `0.1.0` 已发布，但该版本的 `repository` 指向旧拼写的 `limbob`；当前 `package.json` 已升到 `0.1.1` 并指向 `limbolb`，需要重新发布一版。
- npm 账号开启了两步验证：发布时使用带 **Bypass 2FA** 的 Granular Token（Read and write (publish and stage) / All packages），或加 `--otp=验证码`。

```sh
npm publish
```

发布后先确认产物真的可用，再提交市场条目：

```sh
npm view dsh-content-library dist-tags.latest dist.tarball
```

- `dist-tags.latest` 应是 `0.1.1`，`dist.tarball` 应能下载。
- 新包首次发布有时会先出现 `0.0.0-stage` 占位，或 tarball 短暂 404；确认正常后再投稿。
- 安装时若刚发布不满 24 小时，pnpm 可能解析到旧版本；指定版本号安装：`dsh plugin add dsh-content-library@0.1.1`。
- 可用干净 profile 验证安装：`dsh plugin --profile <test-profile> add dsh-content-library@0.1.1`。
- 已发布的 npm 包，其 `repository` 字段必须指回上面这个 GitHub 仓库，市场才会把 npm 包与插件关联起来（本项目已配置）。

## 3. 可选：市场展示素材

- **截图**（推荐）：在仓库根放 `screenshots.json`，列出 1–8 张仓库内图片，路径相对该文件，例如：
  ```json
  ["docs/screenshot-1.png"]
  ```
- **市场卡片图标**（可选）：投稿 YAML 的 `icon:` 需是 GitHub 托管的位图（png/jpg/jpeg/webp），不接受 SVG。仓库里的 `icon.svg` 是插件管理页用的图标；如需市场卡片图标，可另做一张方形 PNG 传到仓库并在投稿条目里引用。
- 插件详情页的配图是 `docs/preview.svg`，由 `locale/*.json` 的 `meta.detail` 引用，无需额外配置。

## 4. 提交到 awesome-dsh-plugin

Fork `awesome-dsh-plugin/awesome-dsh-plugin`，在 `data/plugins/` 新增文件 `limbolb__dsh-content-library.yml`：

```yaml
url: https://github.com/limbolb/dsh-content-library
name: limbolb/dsh-content-library
category: ui
description:
  en: Local-first content library reader in the sidebar; search, filter, cite, and export Markdown entries from a folder you choose.
  zh: 侧栏本地内容库阅读器；支持搜索、筛选、引用并导出你选择的文件夹中的 Markdown 条目。
```

- 不要手工编辑 README，它们由脚本生成。
- 描述只用一行、以句号结尾；含 `: `（冒号加空格）时必须加引号（上面的英文没有冒号空格，可直接用）。描述必须与代码能力一致，不要写「N 个工具」之类的夸大表述。
- 一个 PR 只加这一条，然后按指南提 PR。CI 会检查仓库的 `dsh.bundle` 声明（本包已有）、仓库年龄、topic 与条目格式。
- 可选分类：`ui`、`usage`、`tools` 等，见贡献指南的分类列表。

## 5. 安装方式备忘

- 从 npm 安装后，可以用插件管理页的「添加插件」直接输入包名；也可以在 CLI 用 `dsh plugin add dsh-content-library`。
- 安装后打开左侧栏「内容库」→ 右上角「设置」→ 填入内容库目录（含 `index.json` 与 `entries/`）→ 保存。
