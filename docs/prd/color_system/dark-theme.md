<!-- [Sync] 2026-12-18: 终端与写入预览的成功、失败和进行中状态按深色底面选用前景，实际渲染对比度待测。 -->
<!-- [Sync] 2026-12-18: 手动暗色保持独立配色，跟随系统时根据设备外观更新。 -->
<!-- [Sync] 2026-12-18: 区分 v3.1 出版取样、界面实现与待测的控件组合。 -->
<!-- [Input] 当前tokens.css声明块、主题模块和现行页面用色规则。 -->
<!-- [Output] 暗色主题的当前色值、适用范围与测量缺口。 -->
<!-- [Pos] color_system现行设计；历史原文保存在history。 -->
<!-- [Sync] 2026-11-02: 按实际声明逐字段同步色值，区分暗色声明与系统媒体规则；应用代码保持。 -->

# Dark Theme 暗色主题设计稿

## 1. 视觉语言

暗色使用深暖棕纸面、暖白正文和低面积强调。当前[Web Token](../../../frontend/app/_dream/styles/tokens.css)同时维护`[data-theme='dark']`声明块与后置系统暗色媒体块；[Native投影](../../../frontend/src/components/inkColors.ts)分别维护dark与systemDark。

用户手动选择亮色或暗色后，设备外观变化时保持所选配色。选择跟随系统后，设备切换外观时，当前页面同步切换。重新打开应用时沿用已保存的选择。首次使用默认跟随系统。

| 应用选择 | 设备亮色 | 设备暗色 |
| --- | --- | --- |
| 亮色 | 亮色 | 亮色 |
| 暗色 | 暗色声明块 | 暗色声明块 |
| 跟随系统 | 亮色 | 系统暗色媒体块 |

Web 跟随系统时移除根元素的 `data-theme` 属性，设备暗色下由 `:root:not([data-theme])` 应用系统暗色媒体块。Native 手动暗色使用 `dark`，跟随系统且设备为暗色时使用 `systemDark`。六种组合的页面测量待验收。

## 2. 品牌基础色板（暗色）

以下为暗色声明块取样。系统媒体块的差异在完整表中列出。

| 用途 | Token | 当前值 |
| --- | --- | --- |
| 应用画布 | `--color-bg-app` | `#1d1916` |
| 阅读与编辑纸面 | `--color-bg-paper` | `#2a241f` |
| 不透明浮层 | `--color-bg-surface-solid` | `#342d27` |
| 主文本 | `--color-text-primary` | `#f3e8d8` |
| 正文 | `--color-text-body` | `#eee8df` |
| 辅助文本 | `--color-text-secondary` | `#d3c6b7` |
| 主操作背景 | `--color-action-primary` | `#f3e8d8` |
| 纸面边界 | `--color-border-paper` | `#5a4d3d` |

## 3. 语义 Token 完整列表（暗色值）

