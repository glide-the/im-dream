// [Sync] 2026-12-19: Share ordered repository names, destinations and the existing GitHub mark across platforms.
// [Sync] 2026-12-19: Describe personal thinking patterns, available tools and planned collaboration in both languages.
// [Sync] 2026-12-19: Group the bilingual project history by delivered work, earlier notes and the four original releases.
// [Sync] 2026-12-19: Use one shared Creator & Developer credit for glide-the.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Input] About page copy and ordered GitHub project destinations.
// [Output] Shared creator credit, release timeline and project copy for Web and native.
// [Pos] Static presentation data; no network request or release status is inferred.
import { BRAND_NAME } from '../constants/brand';

export const ABOUT_CREATOR = {
  name: 'glide-the',
  role: 'Creator & Developer',
} as const;

type Milestone = {
  zh: readonly [title: string, description: string];
  en: readonly [title: string, description: string];
  reference?: string;
};

type TimelineGroup = {
  zh: string;
  en: string;
  items: readonly Milestone[];
};

// Static excerpts from 项目进度 → 已完成分支. Import dates do not establish release dates.
// Keep source order and scope. References are labels, not links to private workspaces.
export const developmentTimeline: readonly TimelineGroup[] = [
  {
    zh: '已完成分支',
    en: 'Completed branches',
    items: [
      {
        zh: ['Chat 输入栏与 MCP 工具选择', '网页和 App 可在输入栏选择 Agent、MCP 工具和模型。返回同一对话时保留已选工具。'],
        en: ['Chat input and MCP tools', 'Choose an agent, MCP tools and a model in the composer on web and mobile. The conversation remembers the selected tools.'],
        reference: 'Dream #105',
      },
      {
        zh: ['Chat 内的 Notion 工作空间预览', '展开对话中的预览卡片阅读 Notion 内容，或下载 JSON。'],
        en: ['Notion previews in Chat', 'Expand a preview card to read a Notion result in the conversation or download it as JSON.'],
        reference: 'Dream #107',
      },
      {
        zh: ['笔记中的 Notion 文章链接与日历插入', '从日历插入 Notion 文章。修复了重新打开日记后标题、完整链接和正文不一致的问题。'],
        en: ['Notion articles in the calendar', 'Insert an article into a journal entry from the calendar. Reopening the entry preserves its title, full link and text.'],
        reference: 'Dream #118 · #120',
      },
      {
        zh: ['聊天输入框 Markdown 粘贴', '粘贴时恢复标题、列表、强调与代码，支持选区替换和一步撤销。未识别的格式保留原文。记录时修复已通过浏览器回归，等待合并。'],
        en: ['Pasting Markdown into Chat', 'Pasted headings, lists, emphasis and code keep their formatting. Replace a selection and undo in one step. Other syntax stays intact. The fix was awaiting merge after browser testing.'],
        reference: 'Dream #99',
      },
      {
        zh: ['音频播放工具', '后端和原生 SDK 已接入播放前询问。工具默认关闭，启用后可选择播放或不播放。当时播放器界面仍待接入。'],
        en: ['Audio playback tool', 'The backend and native SDK added a playback choice for this opt-in tool. Player controls were still pending.'],
        reference: 'Dream #105',
      },
      {
        zh: ['Codex 插件工程', '完成插件包构建。协议补充、站点检查与 Zcode 迁移另行跟踪。'],
        en: ['Codex plugin bundle', 'Built the plugin bundle. Protocol updates, site checks and the Zcode migration were tracked separately.'],
      },
      {
        zh: ['微信视频号采集', '完成采集程序编写。插件兼容和使用任务系统处理采集结果仍待接入。'],
        en: ['WeChat Channels collection', 'Wrote the collector. Plugin support and processing its results through the task system were still pending.'],
      },
      {
        zh: ['YuE 任务服务与 Claude 插件技能', '交付任务服务和插件技能设计资料。代码实施与运行验收另行跟踪。'],
        en: ['YuE task service and Claude plugin skill', 'Delivered the design for the service and plugin skill. Implementation and runtime acceptance were tracked separately.'],
        reference: '2026-09-17',
      },
      {
        zh: ['ComfyUI 打包环境备份', '完成本机打包环境归档，保留了用于构建的环境。'],
        en: ['ComfyUI build environment', 'Archived the local environment used to package ComfyUI.'],
      },
      {
        zh: ['对话数学公式显示', '提问、回复和历史消息支持行内与独立公式。长公式可横向滚动，未闭合或有误的公式保留原文。真机与真实模型验收另行跟踪。'],
        en: ['Math in conversations', 'Questions, replies and history support inline and block math. Long formulas scroll horizontally. Invalid expressions keep their source text. Device and live-model checks were pending.'],
        reference: 'Dream #98',
      },
      {
        zh: ['Kastention／卡片结构更名', '统一应用、页面和设计资料中的名称，保留原有应用身份与数据标识。'],
        en: ['The Kastention name', 'Updated the name across the app, pages and design materials while retaining existing app and data identifiers.'],
        reference: 'Dream #97',
      },
      {
        zh: ['Kastention 时钟与空闲屏保', '启动页和屏保共用 v4.2 角色时钟。前台空闲 25 秒后显示屏保，轻触即可回到原页面，保留草稿与任务。锁屏卡的真机表现仍待确认。'],
        en: ['Clock and idle screen', 'The startup and idle screens share the v4.2 character clock. Tap to return after 25 seconds of inactivity with drafts and tasks intact. Lock Screen visibility still needed a device check.'],
        reference: 'Dream #97',
      },
      {
        zh: ['Admin 发布流程', '通过 GitHub Actions 手动发起构建和发布，加入服务健康检查、请求时限及失败恢复。'],
        en: ['Admin releases', 'Manual GitHub Actions releases now include builds, service health checks, request timeouts and recovery after a failure.'],
        reference: 'Admin #44 · #45 · #46 · #47',
      },
      {
        zh: ['WeFlow 消息读取恢复', '修复本机数据库组件到期后无法打开会话列表的问题。导出、标签分类和自动发送另行跟踪。'],
        en: ['WeFlow message recovery', 'Restored the conversation list after a local database component expired. Export, tagging and automated sending were tracked separately.'],
      },
      {
        zh: ['Chat 页面缓存与进行中对话保留', '切换栏目或对话时保留连接，隐藏页面暂停刷新。返回时恢复草稿、阅读位置、历史预览及最新进度。'],
        en: ['Returning to an active chat', 'Switching tabs keeps the connection open and pauses hidden views. Returning restores the draft, reading position, history preview and latest progress.'],
        reference: 'Dream #97',
      },
      {
        zh: ['iOS Claude 读取 Notion 资源', '修复已授权工作区的识别。模拟器已覆盖搜索、正文读取和历史重开，真机流程另行验收。'],
        en: ['Notion access for Claude on iOS', 'Restored recognition of authorized workspaces. Simulator checks covered search, reading and reopening history. Device checks remained separate.'],
        reference: 'Dream #97',
      },
      {
        zh: ['线上价格目录访问恢复', '修复模型价格目录下载超时，恢复目录访问。价格同步页面的操作仍待复核。'],
        en: ['Price catalog access', 'Restored model price catalog downloads after a timeout. The sync page still needed a separate check.'],
      },
      {
        zh: ['模型中心代理开关', '供应商请求和价格同步共用一个代理开关。保存时检查权限与配置版本，并记录修改。该版本已发布。'],
        en: ['Model center proxy control', 'Released one switch for provider requests and price updates. Saving checks permissions and configuration versions and records the change.'],
        reference: 'Admin #48',
      },
      {
        zh: ['同一对话跨端续聊', '手机与网页沿用同一对话，核对授权历史后再提交当前输入。补充准备提示和草稿保留。真实模型跨端续聊仍待验收。'],
        en: ['Continuing a conversation across devices', 'Mobile and web reuse the conversation and check authorized history before sending. Drafts stay visible during preparation. Live-model handoff still needed testing.'],
        reference: 'Dream #100 · Admin #44 · #47',
      },
      {
        zh: ['Ink & Memory 界面设计规范', '交付界面规范 PDF 与可编辑源文件包，统一文档引用和导出位置。'],
        en: ['Ink & Memory interface guidelines', 'Delivered the PDF and editable sources and updated document references and export locations.'],
      },
      {
        zh: ['连接器概念交互设计', '更新连接器交互设计稿。后台调度与权限维护另行跟踪。'],
        en: ['Connector interaction design', 'Updated the connector design. Scheduling and permission management were tracked separately.'],
      },
      {
        zh: ['笔记与 AI 对话对外分享', '为笔记与对话创建只读文字快照。在设置的“外部链接”中复制地址、打开原文或使链接失效。分享服务已部署，真实账户和设备验收另行跟踪。'],
        en: ['Sharing notes and AI conversations', 'Create a read-only text snapshot. Copy its link, open the original or revoke access in External Links. The service was deployed, with account and device checks still pending.'],
        reference: 'Dream #104 · Admin #50 · #53',
      },
    ],
  },
  {
    zh: '早期项目记录',
    en: 'Earlier project work',
    items: [
      {
        zh: ['CLI、Runtime 与 MCP Apps', '调整 CLI 和 MCP 设计，重构前端框架与后端数据层。接入精简的 Claude Runtime，在调用工具时可显示 MCP Apps 界面。'],
        en: ['CLI, runtime and MCP Apps', 'Reworked the CLI, MCP, frontend and data layer. Integrated a smaller Claude runtime and embedded MCP Apps interfaces for tool calls.'],
      },
      {
        zh: ['iOS 与 React Native', '完成兼容适配，设计移动端启动诊断方案。Google 登录和注册入口的问题单独跟踪。'],
        en: ['React Native on iOS', 'Completed compatibility work and designed mobile startup diagnostics. Google sign-in and registration issues were tracked separately.'],
        reference: 'Dream #97',
      },
      {
        zh: ['网页与原生应用', '网页与原生端共享前端代码。应用接入本地运行能力，补齐启动诊断、写作关联对话、窄屏写作、iOS Notion 访问和请求恢复。'],
        en: ['Web and native apps', 'Shared frontend code across web and native apps. Added local runtimes, startup diagnostics, linked chats, narrow-screen writing, Notion access on iOS and request recovery.'],
        reference: 'Dream #96',
      },
      {
        zh: ['图像编辑与草图上传', '完成图像生成和编辑流程，将草图上传组件整理为前端包，并显示上下文压缩提示。'],
        en: ['Image editing and sketch uploads', 'Added image generation and editing, packaged sketch uploads for reuse and displayed context compression notices.'],
        reference: 'Dream #90 · Admin #36',
      },
      {
        zh: ['Notion 同步与回顾分析', '调整 Notion 连接器的同步流程，让同步的内容参与回顾分析。'],
        en: ['Notion sync and reflections', 'Reworked the Notion connector so synced material can be included in reflection analysis.'],
        reference: 'Dream #91 · Admin #37',
      },
      {
        zh: ['从对话打开回顾报告', '对话中以“重复回响”“性格特质”和“行为模式”标签代替长提示。点选标签可打开含该栏目的最新报告，原始正文和证据保留。'],
        en: ['Reflection reports from Chat', 'Compact labels for echoes, traits and patterns open the latest matching report section. The original text and evidence are kept.'],
        reference: 'Dream #92',
      },
      {
        zh: ['图像生成工具', '整理 Agent 图像工具协议与桌面交互设计，合并图像生成能力。'],
        en: ['Image generation tools', 'Defined the agent tool protocol and desktop interactions and merged image generation support.'],
        reference: 'Dream #88',
      },
      {
        zh: ['模型服务可用性', '按小时查看状态、成功率、后备恢复、延迟分位数和各供应商的尝试结果。'],
        en: ['Model service availability', 'Showed hourly status, success rates, fallback recovery, latency percentiles and outcomes for each provider.'],
        reference: 'Admin #35',
      },
      {
        zh: ['卡片结构插件', '完成 Deck 插件设计迭代与对应代码合并。'],
        en: ['Kastention plugins', 'Updated the Deck plugin design and merged the corresponding changes.'],
        reference: 'Dream #86',
      },
      {
        zh: ['周期任务与多会话', '设计任务周期和并发处理，整理 Claude Code 多会话交互与消息页面渲染优化。'],
        en: ['Recurring tasks and multiple sessions', 'Designed recurrence and concurrency handling and documented Claude Code sessions and faster message rendering.'],
      },
      {
        zh: ['Dream 工作台与剧本', '补充 Agent 与工作台交互后的自检和修正，调整剧本产物同步与后续修复策略。'],
        en: ['Dream workspace and scripts', 'Added self-checks and corrections after workspace actions and revised script synchronization and recovery.'],
      },
      {
        zh: ['动态路由与计费规则', '设计动态路由与上游账户计费规则展示。并发服务的锁顺序问题单独跟踪。'],
        en: ['Dynamic routing and billing', 'Designed dynamic routing and a view of upstream billing rules. Lock ordering in concurrent operations was tracked separately.'],
        reference: 'Admin #31',
      },
      {
        zh: ['语言偏好与历史标题', '修复语言选择保存问题，清理重复的历史标题。'],
        en: ['Language preferences and history', 'Fixed saved language preferences and removed duplicate history titles.'],
        reference: 'Dream #80',
      },
      {
        zh: ['对话活动视图', '在对话中加入查看任务活动的入口。'],
        en: ['Chat activity', 'Added a view of task activity within a conversation.'],
        reference: 'Dream #81',
      },
      {
        zh: ['日历与今日文档', '日历页签可互斥切换，并可直接打开今天的文档。'],
        en: ['Calendar and today’s document', 'Added exclusive calendar tabs and direct access to today’s document.'],
        reference: 'Dream #82',
      },
      {
        zh: ['数据层与认证', '完成 Dream 与 Admin 数据层和认证流程重构。'],
        en: ['Data and authentication', 'Reworked the data layer and authentication flow across Dream and Admin.'],
        reference: 'Dream #78 · Admin #28',
      },
      {
        zh: ['Comfy 与 MCP Apps', '分离 Comfy 协议与界面，通过 MCP Apps 支持工具界面的重绘和交互事件。'],
        en: ['Comfy and MCP Apps', 'Separated the Comfy protocol from the interface and added rendering updates and interaction events through MCP Apps.'],
      },
      {
        zh: ['笔记自动建议', '完成写作过程中自动提供笔记建议的设计与实现。'],
        en: ['Writing suggestions', 'Designed and implemented automatic suggestions while writing notes.'],
      },
      {
        zh: ['Dream Runtime 与工具授权', '接入 MCP 连接认证与操作审计，将原有运行环境调整为 Dream Runtime。'],
        en: ['Dream Runtime and tool access', 'Added MCP connection authentication and audit records and migrated to Dream Runtime.'],
      },
      {
        zh: ['工作连接器与计划', '交付工作连接器设计，接入 Notion 与 MCP，并实现待办和计划的交互。'],
        en: ['Work connectors and plans', 'Delivered the Work connector design, integrated Notion and MCP and added interactions for tasks and plans.'],
      },
      {
        zh: ['登录与工作空间', '引入 Google 网页登录与设备授权，支持文件系统沙箱、工作空间存储和更细的 Agent 权限设置。完成云端部署，沙箱网络问题另行跟踪。'],
        en: ['Sign-in and workspaces', 'Introduced Google web sign-in, device authorization, sandboxed files, workspace storage and finer agent permissions. Cloud deployment was completed, with sandbox networking tracked separately.'],
      },
      {
        zh: ['编辑器会话与对话重连', '调整编辑器的会话事件处理，支持围绕所选内容发起对话，以及在任务进行中重新连接消息流。'],
        en: ['Editor sessions and chat reconnection', 'Reworked editor session events, added conversations about selected content and enabled reconnecting to a running task.'],
      },
      {
        zh: ['记忆与回顾设计', '更新记忆系统的后台设计，探索以文章结合对话的形式呈现回顾内容。'],
        en: ['Memory and reflection design', 'Revised the memory system design and explored a reflection layout combining articles and conversation.'],
      },
    ],
  },
  {
    zh: '版本记录',
    en: 'Release history',
    items: [
      {
        zh: ['项目启动', '写作界面加入角色评论。'],
        en: ['Project Start', 'Core writing interface with voice commentary system'],
        reference: '2025-10 · v1.0.0',
      },
      {
        zh: ['角色自定义', '可在设置中调整角色个性。'],
        en: ['Voice Customization', 'Added settings panel for customizing voice personas'],
        reference: '2025-10 · v1.1.0',
      },
      {
        zh: ['能量池系统', '引入加权字数统计，根据能量触发评论。'],
        en: ['Energy Pool System', 'Introduced weighted character counting and energy-based triggering'],
        reference: '2025-10 · v1.2.0',
      },
      {
        zh: ['日历与分析', '通过日历浏览记忆并使用分析工具。'],
        en: ['Calendar & Analysis', 'Added calendar view for memory browsing and analysis tools'],
        reference: '2025-10 · v1.3.0',
      },
    ],
  },
];

