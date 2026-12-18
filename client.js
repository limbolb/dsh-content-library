window.__ModuleLoader__.load({
  id: 'dsh-content-library',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    const NS = 'contentLibrary';
    const PANEL_ID = 'content-library';
    const API_ROOT = '/content-library';

    const ZH = {
      panelLabel: '内容库',
      heading: '内容库',
      subtitle: '本机内容库 · 只读浏览',
      refresh: '刷新',
      searchPlaceholder: '搜索标题、摘要、标签或正文',
      categoryLabel: '分类',
      tagLabel: '标签',
      dateFrom: '起始日期',
      dateTo: '结束日期',
      allCategories: '全部分类',
      allTags: '全部标签',
      clear: '清除筛选',
      count: '共 {count} 条',
      countFiltered: '匹配 {matched} 条 / 共 {total} 条',
      updating: '正在更新…',
      loading: '正在读取内容库…',
      loadError: '内容库读取失败',
      authError: '无法访问内容库：请确认在已登录的本机 DSH 页面中打开。',
      retry: '重试',
      noResults: '没有匹配的内容',
      noResultsHint: '试试换一个关键词，或清除部分筛选条件。',
      emptyLibrary: '内容库还是空的',
      emptyLibraryHint: '在内容库目录中添加条目后，点击右上角「刷新」。',
      selectPrompt: '选择左侧一条内容',
      selectHint: '在这里查看摘要、要点、原文和图片。',
      summary: '摘要',
      keyPoints: '要点',
      actions: '可执行动作',
      imagesCount: '图片（{count}）',
      original: '原文',
      noOriginal: '这条内容没有可显示的原文。',
      sourceValue: '来源：{value}',
      publishedValue: '发布：{value}',
      collectedValue: '收藏：{value}',
      words: '{count} 字',
      dateUnknown: '日期未知',
      selectedCount: '已选 {count} 篇',
      clearSelection: '清空选择',
      summarizeSelected: '汇总选中',
      citeSelected: '引用到新对话',
      copyCitations: '复制引用',
      selectEntry: '选择《{title}》',
      export: '导出',
      exporting: '导出中…',
      exportedTo: '已导出到：{path}',
      exportFailed: '导出失败：{message}',
      copySuccess: '已复制 {count} 篇文章的引用，可粘贴到任意对话。',
      copyFailed: '复制失败，请检查剪贴板权限后重试。',
      actionFailed: '操作失败：{message}',
      newChatUnavailable: '当前 DSH 不支持打开新对话。',
      summarizePrompt: '请帮我汇总下面 {count} 篇文章，输出：\n1. 3—5 句话的总览（共同主题）；\n2. 每篇 1—2 句核心观点；\n3. 它们的共同点与差异；\n4. 3 条可执行的启示。\n只依据下面引用的内容，不要编造。\n\n{citations}',
      citePrompt: '以下是我从「内容库」选出的 {count} 篇文章，作为本次对话的参考资料：\n\n{citations}\n\n我的问题：',
      copyHeader: '以下是我从「内容库」选出的 {count} 篇文章，供参考：\n\n{citations}',
      zoomImage: '点击查看大图',
      imagePreview: '图片预览',
      closeImage: '关闭大图',
      settings: '设置',
      settingsTitle: '内容库设置',
      settingsHint: '选择你的本地内容库文件夹。该文件夹需包含 index.json 与 entries/ 目录（数据格式见插件文档）。',
      libraryDirLabel: '内容库目录',
      libraryDirPlaceholder: '例如 D:/notes/library',
      libraryDirRequired: '请填写内容库目录。',
      exportDirLabel: '导出目录（可选）',
      exportDirPlaceholder: '留空：导出到内容库同级的 exports 文件夹',
      exportDirEffective: '当前导出位置：{path}',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      settingsSaved: '已保存内容库设置。',
      settingsSaveFailed: '保存失败：{message}',
      notConfiguredTitle: '还没有设置内容库目录',
      notConfiguredText: '点击「设置目录」，填入包含 index.json 与 entries/ 的本地文件夹。',
      openSettings: '设置目录',
      loadingSettings: '正在读取设置…',
      settingsLoadError: '读取设置失败',
      problemTitle: '内容库目录不可用',
      problemHint: '内容库目录有问题：{problem}',
      imageLoadFailed: '图片加载失败',
      invalidImageData: '图片数据无效',
      exportLang: 'zh',
      citeHeading: '【文章 {index}】{title}',
      citeWechatAccount: '公众号「{value}」',
      citeAuthor: '作者：{value}',
      citePublished: '发布：{value}',
      citeCategory: '分类：{value}',
      citeTags: '标签：{value}',
      citeImages: '图片：{count} 张',
      citeUrl: '原文链接：{value}',
      citeImageDir: '图片目录：{value}',
      citeSummary: '摘要：{value}',
      citeKeyPoints: '核心要点：',
      citeActions: '可执行动作：',
      citeOriginal: '原文：',
      citeNoOriginal: '（无原文）',
      'err_not-configured': '内容库目录尚未设置。',
      'err_invalid-index': 'index.json 格式不正确（需要包含 entries 列表）。',
      'err_missing-index': '找不到 index.json：{path}',
      'err_missing-dir': '目录不存在：{path}',
      'err_not-a-directory': '不是文件夹：{path}',
      'err_entry-not-found': '未找到这条内容，可能已从内容库移除。',
      'err_image-not-found': '未找到这张图片，或它不在该条目的图片列表中。',
      'err_unsupported-image': '不支持的图片格式。',
      'err_invalid-date': '日期格式应为 YYYY-MM-DD。',
      'err_invalid-request': '请求参数无效。',
      'err_file-too-large': '文件过大，无法读取：{path}',
      'err_export-inside-library': '导出目录不能与内容库目录重叠。',
      'err_settings-unavailable': '当前环境无法保存插件设置。',
      'err_internal': '读取内容库时出错。',
      'err_forbidden': '只有本机所有者可以使用内容库。',
      'err_export-conflict': '导出目录里找不到可用的文件夹名。',
    };

    const EN = {
      panelLabel: 'Content library',
      heading: 'Content library',
      subtitle: 'Local library · read-only browser',
      refresh: 'Refresh',
      searchPlaceholder: 'Search title, summary, tags, or original text',
      categoryLabel: 'Category',
      tagLabel: 'Tag',
      dateFrom: 'From',
      dateTo: 'To',
      allCategories: 'All categories',
      allTags: 'All tags',
      clear: 'Clear filters',
      count: '{count} entries',
      countFiltered: '{matched} of {total} entries',
      updating: 'Updating…',
      loading: 'Reading the library…',
      loadError: 'Could not read the library',
      authError: 'Could not access the library. Open this page in the signed-in local DSH Web GUI.',
      retry: 'Retry',
      noResults: 'No matching entries',
      noResultsHint: 'Try another keyword, or clear some filters.',
      emptyLibrary: 'The library is empty',
      emptyLibraryHint: 'Add entries to the library folder, then click Refresh.',
      selectPrompt: 'Select an entry on the left',
      selectHint: 'Its summary, key points, original text, and images appear here.',
      summary: 'Summary',
      keyPoints: 'Key points',
      actions: 'Suggested actions',
      imagesCount: 'Images ({count})',
      original: 'Original text',
      noOriginal: 'This entry has no original text to show.',
      sourceValue: 'Source: {value}',
      publishedValue: 'Published: {value}',
      collectedValue: 'Saved: {value}',
      words: '{count} characters',
      dateUnknown: 'Date unknown',
      selectedCount: '{count} selected',
      clearSelection: 'Clear selection',
      summarizeSelected: 'Summarize selected',
      citeSelected: 'Cite in new chat',
      copyCitations: 'Copy citations',
      selectEntry: 'Select “{title}”',
      export: 'Export',
      exporting: 'Exporting…',
      exportedTo: 'Exported to: {path}',
      exportFailed: 'Export failed: {message}',
      copySuccess: 'Copied citations for {count} article(s); paste into any conversation.',
      copyFailed: 'Copy failed. Check clipboard permission and try again.',
      actionFailed: 'Action failed: {message}',
      newChatUnavailable: 'This DSH build cannot open a new conversation.',
      summarizePrompt: 'Please summarize the following {count} article(s):\n1. A 3–5 sentence overview of the shared theme;\n2. The core point of each article in 1–2 sentences;\n3. Their similarities and differences;\n4. Three actionable takeaways.\nUse only the cited material and do not invent facts.\n\n{citations}',
      citePrompt: 'Here are {count} article(s) from my content library for this conversation:\n\n{citations}\n\nMy question: ',
      copyHeader: 'Here are {count} article(s) from my content library for reference:\n\n{citations}',
      zoomImage: 'Click to enlarge',
      imagePreview: 'Image preview',
      closeImage: 'Close image',
      settings: 'Settings',
      settingsTitle: 'Content library settings',
      settingsHint: 'Choose the local library folder. It must contain index.json and an entries/ directory (see the plugin docs for the data format).',
      libraryDirLabel: 'Library folder',
      libraryDirPlaceholder: 'e.g. D:/notes/library',
      libraryDirRequired: 'Enter a library folder.',
      exportDirLabel: 'Export folder (optional)',
      exportDirPlaceholder: 'Leave empty to export to the sibling “exports” folder',
      exportDirEffective: 'Current export location: {path}',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      settingsSaved: 'Content library settings saved.',
      settingsSaveFailed: 'Could not save: {message}',
      notConfiguredTitle: 'No library folder selected',
      notConfiguredText: 'Click “Settings” and enter a local folder that contains index.json and entries/.',
      openSettings: 'Settings',
      loadingSettings: 'Reading settings…',
      settingsLoadError: 'Could not read settings',
      problemTitle: 'The library folder is unavailable',
      problemHint: 'The library folder has a problem: {problem}',
      imageLoadFailed: 'Image failed to load',
      invalidImageData: 'Invalid image data',
      exportLang: 'en',
      citeHeading: '[Article {index}] {title}',
      citeWechatAccount: 'WeChat account “{value}”',
      citeAuthor: 'Author: {value}',
      citePublished: 'Published: {value}',
      citeCategory: 'Category: {value}',
      citeTags: 'Tags: {value}',
      citeImages: 'Images: {count}',
      citeUrl: 'Source: {value}',
      citeImageDir: 'Image folder: {value}',
      citeSummary: 'Summary: {value}',
      citeKeyPoints: 'Key points:',
      citeActions: 'Suggested actions:',
      citeOriginal: 'Original text:',
      citeNoOriginal: '(no original text)',
      'err_not-configured': 'No library folder is configured yet.',
      'err_invalid-index': 'The library index is invalid: it needs an "entries" array.',
      'err_missing-index': 'index.json was not found: {path}',
      'err_missing-dir': 'The folder does not exist: {path}',
      'err_not-a-directory': 'Not a folder: {path}',
      'err_entry-not-found': 'This entry was not found in the library.',
      'err_image-not-found': 'The image was not found or is not part of this entry.',
      'err_unsupported-image': 'Unsupported image format.',
      'err_invalid-date': 'Dates must use YYYY-MM-DD.',
      'err_invalid-request': 'Invalid request.',
      'err_file-too-large': 'The file is too large to read: {path}',
      'err_export-inside-library': 'The export folder must not overlap the library folder.',
      'err_settings-unavailable': 'This profile cannot save plugin settings.',
      'err_internal': 'Content library error.',
      'err_forbidden': 'The content library is available only to the local owner.',
      'err_export-conflict': 'No free export folder name is available.',
    };

    const CSS = `
.clib-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 1.55;
}
.clib-page * { box-sizing: border-box; }
.clib-header {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px clamp(20px, 3vw, 36px) 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.clib-title {
  margin: 0;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.clib-subtitle {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: var(--dsw-alias-label-secondary);
}
.clib-toolbar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px clamp(20px, 3vw, 36px);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.clib-search {
  position: relative;
  flex: 1 1 260px;
  min-width: 180px;
}
.clib-search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  color: var(--dsw-alias-label-secondary);
  pointer-events: none;
}
.clib-search .clib-input { width: 100%; padding-left: 34px; }
.clib-input, .clib-select {
  height: 36px;
  min-width: 0;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.clib-input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 1;
}
.clib-select { max-width: 170px; }
.clib-date {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}
.clib-date .clib-input { width: 132px; }
.clib-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.12s ease, opacity 0.12s ease;
}
.clib-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.clib-btn:disabled { opacity: 0.55; cursor: default; }
.clib-btn-small { height: 30px; padding: 0 10px; font-size: 12px; }
.clib-btn-icon { display: inline-flex; width: 15px; height: 15px; }
.clib-main {
  flex: 1;
  min-height: 0;
  display: flex;
}
.clib-list-pane {
  flex: none;
  width: min(380px, 42%);
  min-width: 280px;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.clib-count {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 18px 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.clib-inline-loading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.clib-loading {
  flex: none;
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: clib-spin 0.8s linear infinite;
}
.clib-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.clib-card {
  appearance: none;
  display: block;
  flex: none;
  width: 100%;
  padding: 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}
.clib-card:hover { background: var(--dsw-alias-bg-layer-2); }
.clib-card[aria-current="true"] {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-brand-primary);
}
.clib-card-title {
  display: -webkit-box;
  margin: 0 0 6px;
  overflow: hidden;
  font-weight: 600;
  line-height: 1.45;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.clib-card-summary {
  display: -webkit-box;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.55;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.clib-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.clib-tag {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 1px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.clib-tag-category {
  border-color: var(--dsw-alias-brand-primary);
  background: transparent;
  color: var(--dsw-alias-brand-primary);
}
.clib-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.clib-card-meta > span {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.clib-detail-pane {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
}
.clib-detail {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  padding: 26px clamp(22px, 4vw, 44px) 60px;
}
.clib-detail-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.clib-detail-title {
  margin: 10px 0;
  overflow-wrap: anywhere;
  font-size: clamp(22px, 2.3vw, 30px);
  font-weight: 650;
  line-height: 1.35;
  letter-spacing: -0.01em;
}
.clib-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
}
.clib-section { margin-top: 26px; }
.clib-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.4;
}
.clib-section-title::before {
  content: '';
  flex: none;
  width: 3px;
  height: 14px;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
}
.clib-summary-box {
  margin: 0;
  padding: 14px 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  line-height: 1.75;
  overflow-wrap: anywhere;
}
.clib-points {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  line-height: 1.72;
  overflow-wrap: anywhere;
}
.clib-points li::marker { color: var(--dsw-alias-brand-primary); }
.clib-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 12px;
}
.clib-figure {
  margin: 0;
  min-width: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.clib-figure img {
  display: block;
  width: 100%;
  max-height: 340px;
  object-fit: contain;
}
.clib-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 140px;
  padding: 12px;
  box-sizing: border-box;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}
.clib-original {
  overflow-wrap: anywhere;
  line-height: 1.85;
}
.clib-original p {
  margin: 0 0 14px;
  white-space: pre-wrap;
}
.clib-muted {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
}
.clib-empty {
  flex: 1;
  min-height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 24px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.clib-detail-empty { height: 100%; }
.clib-empty-art { margin-bottom: 4px; opacity: 0.55; }
.clib-empty-title {
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  font-weight: 600;
}
.clib-empty-text {
  margin: 0;
  max-width: 440px;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.65;
  color: var(--dsw-alias-label-secondary);
}
.clib-banner {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 8px 12px 0;
  padding: 9px 10px 9px 12px;
  border: 1px solid var(--dsw-alias-state-error-primary);
  border-radius: 8px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.clib-banner > span { flex: 1; min-width: 0; }
.clib-banner-standalone { margin: 0 0 18px; }
.clib-card:focus-visible,
.clib-btn:focus-visible,
.clib-input:focus-visible,
.clib-select:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@keyframes clib-spin { to { transform: rotate(360deg); } }
@media (max-width: 900px) {
  .clib-header { padding: 16px clamp(16px, 3vw, 24px) 12px; }
  .clib-title { font-size: 20px; }
  .clib-toolbar { padding: 10px clamp(16px, 3vw, 24px); }
  .clib-main { flex-direction: column; }
  .clib-list-pane {
    width: 100%;
    min-width: 0;
    max-height: 44%;
    border-right: 0;
    border-bottom: 1px solid var(--dsw-alias-border-l1);
  }
  .clib-detail-pane { flex: 1; }
  .clib-detail { padding: 20px 20px 44px; }
  .clib-select { max-width: 42vw; }
}
@media (pointer: coarse) {
  .clib-input, .clib-select { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .clib-loading { animation: none; }
  .clib-card, .clib-btn { transition: none; }
}
.clib-card-row {
  display: flex;
  align-items: flex-start;
  gap: 4px;
}
.clib-card-row .clib-card {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
}
.clib-card-check {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 4px 0 4px;
  cursor: pointer;
}
.clib-card-check input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}
.clib-selection-bar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 9px clamp(20px, 3vw, 36px);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
}
.clib-selection-count {
  margin-right: auto;
  font-size: 13px;
  font-weight: 600;
}
.clib-notice {
  flex: none;
  margin: 8px clamp(20px, 3vw, 36px) 0;
  padding: 8px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}
.clib-notice-error {
  border-color: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-label-primary);
}
.clib-detail-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin: 0 0 12px;
}
.clib-image-btn {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: zoom-in;
}
.clib-image-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.clib-image-btn img {
  display: block;
  width: 100%;
  max-height: 340px;
  object-fit: contain;
}
.clib-lightbox {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px;
  background: rgba(0, 0, 0, 0.82);
}
.clib-lightbox-image {
  display: block;
  max-width: 94vw;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 6px;
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}
.clib-lightbox-close {
  position: absolute;
  top: 16px;
  right: 20px;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 26px;
  line-height: 1;
  cursor: pointer;
}
.clib-lightbox-close:hover { background: rgba(255, 255, 255, 0.26); }
.clib-header-actions {
  flex: none;
  display: flex;
  gap: 8px;
}
.clib-btn-primary {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.clib-btn-primary:hover:not(:disabled) {
  background: var(--dsw-alias-brand-primary);
  opacity: 0.88;
}
.clib-modal {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.45);
}
.clib-modal-card {
  width: min(560px, 100%);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  padding: 22px 24px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
.clib-modal-title {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 650;
  line-height: 1.35;
}
.clib-modal-text {
  margin: 0 0 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.6;
}
.clib-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 0 14px;
}
.clib-field-label {
  font-size: 13px;
  font-weight: 600;
}
.clib-field .clib-input {
  width: 100%;
}
.clib-field-hint {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.clib-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
}
`;

    function translateFallback(key, params) {
      let template = ZH[key] || key;
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (match, name) =>
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
    }

    async function callLibraryRpc(connection, endpoint, payload, signal) {
      if (!connection || !connection.rpc || typeof connection.rpc.call !== 'function') {
        throw new Error('Content library connection is unavailable');
      }
      let result;
      try {
        result = await connection.rpc.call(API_ROOT, endpoint, payload, signal);
      } catch (error) {
        // A plugin reload while saving settings can reject the in-flight call
        // even though the save went through; keep that distinct from RPC errors.
        const failure = new Error(error && error.message ? error.message : String(error));
        failure.transport = true;
        if (error && error.name) failure.name = error.name;
        if (error && typeof error.status === 'number') failure.status = error.status;
        else {
          const match = /HTTP\s+(\d{3})\b/.exec(failure.message);
          if (match) failure.status = Number(match[1]);
        }
        throw failure;
      }
      if (!result || result.ok !== true) {
        const detail = result && result.error ? result.error : null;
        const failure = new Error(detail && detail.message ? detail.message : 'Content library request failed');
        if (detail && detail.code) failure.code = detail.code;
        if (detail && detail.details) {
          failure.details = detail.details;
          failure.reason = detail.details.reason;
          if (detail.details.status) failure.status = detail.details.status;
        }
        throw failure;
      }
      return result.value;
    }

    function localizeError(t, error) {
      const reason = error && typeof error.reason === 'string' ? error.reason : '';
      if (reason) {
        const key = 'err_' + reason;
        const template = t(key);
        if (template && template !== key) {
          const details = error.details && typeof error.details === 'object' ? error.details : {};
          let missing = false;
          const rendered = template.replace(/\{(\w+)\}/g, (match, name) => {
            if (Object.prototype.hasOwnProperty.call(details, name)) return String(details[name]);
            missing = true;
            return match;
          });
          if (!missing) return rendered;
        }
      }
      if (error && (error.status === 401 || error.status === 403)) return t('authError');
      return error && error.message ? error.message : String(error);
    }

    function normalizeSettings(payload) {
      const value = payload && typeof payload === 'object' ? payload : {};
      return {
        loaded: true,
        configured: value.configured === true,
        libraryDir: typeof value.libraryDir === 'string' ? value.libraryDir : '',
        exportDir: typeof value.exportDir === 'string' ? value.exportDir : '',
        effectiveExportDir: typeof value.effectiveExportDir === 'string' ? value.effectiveExportDir : '',
        problem: typeof value.problem === 'string' ? value.problem : '',
        problemPath: typeof value.problemPath === 'string' ? value.problemPath : '',
      };
    }

    function samePath(left, right) {
      const clean = value => String(value || '').trim().replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
      return clean(left) !== '' && clean(left) === clean(right);
    }

    function asArray(value) {
      return Array.isArray(value) ? value : [];
    }

    function normalizeList(payload) {
      const facets = payload && payload.facets && typeof payload.facets === 'object' ? payload.facets : {};
      return {
        total: typeof payload.total === 'number' ? payload.total : 0,
        matched: typeof payload.matched === 'number' ? payload.matched : 0,
        updatedAt: typeof payload.updatedAt === 'string' ? payload.updatedAt : '',
        entries: asArray(payload.entries).filter(entry => entry && typeof entry.id === 'string'),
        facets: {
          categories: asArray(facets.categories).filter(value => typeof value === 'string'),
          tags: asArray(facets.tags).filter(value => typeof value === 'string'),
        },
      };
    }

    function normalizeEntry(raw) {
      const value = raw && typeof raw === 'object' ? raw : {};
      const source = value.source && typeof value.source === 'object' ? value.source : {};
      return {
        id: typeof value.id === 'string' ? value.id : '',
        title: typeof value.title === 'string' ? value.title : '',
        category: typeof value.category === 'string' ? value.category : '',
        tags: asArray(value.tags).filter(tag => typeof tag === 'string'),
        summary: typeof value.summary === 'string' ? value.summary : '',
        keyPoints: asArray(value.keyPoints).filter(point => typeof point === 'string'),
        actions: asArray(value.actions).filter(action => typeof action === 'string'),
        source: {
          type: typeof source.type === 'string' ? source.type : '',
          account: typeof source.account === 'string' ? source.account : '',
          author: typeof source.author === 'string' ? source.author : '',
          publishedAt: typeof source.publishedAt === 'string' ? source.publishedAt : '',
          url: typeof source.url === 'string' ? source.url : '',
        },
        publishedAt: typeof value.publishedAt === 'string' ? value.publishedAt : '',
        ingestedAt: typeof value.ingestedAt === 'string' ? value.ingestedAt : '',
        updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
        wordCount: typeof value.wordCount === 'number' ? value.wordCount : 0,
        imageCount: typeof value.imageCount === 'number' ? value.imageCount : 0,
        images: asArray(value.images)
          .filter(image => image && typeof image.file === 'string' && image.file)
          .map(image => ({
            file: image.file,
          })),
        original: typeof value.original === 'string' ? value.original : '',
        imageDir: typeof value.imageDir === 'string' ? value.imageDir : '',
      };
    }

    function formatDate(value) {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return date.getFullYear() + '-' + month + '-' + day;
    }

    async function copyTextToClipboard(text) {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (error) {
        // Fall through to the temporary textarea fallback.
      }
      try {
        if (typeof document === 'undefined' || !document.body) return false;
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(area);
        return copied;
      } catch (error) {
        return false;
      }
    }

    function buildCitationText(entries, t) {
      const text = (key, params) => t(key, params);
      const separator = t('citeCategory', { value: '' }).startsWith('Category') ? ' | ' : ' ｜ ';
      return entries.map((entry, index) => {
        const lines = [];
        const source = entry.source || {};
        lines.push(text('citeHeading', { index: index + 1, title: entry.title || entry.id }));
        const meta = [];
        if (source.account) {
          meta.push(source.type === 'wechat'
            ? text('citeWechatAccount', { value: source.account })
            : source.account);
        }
        if (source.author) meta.push(text('citeAuthor', { value: source.author }));
        if (entry.publishedAt) meta.push(text('citePublished', { value: formatDate(entry.publishedAt) }));
        if (entry.category) meta.push(text('citeCategory', { value: entry.category }));
        if (entry.tags && entry.tags.length) meta.push(text('citeTags', { value: entry.tags.map(tag => '#' + tag).join(' ') }));
        if (entry.imageCount) meta.push(text('citeImages', { count: entry.imageCount }));
        if (meta.length) lines.push(meta.join(separator));
        if (source.url) lines.push(text('citeUrl', { value: source.url }));
        if (entry.imageCount && entry.imageDir) lines.push(text('citeImageDir', { value: entry.imageDir }));
        if (entry.summary) lines.push(text('citeSummary', { value: entry.summary }));
        if (entry.keyPoints && entry.keyPoints.length) {
          lines.push(text('citeKeyPoints'));
          entry.keyPoints.forEach(point => lines.push('- ' + point));
        }
        if (entry.actions && entry.actions.length) {
          lines.push(text('citeActions'));
          entry.actions.forEach(action => lines.push('- ' + action));
        }
        lines.push(text('citeOriginal'));
        lines.push(entry.original || text('citeNoOriginal'));
        return lines.join('\n');
      }).join('\n\n---\n\n');
    }

    function PanelIcon({ size, active }) {
      return h('svg', {
        viewBox: '0 0 36 36',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: active ? 1.85 : 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M7.5 10.5C7.5 9.395 8.395 8.5 9.5 8.5H18.5C19.605 8.5 20.5 9.395 20.5 10.5V24.5C20.5 25.605 19.605 26.5 18.5 26.5H9.5C8.395 26.5 7.5 25.605 7.5 24.5V10.5Z' }),
        h('path', { d: 'M11.2 8.5V26.5' }),
        h('path', { d: 'M13.8 13.5H17.5M13.8 17H17.5M13.8 20.5H15.8' }),
        h('circle', { cx: 26, cy: 25.5, r: 4.3 }),
        h('path', { d: 'M29.2 28.7L31.8 31.3' }),
      );
    }

    function SectionTitle({ children }) {
      return h('h3', { className: 'clib-section-title' }, children);
    }

    function EntryImage({ entryId, file, alt, connection, t, onOpen }) {
      const [source, setSource] = useState('');
      const [error, setError] = useState('');
      const holderRef = useRef(null);
      useEffect(() => {
        let cancelled = false;
        let observer = null;
        let started = false;
        const load = () => {
          if (started) return;
          started = true;
          callLibraryRpc(connection, 'image', { id: entryId, file }, undefined)
            .then(value => {
              if (cancelled) return;
              if (!value || typeof value.data !== 'string' || typeof value.mediaType !== 'string') {
                throw new Error(t('invalidImageData'));
              }
              setSource('data:' + value.mediaType + ';base64,' + value.data);
            })
            .catch(failure => {
              if (!cancelled) setError(localizeError(t, failure));
            });
        };
        if (typeof IntersectionObserver === 'function' && holderRef.current) {
          observer = new IntersectionObserver(entries => {
            if (entries.some(item => item.isIntersecting)) {
              observer.disconnect();
              load();
            }
          }, { rootMargin: '300px' });
          observer.observe(holderRef.current);
        } else {
          load();
        }
        return () => {
          cancelled = true;
          if (observer) observer.disconnect();
        };
      }, [connection, entryId, file]);
      return h('figure', { ref: holderRef, className: 'clib-figure' },
        source
          ? h('button', {
              type: 'button',
              className: 'clib-image-btn',
              title: t('zoomImage'),
              'aria-label': t('zoomImage'),
              onClick: () => { if (typeof onOpen === 'function') onOpen({ src: source, alt }); },
            }, h('img', { src: source, alt, loading: 'lazy', decoding: 'async' }))
          : h('div', { className: 'clib-image-placeholder' },
              error ? t('imageLoadFailed') + ': ' + error : t('loading'))
      );
    }

    function EntryDetail({ entry, t, connection, onOpenImage, onExport, onCite, onCopy, busyAction }) {
      const sourceText = [entry.source && entry.source.account, entry.source && entry.source.author]
        .filter(Boolean)
        .join(' · ');
      const meta = [];
      if (sourceText) meta.push(h('span', { key: 'source' }, t('sourceValue', { value: sourceText })));
      if (entry.publishedAt) meta.push(h('span', { key: 'published' }, t('publishedValue', { value: formatDate(entry.publishedAt) })));
      if (entry.ingestedAt) meta.push(h('span', { key: 'collected' }, t('collectedValue', { value: formatDate(entry.ingestedAt) })));
      if (entry.wordCount > 0) meta.push(h('span', { key: 'words' }, t('words', { count: entry.wordCount })));
      const paragraphs = entry.original
        ? entry.original.split(/\n{2,}/).map(paragraph => paragraph.trim()).filter(Boolean)
        : [];
      return h('article', { className: 'clib-detail' },
        h('div', { className: 'clib-detail-actions' },
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: () => onExport(entry.id),
          }, busyAction === 'export' ? t('exporting') : t('export')),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: () => onCite([entry.id]),
          }, t('citeSelected')),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: () => onCopy([entry.id]),
          }, t('copyCitations'))
        ),
        h('div', { className: 'clib-detail-top' },
          entry.category ? h('span', { className: 'clib-tag clib-tag-category' }, entry.category) : null,
          entry.tags.map(tag => h('span', { key: tag, className: 'clib-tag' }, tag))
        ),
        h('h2', { className: 'clib-detail-title' }, entry.title || entry.id),
        meta.length ? h('div', { className: 'clib-meta-row' }, meta) : null,
        entry.summary
          ? h('section', { className: 'clib-section' },
              h(SectionTitle, null, t('summary')),
              h('p', { className: 'clib-summary-box' }, entry.summary)
            )
          : null,
        entry.keyPoints.length
          ? h('section', { className: 'clib-section' },
              h(SectionTitle, null, t('keyPoints')),
              h('ul', { className: 'clib-points' },
                entry.keyPoints.map((point, index) => h('li', { key: index }, point)))
            )
          : null,
        entry.actions.length
          ? h('section', { className: 'clib-section' },
              h(SectionTitle, null, t('actions')),
              h('ul', { className: 'clib-points' },
                entry.actions.map((action, index) => h('li', { key: index }, action)))
            )
          : null,
        entry.images.length
          ? h('section', { className: 'clib-section' },
              h(SectionTitle, null, t('imagesCount', { count: entry.images.length })),
              h('div', { className: 'clib-gallery' },
                entry.images.map((image, index) => h(EntryImage, {
                  key: (image.file || 'image') + ':' + index,
                  entryId: entry.id,
                  file: image.file,
                  alt: (entry.title || t('heading')) + ' - ' + (index + 1),
                  connection,
                  t,
                  onOpen: onOpenImage,
                })))
            )
          : null,
        h('section', { className: 'clib-section' },
          h(SectionTitle, null, t('original')),
          paragraphs.length
            ? h('div', { className: 'clib-original' },
                paragraphs.map((paragraph, index) => h('p', { key: index }, paragraph)))
            : h('p', { className: 'clib-muted' }, t('noOriginal'))
        )
      );
    }

    function LibraryPage(props) {
      const t = typeof props.t === 'function' ? props.t : translateFallback;
      const connection = props.connection;
      const uiWorkspace = props.uiWorkspace;
      const tRef = useRef(t);
      tRef.current = t;
      const [filters, setFilters] = useState({ q: '', category: '', tag: '', from: '', to: '' });
      const [debouncedQuery, setDebouncedQuery] = useState('');
      const [listState, setListState] = useState({
        entries: [],
        total: 0,
        matched: 0,
        updatedAt: '',
        facets: { categories: [], tags: [] },
      });
      const [listLoading, setListLoading] = useState(true);
      const [listError, setListError] = useState('');
      const [reloadTick, setReloadTick] = useState(0);
      const [selectedId, setSelectedId] = useState(null);
      const [detail, setDetail] = useState(null);
      const [detailError, setDetailError] = useState('');
      const [selectedIds, setSelectedIds] = useState(() => new Set());
      const [notice, setNotice] = useState(null);
      const [busyAction, setBusyAction] = useState('');
      const [lightbox, setLightbox] = useState(null);
      const [settings, setSettings] = useState({
        loaded: false,
        configured: false,
        libraryDir: '',
        exportDir: '',
        effectiveExportDir: '',
        problem: '',
        problemPath: '',
      });
      const [settingsError, setSettingsError] = useState('');
      const [settingsOpen, setSettingsOpen] = useState(false);
      const [settingsDraft, setSettingsDraft] = useState({ libraryDir: '', exportDir: '' });
      const [settingsSaving, setSettingsSaving] = useState(false);
      const [settingsSaveError, setSettingsSaveError] = useState('');
      const settingsDialogRef = useRef(null);
      const lightboxCloseRef = useRef(null);
      const settingsSavingRef = useRef(settingsSaving);
      settingsSavingRef.current = settingsSaving;

      useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(filters.q.trim()), 260);
        return () => clearTimeout(timer);
      }, [filters.q]);

      const updateFilter = useCallback((key, value) => {
        setFilters(previous => ({ ...previous, [key]: value }));
      }, []);

      const activeFilter = Boolean(filters.q.trim() || filters.category || filters.tag || filters.from || filters.to);

      useEffect(() => {
        const controller = new AbortController();
        let alive = true;
        callLibraryRpc(connection, 'settings', {}, controller.signal).then(payload => {
          if (!alive) return;
          setSettings(normalizeSettings(payload));
          setSettingsError('');
        }).catch(error => {
          if (!alive || (error && error.name === 'AbortError')) return;
          const message = error && (error.status === 401 || error.status === 403)
            ? tRef.current('authError')
            : localizeError(tRef.current, error);
          setSettingsError(message);
          setSettings(previous => ({ ...previous, loaded: true }));
        });
        return () => {
          alive = false;
          controller.abort();
        };
      }, [connection, reloadTick]);

      useEffect(() => {
        if (!settings.loaded || !settings.configured || settings.problem) {
          setListLoading(false);
          return undefined;
        }
        const controller = new AbortController();
        let alive = true;
        setListLoading(true);
        setListError('');
        const query = { q: debouncedQuery };
        if (filters.category) query.category = filters.category;
        if (filters.tag) query.tag = filters.tag;
        if (filters.from) query.from = filters.from;
        if (filters.to) query.to = filters.to;
        callLibraryRpc(connection, 'entries', query, controller.signal).then(payload => {
          if (alive) setListState(normalizeList(payload));
        }).catch(error => {
          if (!alive || (error && error.name === 'AbortError')) return;
          const message = error && (error.status === 401 || error.status === 403)
            ? tRef.current('authError')
            : localizeError(tRef.current, error);
          setListError(message);
          setListState(previous => ({ ...previous, entries: [], matched: 0 }));
        }).finally(() => {
          if (alive) setListLoading(false);
        });
        return () => {
          alive = false;
          controller.abort();
        };
      }, [
        connection,
        debouncedQuery,
        filters.category,
        filters.tag,
        filters.from,
        filters.to,
        reloadTick,
        settings.loaded,
        settings.configured,
        settings.problem,
        settings.libraryDir,
      ]);

      useEffect(() => {
        if (!selectedId || !settings.loaded || !settings.configured || settings.problem) {
          setDetail(null);
          setDetailError('');
          return undefined;
        }
        const controller = new AbortController();
        let alive = true;
        setDetailError('');
        callLibraryRpc(connection, 'entry', { id: selectedId }, controller.signal).then(payload => {
          if (alive) setDetail(normalizeEntry(payload.entry));
        }).catch(error => {
          if (!alive || (error && error.name === 'AbortError')) return;
          const message = error && (error.status === 401 || error.status === 403)
            ? tRef.current('authError')
            : localizeError(tRef.current, error);
          setDetailError(message);
          setDetail(null);
        });
        return () => {
          alive = false;
          controller.abort();
        };
      }, [connection, selectedId, reloadTick, settings.loaded, settings.configured, settings.problem, settings.libraryDir]);

      useEffect(() => {
        // A different library invalidates every selected id from the old one.
        setSelectedIds(new Set());
        setSelectedId(null);
        setDetail(null);
        setDetailError('');
      }, [settings.libraryDir]);

      const refresh = () => setReloadTick(value => value + 1);
      const clearFilters = () => setFilters({ q: '', category: '', tag: '', from: '', to: '' });
      const openEntry = id => {
        if (id === selectedId) return;
        setDetail(null);
        setDetailError('');
        setSelectedId(id);
      };

      const toggleSelected = useCallback(id => {
        setSelectedIds(previous => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      }, []);
      const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

      const loadEntriesForIds = useCallback(async ids => {
        const loaded = await Promise.all(
          ids.map(id => callLibraryRpc(connection, 'entry', { id }, undefined)),
        );
        return loaded
          .map(item => normalizeEntry(item && item.entry))
          .filter(entry => entry.id);
      }, [connection]);

      const openNewConversation = useCallback(async prompt => {
        if (!uiWorkspace || typeof uiWorkspace.startSession !== 'function') {
          throw new Error(tRef.current('newChatUnavailable'));
        }
        await Promise.resolve(uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'append' }));
      }, [uiWorkspace]);

      const citeEntries = useCallback(async ids => {
        if (!ids || ids.length === 0) return;
        setBusyAction('cite');
        setNotice(null);
        try {
          const entries = await loadEntriesForIds(ids);
          const citations = buildCitationText(entries, tRef.current);
          const prompt = tRef.current('citePrompt', { count: entries.length, citations });
          await openNewConversation(prompt);
        } catch (error) {
          setNotice({ type: 'error', text: tRef.current('actionFailed', { message: localizeError(tRef.current, error) }) });
        } finally {
          setBusyAction('');
        }
      }, [loadEntriesForIds, openNewConversation]);

      const summarizeSelected = useCallback(async () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return;
        setBusyAction('summarize');
        setNotice(null);
        try {
          const entries = await loadEntriesForIds(ids);
          const citations = buildCitationText(entries, tRef.current);
          const prompt = tRef.current('summarizePrompt', { count: entries.length, citations });
          await openNewConversation(prompt);
        } catch (error) {
          setNotice({ type: 'error', text: tRef.current('actionFailed', { message: localizeError(tRef.current, error) }) });
        } finally {
          setBusyAction('');
        }
      }, [selectedIds, loadEntriesForIds, openNewConversation]);

      const copyEntries = useCallback(async ids => {
        if (!ids || ids.length === 0) return;
        setBusyAction('copy');
        setNotice(null);
        try {
          const entries = await loadEntriesForIds(ids);
          const citations = buildCitationText(entries, tRef.current);
          const text = tRef.current('copyHeader', { count: entries.length, citations });
          const copied = await copyTextToClipboard(text);
          if (!copied) throw new Error(tRef.current('copyFailed'));
          setNotice({ type: 'ok', text: tRef.current('copySuccess', { count: entries.length }) });
        } catch (error) {
          setNotice({ type: 'error', text: tRef.current('actionFailed', { message: localizeError(tRef.current, error) }) });
        } finally {
          setBusyAction('');
        }
      }, [loadEntriesForIds]);

      const exportEntry = useCallback(async id => {
        if (!id) return;
        setBusyAction('export');
        setNotice(null);
        try {
          const result = await callLibraryRpc(connection, 'export', {
            id,
            locale: tRef.current('exportLang'),
          }, undefined);
          setNotice({ type: 'ok', text: tRef.current('exportedTo', { path: result.directory }) });
        } catch (error) {
          setNotice({ type: 'error', text: tRef.current('exportFailed', { message: localizeError(tRef.current, error) }) });
        } finally {
          setBusyAction('');
        }
      }, [connection]);

      const openSettingsDialog = useCallback(() => {
        setSettingsSaveError('');
        setSettingsDraft({ libraryDir: settings.libraryDir || '', exportDir: settings.exportDir || '' });
        setSettingsOpen(true);
      }, [settings]);

      const closeSettingsDialog = useCallback(() => {
        if (settingsSaving) return;
        setSettingsOpen(false);
        setSettingsSaveError('');
      }, [settingsSaving]);

      const saveSettings = useCallback(async () => {
        if (settingsSaving) return;
        setSettingsSaving(true);
        setSettingsSaveError('');
        const draft = settingsDraft;
        const before = settings;
        if (!draft.libraryDir.trim()) {
          setSettingsSaveError(tRef.current('libraryDirRequired'));
          setSettingsSaving(false);
          return;
        }
        try {
          const payload = await callLibraryRpc(connection, 'saveSettings', {
            libraryDir: draft.libraryDir,
            exportDir: draft.exportDir,
          }, undefined);
          setSettings(normalizeSettings(payload));
          setSettingsOpen(false);
          setNotice({ type: 'ok', text: tRef.current('settingsSaved') });
          setReloadTick(value => value + 1);
        } catch (error) {
          // Changing settings reloads the plugin, so the response of this call
          // can be lost even though the edit was saved. Probe the new status.
          let recovered = null;
          for (let attempt = 0; attempt < 6 && !recovered; attempt += 1) {
            await new Promise(resolve => setTimeout(resolve, 250));
            try {
              const status = await callLibraryRpc(connection, 'settings', {}, undefined);
              const normalized = normalizeSettings(status);
              const typedLibrary = draft.libraryDir.trim();
              const typedExport = draft.exportDir.trim();
              const exactMatch = normalized.configured
                && samePath(normalized.libraryDir, typedLibrary)
                && (typedExport ? samePath(normalized.exportDir, typedExport) : normalized.exportDir === '');
              const changed = normalized.libraryDir !== before.libraryDir
                || normalized.exportDir !== before.exportDir
                || normalized.effectiveExportDir !== before.effectiveExportDir;
              const tildeMatch = normalized.configured && changed
                && (typedLibrary.startsWith('~') || typedExport.startsWith('~'));
              if (exactMatch || tildeMatch) recovered = normalized;
            } catch (inner) {
              // The old RPC handler may still be restarting; retry shortly.
            }
          }
          if (recovered) {
            setSettings(recovered);
            setSettingsOpen(false);
            setNotice({ type: 'ok', text: tRef.current('settingsSaved') });
            setReloadTick(value => value + 1);
          } else {
            setSettingsSaveError(localizeError(tRef.current, error));
          }
        } finally {
          setSettingsSaving(false);
        }
      }, [connection, settingsDraft, settingsSaving, settings]);

      useEffect(() => {
        if (!settingsOpen || typeof document === 'undefined') return undefined;
        const previousFocus = document.activeElement;
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            if (!settingsSavingRef.current) setSettingsOpen(false);
            return;
          }
          if (event.key !== 'Tab') return;
          const root = settingsDialogRef.current;
          if (!root) return;
          const focusable = Array.from(root.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ));
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const activeInside = root.contains(document.activeElement);
          if (event.shiftKey && (document.activeElement === first || !activeInside)) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && (document.activeElement === last || !activeInside)) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        const timer = setTimeout(() => {
          const root = settingsDialogRef.current;
          const focusTarget = root ? root.querySelector('input:not([disabled]), button:not([disabled])') : null;
          if (focusTarget) focusTarget.focus();
        }, 0);
        return () => {
          clearTimeout(timer);
          document.removeEventListener('keydown', onKeyDown, true);
          if (previousFocus && typeof previousFocus.focus === 'function') {
            try {
              previousFocus.focus();
            } catch (error) {
              // Restoring focus is best-effort.
            }
          }
        };
      }, [settingsOpen]);

      useEffect(() => {
        if (!lightbox || typeof document === 'undefined') return undefined;
        const previousFocus = document.activeElement;
        const closeButton = lightboxCloseRef.current;
        if (closeButton) closeButton.focus();
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            setLightbox(null);
            return;
          }
          if (event.key === 'Tab') {
            event.preventDefault();
            if (closeButton) closeButton.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          if (previousFocus && typeof previousFocus.focus === 'function') {
            try {
              previousFocus.focus();
            } catch (error) {
              // Restoring focus is best-effort.
            }
          }
        };
      }, [lightbox]);

      const searchIcon = h('svg', {
        viewBox: '0 0 24 24',
        width: 16,
        height: 16,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        'aria-hidden': true,
      },
        h('circle', { cx: 11, cy: 11, r: 6.5 }),
        h('path', { d: 'M16 16l4.5 4.5' })
      );

      const refreshIcon = h('svg', {
        viewBox: '0 0 24 24',
        width: 15,
        height: 15,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4' }));

      const emptyList = listState.entries.length === 0;
      const showingSearchEmpty = activeFilter || listState.total > 0;
      const settingsDialog = settingsOpen
        ? h('div', {
            className: 'clib-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'clib-settings-title',
            onClick: () => { if (!settingsSaving) setSettingsOpen(false); },
          },
            h('div', {
              ref: settingsDialogRef,
              className: 'clib-modal-card',
              onClick: event => event.stopPropagation(),
            },
              h('h2', { id: 'clib-settings-title', className: 'clib-modal-title' }, t('settingsTitle')),
              h('p', { className: 'clib-modal-text' }, t('settingsHint')),
              h('label', { className: 'clib-field' },
                h('span', { className: 'clib-field-label' }, t('libraryDirLabel')),
                h('input', {
                  type: 'text',
                  className: 'clib-input',
                  value: settingsDraft.libraryDir,
                  placeholder: t('libraryDirPlaceholder'),
                  spellCheck: false,
                  disabled: settingsSaving,
                  autoFocus: true,
                  onChange: event => setSettingsDraft(previous => ({ ...previous, libraryDir: event.target.value })),
                })
              ),
              h('label', { className: 'clib-field' },
                h('span', { className: 'clib-field-label' }, t('exportDirLabel')),
                h('input', {
                  type: 'text',
                  className: 'clib-input',
                  value: settingsDraft.exportDir,
                  placeholder: t('exportDirPlaceholder'),
                  spellCheck: false,
                  disabled: settingsSaving,
                  onChange: event => setSettingsDraft(previous => ({ ...previous, exportDir: event.target.value })),
                }),
                settings.effectiveExportDir
                  ? h('span', { className: 'clib-field-hint' }, t('exportDirEffective', { path: settings.effectiveExportDir }))
                  : null
              ),
              settingsSaveError
                ? h('div', { className: 'clib-banner clib-banner-standalone', role: 'alert' },
                    h('span', null, t('settingsSaveFailed', { message: settingsSaveError }))
                  )
                : null,
              h('div', { className: 'clib-modal-actions' },
                h('button', {
                  type: 'button',
                  className: 'clib-btn',
                  disabled: settingsSaving,
                  onClick: closeSettingsDialog,
                }, t('cancel')),
                h('button', {
                  type: 'button',
                  className: 'clib-btn clib-btn-primary',
                  disabled: settingsSaving,
                  onClick: saveSettings,
                }, settingsSaving ? t('saving') : t('save'))
              )
            )
          )
        : null;

      return h('section', { className: 'clib-page' },
        h('style', null, CSS),
        h('header', { className: 'clib-header' },
          h('div', null,
            h('h1', { className: 'clib-title' }, t('heading')),
            h('p', { className: 'clib-subtitle' }, t('subtitle'))
          ),
          h('div', { className: 'clib-header-actions' },
            h('button', {
              type: 'button',
              className: 'clib-btn',
              onClick: openSettingsDialog,
            }, t('settings')),
            h('button', {
              type: 'button',
              className: 'clib-btn',
              onClick: refresh,
              disabled: listLoading,
              'aria-busy': listLoading ? 'true' : undefined,
            },
              h('span', { className: 'clib-btn-icon', 'aria-hidden': true }, refreshIcon),
              h('span', null, t('refresh'))
            )
          )
        ),
        settingsError && settings.configured
          ? h('div', { className: 'clib-notice clib-notice-error', role: 'alert' }, settingsError)
          : null,
        notice
          ? h('div', {
              className: 'clib-notice' + (notice.type === 'error' ? ' clib-notice-error' : ''),
              role: notice.type === 'error' ? 'alert' : 'status',
            }, notice.text)
          : null,
        settingsDialog,
        !settings.loaded
          ? h('div', { className: 'clib-empty' },
              h('span', { className: 'clib-loading', 'aria-hidden': true }),
              h('p', { className: 'clib-empty-text' }, t('loadingSettings'))
            )
          : settingsError && !settings.configured
            ? h('div', { className: 'clib-empty' },
                h('div', { className: 'clib-empty-title' }, t('settingsLoadError')),
                h('p', { className: 'clib-empty-text' }, settingsError),
                h('button', {
                  type: 'button',
                  className: 'clib-btn',
                  onClick: refresh,
                }, t('retry'))
              )
            : !settings.configured
              ? h('div', { className: 'clib-empty' },
                  h('div', { className: 'clib-empty-art', 'aria-hidden': true },
                    h(PanelIcon, { size: 52, active: false })),
                  h('div', { className: 'clib-empty-title' }, t('notConfiguredTitle')),
                  h('p', { className: 'clib-empty-text' }, t('notConfiguredText')),
                  h('button', {
                    type: 'button',
                    className: 'clib-btn',
                    onClick: openSettingsDialog,
                  }, t('openSettings'))
                )
              : settings.problem
                ? h('div', { className: 'clib-empty' },
                    h('div', { className: 'clib-empty-art', 'aria-hidden': true },
                      h(PanelIcon, { size: 52, active: false })),
                    h('div', { className: 'clib-empty-title' }, t('problemTitle')),
                    h('p', { className: 'clib-empty-text' }, t('problemHint', {
                      problem: localizeError(t, {
                        reason: settings.problem,
                        details: { path: settings.problemPath || settings.libraryDir },
                      }),
                    })),
                    h('button', {
                      type: 'button',
                      className: 'clib-btn',
                      onClick: openSettingsDialog,
                    }, t('openSettings'))
                  )
                : h(React.Fragment, null,
                h('div', { className: 'clib-toolbar', role: 'search', 'aria-label': t('searchPlaceholder') },
          h('div', { className: 'clib-search' },
            h('span', { className: 'clib-search-icon', 'aria-hidden': true }, searchIcon),
            h('input', {
              type: 'search',
              className: 'clib-input',
              value: filters.q,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchPlaceholder'),
              onChange: event => updateFilter('q', event.target.value),
            })
          ),
          h('select', {
            className: 'clib-select',
            value: filters.category,
            'aria-label': t('categoryLabel'),
            onChange: event => updateFilter('category', event.target.value),
          },
            h('option', { value: '' }, t('allCategories')),
            listState.facets.categories.map(category => h('option', { key: category, value: category }, category))
          ),
          h('select', {
            className: 'clib-select',
            value: filters.tag,
            'aria-label': t('tagLabel'),
            onChange: event => updateFilter('tag', event.target.value),
          },
            h('option', { value: '' }, t('allTags')),
            listState.facets.tags.map(tag => h('option', { key: tag, value: tag }, tag))
          ),
          h('label', { className: 'clib-date' },
            h('span', null, t('dateFrom')),
            h('input', {
              type: 'date',
              className: 'clib-input',
              value: filters.from,
              'aria-label': t('dateFrom'),
              onChange: event => updateFilter('from', event.target.value),
            })
          ),
          h('label', { className: 'clib-date' },
            h('span', null, t('dateTo')),
            h('input', {
              type: 'date',
              className: 'clib-input',
              value: filters.to,
              'aria-label': t('dateTo'),
              onChange: event => updateFilter('to', event.target.value),
            })
          ),
          h('button', {
            type: 'button',
            className: 'clib-btn',
            onClick: clearFilters,
            disabled: !activeFilter,
          }, t('clear'))
        ),
        selectedIds.size > 0 ? h('div', {
          className: 'clib-selection-bar',
          role: 'toolbar',
          'aria-label': t('selectedCount', { count: selectedIds.size }),
        },
          h('span', { className: 'clib-selection-count' }, t('selectedCount', { count: selectedIds.size })),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: summarizeSelected,
          }, t('summarizeSelected')),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: () => citeEntries(Array.from(selectedIds)),
          }, t('citeSelected')),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: () => copyEntries(Array.from(selectedIds)),
          }, t('copyCitations')),
          h('button', {
            type: 'button',
            className: 'clib-btn clib-btn-small',
            disabled: Boolean(busyAction),
            onClick: clearSelection,
          }, t('clearSelection'))
        ) : null,
        h('div', { className: 'clib-main' },
          h('aside', { className: 'clib-list-pane', 'aria-label': t('panelLabel') },
            h('div', { className: 'clib-count' },
              h('span', null, activeFilter
                ? t('countFiltered', { matched: listState.matched, total: listState.total })
                : t('count', { count: listState.total })),
              listLoading
                ? h('span', { className: 'clib-inline-loading' },
                    h('span', { className: 'clib-loading', 'aria-hidden': true }),
                    h('span', null, t('updating'))
                  )
                : null
            ),
            listError
              ? h('div', { className: 'clib-banner', role: 'alert' },
                  h('span', null, t('loadError') + ': ' + listError),
                  h('button', {
                    type: 'button',
                    className: 'clib-btn clib-btn-small',
                    onClick: refresh,
                  }, t('retry'))
                )
              : null,
            h('div', { className: 'clib-list' },
              listError && emptyList
                ? null
                : listLoading && emptyList
                  ? h('div', { className: 'clib-empty' },
                      h('span', { className: 'clib-loading', 'aria-hidden': true }),
                      h('p', { className: 'clib-empty-text' }, t('loading'))
                    )
                  : emptyList
                    ? h('div', { className: 'clib-empty' },
                        h('div', { className: 'clib-empty-title' },
                          showingSearchEmpty ? t('noResults') : t('emptyLibrary')),
                        h('p', { className: 'clib-empty-text' },
                          showingSearchEmpty ? t('noResultsHint') : t('emptyLibraryHint')),
                        activeFilter
                          ? h('button', {
                              type: 'button',
                              className: 'clib-btn',
                              onClick: clearFilters,
                            }, t('clear'))
                          : null
                      )
                    : listState.entries.map(entry => {
                        const dateText = formatDate(entry.publishedAt || entry.ingestedAt);
                        return h('div', {
                          key: entry.id,
                          className: 'clib-card-row',
                        },
                          h('label', {
                            className: 'clib-card-check',
                            title: t('selectEntry', { title: entry.title || entry.id }),
                          }, h('input', {
                            type: 'checkbox',
                            checked: selectedIds.has(entry.id),
                            'aria-label': t('selectEntry', { title: entry.title || entry.id }),
                            onChange: () => toggleSelected(entry.id),
                          })),
                          h('button', {
                            type: 'button',
                            className: 'clib-card',
                            'aria-current': selectedId === entry.id ? 'true' : undefined,
                            onClick: () => openEntry(entry.id),
                          },
                            h('span', { className: 'clib-card-title' }, entry.title || entry.id),
                            entry.summary
                              ? h('span', { className: 'clib-card-summary' }, entry.summary)
                              : null,
                            asArray(entry.tags).length > 0
                              ? h('span', { className: 'clib-tags' },
                                  asArray(entry.tags).map(tag => h('span', { key: tag, className: 'clib-tag' }, tag)))
                              : null,
                            entry.category || dateText
                              ? h('span', { className: 'clib-card-meta' },
                                  h('span', null, entry.category || ''),
                                  h('span', null, dateText || t('dateUnknown'))
                                )
                              : null
                          )
                        );
                      })
            )
          ),
          h('div', { className: 'clib-detail-pane' },
            !selectedId
              ? h('div', { className: 'clib-empty clib-detail-empty' },
                  h('div', { className: 'clib-empty-art', 'aria-hidden': true },
                    h(PanelIcon, { size: 52, active: false })),
                  h('div', { className: 'clib-empty-title' }, t('selectPrompt')),
                  h('p', { className: 'clib-empty-text' }, t('selectHint'))
                )
              : detailError
                ? h('div', { className: 'clib-detail' },
                    h('div', { className: 'clib-banner clib-banner-standalone', role: 'alert' },
                      h('span', null, t('loadError') + ': ' + detailError),
                      h('button', {
                        type: 'button',
                        className: 'clib-btn clib-btn-small',
                        onClick: refresh,
                      }, t('retry'))
                    )
                  )
                : detail
                  ? h(EntryDetail, {
                      entry: detail,
                      t: t,
                      connection: connection,
                      busyAction: busyAction,
                      onOpenImage: image => setLightbox(image),
                      onExport: exportEntry,
                      onCite: citeEntries,
                      onCopy: copyEntries,
                    })
                  : h('div', { className: 'clib-empty clib-detail-empty' },
                      h('span', { className: 'clib-loading', 'aria-hidden': true }),
                      h('p', { className: 'clib-empty-text' }, t('loading'))
                    )
          )
        )
      ),
        lightbox
          ? h('div', {
              className: 'clib-lightbox',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': lightbox.alt || t('imagePreview'),
              onClick: () => setLightbox(null),
            },
              h('button', {
                ref: lightboxCloseRef,
                type: 'button',
                className: 'clib-lightbox-close',
                'aria-label': t('closeImage'),
                title: t('closeImage'),
                onClick: event => {
                  event.stopPropagation();
                  setLightbox(null);
                },
              }, '×'),
              h('img', {
                className: 'clib-lightbox-image',
                src: lightbox.src,
                alt: lightbox.alt || '',
                onClick: event => event.stopPropagation(),
              })
            )
          : null
      );
    }

    return {
      inject: ['slots', 'locale', 'layout', 'connection', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'content-library: dictionaries');
        const t = ctx.locale.bind(NS);

        ctx.effect(() => () => {
          try {
            const layout = ctx.layout;
            const snapshot = layout && layout.panelInfo ? layout.panelInfo.getSnapshot() : null;
            if (snapshot && snapshot.activePanelId === PANEL_ID) layout.selectPanel(null);
          } catch (error) {
            // Leaving the panel is best-effort during teardown.
          }
        }, 'content-library: leave own panel on dispose');

        const Page = props => h(LibraryPage, {
          ...props,
          connection: ctx.connection,
          uiWorkspace: ctx.uiWorkspace,
        });

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, Page));

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 30,
          label: () => t('panelLabel'),
          locale: NS,
        }, PanelIcon));
      },
    };
  },
});
