# dsh-content-library · 内容库

在 DeepSeek Harness（DSH）左侧栏常驻一个「内容库」入口，读取你选定的本地内容库文件夹，用来检索、阅读、引用和导出自己的 Markdown 内容库。适合归档公众号文章、网页剪藏、笔记或任何整理成同一格式的资料。

[English README](README.en.md)

## 功能

- **检索**：按关键词搜索标题、摘要、标签与 `content.md` 全文；按分类、标签、日期范围筛选。
- **阅读**：详情页展示摘要、核心要点、可执行动作、原文与本地图片；图片可点击放大。
- **引用**：勾选多篇后可以「汇总选中」「引用到新对话」（把选中的条目作为提示词带进新对话），或复制引用文本。
- **导出**：把单篇条目连同图片复制到导出文件夹，并生成一份独立的 `article.html`（文案跟随界面语言）。导出不会删除不是本插件创建的已有文件夹；遇到重名目录会改用 `-2`、`-3` 等后缀。
- **设置**：页面右上角「设置」里填内容库目录与导出目录（导出目录可留空），保存后立即生效。
- **刷新**：内容库新增条目后点右上角「刷新」，无需重启 DSH。

## 安装

从插件市场安装：在 DSH 的插件页面搜索 `dsh-content-library`（或通过插件市场卡片安装）。发布前也可以在插件管理页用「添加插件 / Plugin Manager」安装本地目录或已构建的包。

首次使用：

1. 打开左侧栏的「内容库」。
2. 点页面右上角「设置」，填入内容库目录（该文件夹需包含 `index.json` 与 `entries/`）。
3. 导出目录留空即可，默认导出到内容库目录同级的 `exports/`；也可以填一个独立的文件夹（不能与内容库目录重叠）。
4. 保存后就会加载条目。

内容库目录的格式见 [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md)，仓库里的 `test/library.test.js` 也演示了一个最小内容库。

## 权限与隐私

- 插件自身不发起网络请求；但「引用到新对话」「汇总选中」会把所选条目的内容放进新对话的提示词，你发送后这些内容会随 DSH 的模型请求发送给你配置的模型服务商。
- 读取：只读取你选择的内容库目录；条目 id、图片路径都经过校验，图片必须位于对应条目文件夹内。
- 写入：只在你点击「导出」时写入导出目录（不会删除非本插件创建的已有文件夹），以及在你保存设置时由 DSH 把两个目录写进当前 profile 的插件配置。
- RPC 接口只允许本机所有者（owner）访问，其他已认证但非所有者的对端会被拒绝。
- 卸载插件后侧栏入口和页面一起移除；配置与导出文件保留。

## 兼容性

- DSH：`^0.3.0-rc.2`（见 `package.json` 的 `engines.dsh`）。
- Node.js：>= 20（插件本身无第三方依赖）。

## 开发与测试

```sh
npm test          # node:test：搜索/筛选/详情/图片/导出/路径校验
npm run check     # 三个 JS 文件的语法检查
npm pack --dry-run
```

插件结构：

- `index.js`：Host 端，注册 `/content-library` 的已认证 Connection RPC，并处理设置的保存。
- `src/library.js`：与 DSH 无关的纯 Node 核心逻辑，可单独测试。
- `client.js`：浏览器端模块，注册侧栏入口和主区域页面（React 由 DSH 提供）。
- `locale/*.json`：插件管理页的双语标题、描述与详情文档。
- `docs/`：数据格式、详情图、发布步骤。

## 发布与上架

见 [docs/PUBLISHING.md](docs/PUBLISHING.md)。仓库地址：<https://github.com/limbolb/dsh-content-library>；`package.json` 的 `repository` 已指向该仓库。npm 包：<https://www.npmjs.com/package/dsh-content-library>（已发布）。

## License

MIT