export const ABOUT_REPOSITORIES = [
  'im-dream',
  'dream-im-platform',
  'ink-claude-code-dream',
  'ink-claude-dream-agent-sdk-python',
].map(name => ({name, url: `https://github.com/glide-the/${name}`}));

export const GITHUB_MARK_PATH = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z';

export const ABOUT_SUMMARY='A reflective writing companion that helps you capture thoughts and memories';
export const ABOUT_DESCRIPTION = {
  zh: [
    `${BRAND_NAME} 帮你整理自己的思维模式。面对同一个问题，你可能会想到几种解法。每种解法的思路、步骤和方案，都可以整理成一套卡片结构（Deck）。`,
    '平台已整合技能（Skills）、插件打包和 MCP 连接。你可以根据每一步的需要，在卡片结构中组合技能、插件和通过 MCP 接入的工具。',
    '工作台计划提供任务、目标和思维模式等入口，让你从不同角度组织工作。多智能体协作仍在设计中，目标是让多个智能体分工处理一项需求的不同部分。',
  ],
  en: [
    `${BRAND_NAME} helps you organize your own thinking patterns. A single problem can have several solutions. Each Deck captures the reasoning, steps and proposed solution behind one approach.`,
    'The platform supports skills, plugin packaging and MCP connections. A Deck can combine skills, plugins and tools connected through MCP to suit each step.',
    'The planned workspace will let you organize your work around tasks, goals and thinking patterns. We’re still designing how multiple agents can work together on different parts of a request.',
  ],
} as const;
