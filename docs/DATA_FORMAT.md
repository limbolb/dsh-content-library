# 内容库目录格式

插件只读取一个本地文件夹，它由 `index.json` 和 `entries/` 目录组成。路径在页面右上角的「设置」里选择，留空表示尚未配置。

```text
my-library/
├── index.json              # 必需：条目清单与列表页要显示的字段
└── entries/
    ├── entry-one/
    │   ├── meta.json       # 可选：要点、可执行动作、图片清单等
    │   ├── content.md      # 可选：正文 Markdown，也是关键词搜索的语料
    │   └── images/
    │       └── cover.png
    └── entry-two/
        └── content.md
```

## index.json

```json
{
  "version": 1,
  "updatedAt": "2026-03-06T00:00:00.000Z",
  "entries": [
    {
      "id": "entry-one",
      "title": "条目标题",
      "category": "分类",
      "tags": ["标签一", "标签二"],
      "summary": "一句话摘要",
      "source": {
        "type": "rss",
        "account": "来源账号或站点",
        "author": "作者",
        "publishedAt": "2026-01-02T00:00:00.000Z",
        "url": "https://example.com/article"
      },
      "ingestedAt": "2026-02-01T00:00:00.000Z",
      "updatedAt": "2026-02-01T00:00:00.000Z",
      "wordCount": 1200,
      "imageCount": 3,
      "archiveQuality": "full"
    }
  ]
}
```

- `entries[].id` 必填，必须是一个普通文件夹名：不能为空，不能包含 `/`、`\`、`..` 或 NUL 字符。
- `title`、`category`、`tags`、`summary`、`source`、`ingestedAt`、`updatedAt`、`wordCount`、`imageCount` 等字段都可省略，省略时界面只显示能拿到的信息。
- `ingestedAt` / `publishedAt` 是 ISO 8601 时间串；日期筛选按本机本地日期比较，优先用 `publishedAt`，没有时用 `ingestedAt`。
- 单个条目只需在 `index.json` 里出现，不需要 `meta.json` 或 `content.md`。

## entries/&lt;id&gt;/meta.json（可选）

```json
{
  "keyPoints": ["要点一", "要点二"],
  "actions": ["可执行动作一"],
  "images": [
    { "file": "images/cover.png", "ok": true }
  ],
  "wordCount": 1200
}
```

- `keyPoints` 与 `actions` 是字符串数组，显示在详情页。
- `images` 是 `{ "file": "相对条目文件夹的路径", "ok": true }` 数组；`ok: false` 的图片会被跳过。
- 没有 `images` 字段时，插件会从 `content.md` 里的 Markdown 图片语法 `![alt](images/xxx.png)` 找出本地图片。

## entries/&lt;id&gt;/content.md（可选）

- 支持 Markdown 文本。若存在单独一行 `## 原文`，该标题之后的内容会作为「原文」显示；没有这个标题时整篇内容都作为原文显示。
- 图片引用（`![](images/...)`）和 Markdown 标题标记在「原文」展示时会去掉。
- 标题、摘要、标签和整篇 `content.md` 都会被纳入关键词搜索。

## 图片

- 支持的扩展名：`.png` `.jpg` `.jpeg` `.gif` `.webp` `.avif` `.bmp` `.svg`。
- 图片路径必须位于对应条目的文件夹内，不能是绝对路径或包含 `..`。
- 单张图片最大 20 MiB；`index.json` 最大 16 MiB；`content.md` 超过 8 MiB 时只读取前 8 MiB。

## 导出

设置里的「导出目录」用于单篇导出；留空时默认是内容库目录同级的 `exports/` 文件夹，导出目录不能与内容库目录重叠（比较的是解析符号链接后的真实路径）。导出会创建 `<导出目录>/<条目 id>/`，把整个条目文件夹复制进去，并额外生成 `article.html` 与标记文件 `.content-library-export.json`。如果同名文件夹已存在：带匹配标记（上一次由本插件导出）的会被替换；否则不会删除它，而是改用 `<id>-2`、`<id>-3` 等空闲名称。导出时 `article.html` 的文案跟随界面语言（中文或英文）。

## 本地验证

```sh
npm test
```

`test/library.test.js` 用临时目录构造了一个迷你内容库，验证搜索、筛选、详情、图片、导出与路径校验。