| CSS变量 | 暗色声明块 | 系统暗色媒体块 | 用途 |
| --- | --- | --- | --- |
| `--color-bg-app` | `#1d1916` | `#1f1b16` | 应用画布 |
| `--color-bg-paper` | `#2a241f` | `#2a251e` | 阅读与编辑纸面 |
| `--color-bg-surface` | `rgba(42, 37, 33, 0.82)` | `rgba(42, 37, 30, 0.82)` | 半透明承载面 |
| `--color-bg-surface-solid` | `#342d27` | `#332d25` | 不透明浮层 |
| `--color-bg-overlay` | `rgba(0, 0, 0, 0.72)` | `rgba(0, 0, 0, 0.72)` | 遮罩 |
| `--color-bg-hover` | `rgba(255, 255, 255, 0.08)` | `rgba(255, 255, 255, 0.08)` | 悬停或按下叠层 |
| `--color-bg-active` | `rgba(234, 216, 189, 0.16)` | `rgba(129, 183, 210, 0.18)` | 激活状态叠层 |
| `--color-bg-active-hover` | `rgba(234, 216, 189, 0.24)` | `rgba(129, 183, 210, 0.30)` | 激活状态悬停叠层 |
| `--color-border-paper` | `#5a4d3d` | `#5a4d3d` | 纸面边界 |
| `--color-border-neutral` | `#4a4238` | `#4a4238` | 控件分隔 |
| `--color-border-focus` | `#ead8bd` | `#f3eee6` | 聚焦边界 |
| `--color-text-primary` | `#f3e8d8` | `#f3eee6` | 主文本 |
| `--color-text-body` | `#eee8df` | `#eee8df` | 正文 |
| `--color-text-secondary` | `#d3c6b7` | `#d3c6b7` | 辅助文本 |
| `--color-text-muted` | `#c6b8a8` | `#c6b8a8` | 弱信息文字 |
| `--color-action-primary` | `#f3e8d8` | `#f3eee6` | 主操作背景 |
| `--color-action-link` | `#81b7d2` | `#81b7d2` | 链接操作 |
| `--color-action-link-hover` | `#9acbe2` | `#9acbe2` | 链接悬停 |
| `--color-state-success` | `#7bcf8f` | `#7bcf8f` | 成功反馈 |
| `--color-state-success-hover` | `#64bd78` | `#5abd72` | 成功状态悬停 |
| `--color-state-warning` | `#f7c96a` | `#f7c96a` | 警示反馈 |
| `--color-state-error` | `#ff7a70` | `#ff7a70` | 失败反馈 |
| `--color-state-danger` | `#ff8a7f` | `#ff8a7f` | 危险操作 |
| `--color-state-danger-hover` | `#ffaba3` | `#ffaba3` | 危险操作悬停 |
| `--color-disabled-bg` | `#58504a` | `#58504a` | 禁用背景 |
| `--color-shadow-soft` | `rgba(0, 0, 0, 0.32)` | `rgba(0, 0, 0, 0.32)` | 轻阴影 |
| `--color-shadow-medium` | `rgba(0, 0, 0, 0.45)` | `rgba(0, 0, 0, 0.45)` | 浮层阴影 |
| `--color-scrollbar-thumb` | `#4a4238` | `#4a4238` | 滚动条滑块 |
| `--color-scrollbar-thumb-hover` | `#6a5e52` | `#6a5e52` | 滑块悬停 |
| `--color-clock-minute` | `#c8bcae` | `#c8bcae` | 角色时钟分针 |
| `--color-accent-ochre` | `#f7c96a` | `#f7c96a` | 卡片结构与图表的赭色点缀 |
| `--color-accent-sage` | `#7bcf8f` | `#7bcf8f` | 图表的绿色点缀 |
| `--color-voice-blue` | `#81b7d2` | `#81b7d2` | 蓝色声部点缀 |
| `--color-voice-purple` | `#c99be1` | `#c99be1` | 紫色声部点缀 |
| `--color-voice-pink` | `#ff8fbd` | `#ff8fbd` | 粉色声部点缀 |
| `--color-voice-green` | `#7bdba0` | `#7bdba0` | 绿色声部点缀 |
| `--color-voice-yellow` | `#f7c96a` | `#f7c96a` | 黄色声部点缀 |
| `--color-text-on-action` | `#231b15` | `#231b15` | 操作文字取值，按具体背景测量 |
| `--color-export-action-bg` | `#6b5a45` | `#6b5a45` | 导出长图操作背景 |
| `--color-export-action-text` | `#ffffff` | `#ffffff` | 导出长图操作文字 |
| `--color-code-bg` | `#0d1117` | `#0d1117` | 代码块背景 |
| `--color-code-text` | `#e6edf3` | `#e6edf3` | 代码块文字 |
| `--color-code-success` | `#7bcf8f` | `#7bcf8f` | 深底终端成功状态 |
| `--color-code-error` | `#ff8a7f` | `#ff8a7f` | 深底终端失败状态 |
| `--color-code-accent` | `#81b7d2` | `#81b7d2` | 深底终端提示符与进行中状态 |
| `--color-code-inline-bg` | `rgba(0, 0, 0, 0.18)` | `rgba(0, 0, 0, 0.18)` | 行内代码背景 |

## 4. 高亮色（暗色）

当前App.css中的五个voice-highlight类包含固定SVG笔刷填色。修订前原文中的color.highlight.*及rgba建议保存于历史稿，当前全局Token表依据实际注册变量列出。暗色笔刷与正文配对列为待测项目。

## 5. 组件级衍生变量（暗色效果）

写作区使用暗色纸面，正文与插入点使用当前主题的正文颜色。

## 6. 亮色 → 暗色映射关系

| 用途 | 亮色 | 暗色声明块 | 系统暗色媒体块 |
| --- | --- | --- | --- |
| 应用画布 | `#f6efe5` | `#1d1916` | `#1f1b16` |
| 阅读与编辑纸面 | `#fffaf2` | `#2a241f` | `#2a251e` |
| 不透明浮层 | `#fffdf8` | `#342d27` | `#332d25` |
| 主文本 | `#3f3429` | `#f3e8d8` | `#f3eee6` |
| 主操作背景 | `#5f4a36` | `#f3e8d8` | `#f3eee6` |
| 聚焦边界 | `#5f4a36` | `#ead8bd` | `#f3eee6` |
| 成功状态悬停 | `#34532e` | `#64bd78` | `#5abd72` |

## 7. 使用规则（暗色补充）

- 背景、纸面和浮层的层级通过对应Token表达；正文与状态使用实际前景和背景配对。
- Settings连接器与Deck沿其轻纸面规则，更多页沿现行卡片规则。
- 出版时白字与暗色主操作背景的取样为 1.21:1。浅色操作底改用深墨前景。独立导出动作按导出背景配白字。回顾、发送、停止及危险操作分别按实际状态测量。
- 配色建议、测量结果与应用采用状态分别维护，完整说明见[UI规范](../mobile-app/ui-guidelines/README.md)。

## 8. 浮层 / Popover / Dropdown 暗色配色

下表取暗色声明块。系统暗色实际值查第3节的媒体列。

| 用途 | Token | 当前值 |
| --- | --- | --- |
| 不透明浮层 | `--color-bg-surface-solid` | `#342d27` |
| 控件分隔 | `--color-border-neutral` | `#4a4238` |
| 浮层阴影 | `--color-shadow-medium` | `rgba(0, 0, 0, 0.45)` |
| 悬停或按下叠层 | `--color-bg-hover` | `rgba(255, 255, 255, 0.08)` |
| 激活状态叠层 | `--color-bg-active` | `rgba(234, 216, 189, 0.16)` |
| 正文 | `--color-text-body` | `#eee8df` |
| 辅助文本 | `--color-text-secondary` | `#d3c6b7` |

## 历史与维护

[修订前原文](history/dark-theme-before-ui-guidelines-20261102.md)完整保留早期颜色、对照表和建议。当前表格记录网页与原生颜色声明。历史取样和实际验收分开保存。
