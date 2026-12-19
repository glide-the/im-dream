<!-- [Sync] 2026-12-20: 补充工作台审阅列表与设置栏目可见范围。 -->
<!-- [Sync] 2026-12-19: 明确侧会话历史归并、旧任务回执与焦点恢复。 -->
<!-- [Sync] 2026-12-19: 记录网页纸面、任务侧会话和工具提问的恢复要求。 -->
<!-- [Sync] 2026-12-19: 补充原生时间线首屏定位前后打开报告的恢复顺序。 -->
<!-- [Sync] 2026-12-19: 保留模型设置的策略语义，补充代理网络访问选项的布局与反馈。 -->
<!-- [Sync] 2026-12-19: 说明空日期和工具授权的对比度处理及评审依据。 -->
<!-- [Sync] 2026-12-19: 补充同账户角色偏好迟到、初次空目录和卡片维护后空目录的处理。 -->
<!-- [Sync] 2026-12-19: 补充日历账户、历史删除与技能读取、回顾提示和标题、底栏及屏保触摸计时。 -->
<!-- [Sync] 2026-12-19: 补充原生工具结果的本机会话、来源校验和关闭流程。 -->
<!-- [Sync] 2026-12-19: 记录时间线首行、回顾阅读位置、原生卡片创建与图标来源的修订。 -->
<!-- [Sync] 2026-12-19: 补充原生最内层页面的手势返回、取消、拦截及恢复。 -->
<!-- [Sync] 2026-12-19: 记录原生卡片结构首页的单一标题、应用外壳边界、操作和回退。 -->
<!-- [Sync] 2026-12-18: 补充切换、失败重试和逐层返回的时序及状态，区分原生短屏与网页滚动。 -->
<!-- [Sync] 2026-12-18: 补齐折叠侧栏、覆盖层、手动保存和跨端复制结果。 -->
<!-- [Sync] 2026-12-18: 收敛用户点名的八处布局及其嵌套关系。 -->
<!-- [Sync] 2026-12-18: 增加全应用规范适配方案、跨页状态隔离、选择依据与验收矩阵。 -->
<!-- [Sync] 2026-11-02: 展示名称沿应用名称交互稿，业务与视觉规则保持。 -->
<!-- [Input] 现行移动PRD、Chat和写作组件、原恢复合同及UI规范重整目标。 -->
<!-- [Output] 本轮规范中的代表交互、正常/异常时序、状态转换与验收条件。 -->
<!-- [Pos] 应用UI规范正式交互稿；产品规则和双端骨架归mobile-app/ui-guidelines。 -->
<!-- [Sync] 2026-11-02: 整理已有交互；应用代码和业务流程新增数量为零。 -->

# 应用UI规范交互方案

当前应用称谓与展示范围见[名称交互设计](app-brand-interaction.md)；默认品牌为Kastention，中文应用称谓为卡片结构。

## 背景与问题

历史规范以品牌官网首屏和角色概念为主体。应用页面需要明确的操作入口、反馈位置、滚动区域和失败恢复说明。本次通过代表流程建立组件、页面和状态之间的查阅关系。

## 目标与边界

覆盖Chat发送与停止收尾、写作心情选择与保存、更多页和主题返回关系。四类代表页面的桌面与窄屏骨架直接归[规范正文](../../prd/mobile-app/ui-guidelines/README.md)。本稿引用[移动PRD](../../prd/mobile-app/mobile-app.md)、[写作现行设计](writing-mobile-layout.md)和[跨平台工程合同](react-native-web-project-structure.md)。

当前源码交互作为依据，图示为本轮文档整理。应用代码、接口、权限、导航、确认步骤、任务调度及持久化行为保持原所有权。设备和真实业务资格沿原执行记录；本轮验收范围为文档。

## 概念与规则

### 所有者与输入输出

| 对象 | 输入与操作 | 输出与反馈 | 来源 |
| --- | --- | --- | --- |
| `AIInputDock.native` | 原草稿、附件、Send/Stop | 原发送、停止与禁用反馈 | [组件](../../../frontend/app/_dream/components/chat/AIInputDock.native.tsx) |
| `useNativeChatThread` | 原消息DTO、Thread、原transport | 正文、running/stopping/unknown及恢复 | [Hook](../../../frontend/app/_dream/components/chat/useNativeChatThread.native.ts) |
| `threadSessionHydration` | 同一Thread读取 | 原历史和任务快照 | [读取模块](../../../frontend/app/_dream/components/chat/threadSessionHydration.ts) |
| `WritingView` / `WritingDocument` | 页头操作和当前文档身份 | 心情展开、原文档反馈 | [宿主](../../../frontend/app/_dream/components/WritingView.native.tsx)、[文档](../../../frontend/app/_dream/components/Editor/WritingDocument.tsx) |
| `StateChooser` / `App` | 原选择、会话和偏好 | 选择展示、原保存和重试 | [选择器](../../../frontend/app/_dream/components/StateChooser.tsx)、[App](../../../frontend/app/_dream/App.tsx) |
| `MoreNavigationContent` | 五项入口、当前主题 | 现行卡片、用途和局部主题错误 | [共享内容](../../../frontend/app/_dream/components/story-workspace/layout/MoreNavigationContent.tsx) |

### 页面关系

| 当前页 | 操作 | 目标或结果 | 返回与内容 |
| --- | --- | --- | --- |
| Native主栏目 | Chat / Decks / More | 原栏目 | 原实例规则 |
| 更多页 | 写作 / 时间线 / 回顾 / 设置 | 原页面 | 返回更多 |
| 更多页 | 主题 | 切换到另一显式主题 | 保持更多页 |
| 写作 | 当前心情 | 原编辑区内选择器 | 选择回正文；返回更多取消未提交回调 |
| 写作 | 已有关联Chat | 原侧会话 | 关闭回写作，稿件按原组件生命周期 |
| 回顾 | 历史报告 | 原阅读页 | 返回原来源 |
| 原详情弹层 | 手柄拖动 | 当前详情高度变化 | 正文继续独立滚动 |

Web桌面与Native主栏目配置分别沿原实现。图示标注具体平台，移动入口按当前原生范围展示。

### Chat正常业务时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Dock as AIInputDock.native
  participant Chat as useNativeChatThread
  participant Factory as createChatThread
  participant API as /api/claude-agent
  participant Stop as requestClaudeSubmittedThreadStop
  participant Read as hydrateClaudeThreadSession
  User->>Dock: 编辑原消息并发送
  Dock->>Chat: send，原文字与附件
  opt 当前没有Thread
    Chat->>Factory: 原上下文创建
    Factory-->>Chat: Thread标识
  end
  Chat->>API: POST，原消息DTO
  API-->>Chat: 原事件与增量正文
  Chat-->>Dock: running，显示原Stop
  User->>Dock: 点击Stop
  Dock->>Chat: stop
  Chat->>Stop: 按原提交记录请求停止
  Stop-->>Chat: 原停止受理回执
  Chat-->>User: Stopping，保留已收到正文
  Chat->>Read: 原Thread状态与历史核对
  Read-->>Chat: 原结束快照
  Chat-->>Dock: 解除停止收尾，恢复原操作
```

图中展示停止已受理且原快照确认结束的路径。运行中队列、工具确认和权限动作继续沿原合同。

### Chat异常与恢复时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Chat as useNativeChatThread
  participant Stream as openResponse
  participant Read as hydrateClaudeThreadSession
  Chat->>Stream: 原Thread增量读取
  Stream--xChat: 网络中断或结果待核对
  Chat-->>User: 保留正文，原结果未知反馈
  Chat->>Read: 按原调度核对同一Thread
  alt 原快照显示运行中
    Read-->>Chat: 历史与running
    Chat->>Stream: 原Thread继续读取
    Stream-->>Chat: 原任务后续事件
  else 原快照显示结束
    Read-->>Chat: 历史与结束状态
    Chat-->>User: 原结束内容与操作
  else 读取失败
    Read--xChat: 原读取错误
    Chat-->>User: 原错误反馈，保留现有内容
    Note over Chat,Read: 继续既有恢复调度，用户消息由原发送入口提交
  end
```

### Chat显示状态转换

```mermaid
stateDiagram-v2
  [*] --> Ready
  Ready --> Posting: 用户发送且原条件满足
  Posting --> Running: 原提交受理或正文事件
  Posting --> Unknown: 已提交且结果待核对
  Posting --> Ready: 原请求明确拒绝
  Running --> Stopping: 原Stop受理
  Running --> Unknown: 读取中断且结果待核对
  Running --> Ready: 原结束快照
  Stopping --> Stopping: 原状态仍在收尾
  Stopping --> Ready: 原快照确认结束
  Stopping --> Unknown: 状态核对失败
  Unknown --> Running: 原快照仍在运行
  Unknown --> Stopping: 原停止仍待核对
  Unknown --> Ready: 原快照确认结束
```

Ready、Posting、Running、Stopping与Unknown为本文的显示摘要；业务字段及服务端状态继续沿原定义。结果未知期间的提交限制以原Hook为准。

### 写作正常业务时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant More as MoreNavigator
  participant View as WritingView
  participant Doc as WritingDocument
  participant App as App
  participant Chooser as StateChooser
  participant API as voiceApi
  User->>More: 更多中选择写作
  More->>View: 显示现有实例
  View->>Doc: 原文档状态与active
  Doc->>App: 恢复原会话与偏好
  App-->>Doc: 原当前心情展示
  Doc-->>View: chooser-view，当前文档身份
  User->>View: 点击心情入口
  View->>Doc: state与openChooserNonce
  Doc->>App: 透传原打开意图
  App->>Chooser: 消费原打开意图并展开
  Chooser-->>User: 页头返回可达，内容共同纵滚
  User->>Chooser: 点击原可选项
  Chooser->>App: 原反馈后提交选择
  App-->>User: 当前心情与原正文
  App->>API: savePreferences，当前选择
  API-->>App: 原保存成功
  App-->>User: 原保存反馈
```

### 写作异常与恢复时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant View as WritingView
  participant Chooser as StateChooser
  participant App as App
  participant API as voiceApi
  alt 选择已经提交且保存失败
    App->>API: 原savePreferences
    API--xApp: 保存失败
    App-->>User: 保留当前心情，原失败与重试
    User->>App: 点击原保存重试
    App->>API: 保存同一选择，核对当前会话
    API-->>App: 原保存结果
  else 用户在提交前返回更多
    User->>View: 返回更多
    View->>Chooser: active=false
    Chooser->>Chooser: 清理未执行选择回调
    View-->>User: 更多页，原稿与已选心情保留
  end
  Note over App,API: 已开始的原保存继续执行；过期响应按原会话和选择校验处理
```

### 写作显示状态转换

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Editing: 恢复已有选择
  Loading --> Choosing: 原恢复结果要求展开
  Editing --> Choosing: 用户点击心情
  Choosing --> Choosing: 原内容纵滚
  Choosing --> Saving: 原选择提交并返回正文
  Choosing --> More: 返回，清理未提交回调
  Saving --> Editing: 原保存成功
  Saving --> SaveError: 原保存失败，保留当前选择
  SaveError --> Saving: 重试同一选择
  Editing --> More: 返回更多
  More --> Editing: 原实例已有恢复结果
  More --> Loading: 原文档需要恢复
```

### 主题与可访问性规则

| 对象 | 当前规则 | 本轮状态 |
| --- | --- | --- |
| 默认主题 | 无有效存储时为system | 源码核对 |
| 用户选择 | light、dark、system | 原入口保持 |
| 有效主题 | 显式值或系统外观计算 | Web/Native按各来源投影 |
| 本地版本 | 原外观模块未定义业务revision字段 | 本轮新增字段数量为零 |
| 采用action-primary/text-on-action的按钮 | 当前白字与显式暗色操作底取样1.21:1 | 存在缺口，后续单独评估 |
| 弱文本与链接 | 当前亮色画布取样2.93:1与2.88:1 | 普通文本阈值存在缺口 |
| 点击、读屏与文字缩放 | 各平台实际组件检查 | 待验证 |

建议、未实现：在原色彩合同中评估暗色主按钮前景及弱文本/链接配色。应用代码和现有Token数值在本轮保持。页面用语保持用户任务与结果，技术字段只在本设计与来源表中使用。

## 验收条件

| 编号 | 条件 | 文档检查 | 设备或业务验收 |
| --- | --- | --- | --- |
| I-01 | 四类页面直接具有桌面与窄屏骨架 | 检查正文内SVG、图注与区域说明 | 本轮范围外 |
| I-02 | Chat停止收尾与结果未知分别表达 | 核对正常/异常时序和状态图 | 沿原专项资格 |
| I-03 | 心情选项即确认、取消和失败重试保持 | 核对写作三图与现行设计 | 触摸和软键盘待设备验证 |
| I-04 | 更多保持五项同层入口 | 核对原元数据与页面图 | 沿原专项资格 |
| I-05 | 当前值、建议与待验证分别标记 | 检查正文、图注、表格 | 配色建议尚未实现 |
| I-06 | 全部Mermaid图可以解析与渲染 | 记录实际工具结果 | 文档验证 |

范围取舍与具体命令归[本轮评审](../../exec/ui-guidelines-review-20261102.md)。

## 全应用界面适配（2026-12-18）

### 背景与问题

上文保存 11 月出版时的方案与取样。本节用于[全应用产品要求](../../prd/mobile-app/mobile-app.md#全应用界面与操作反馈2026-12-18)的设计评审。规范第 16 页列出弱文字、链接和深色主操作白字风险。当前实现还存在网页加载背景只读系统外观、主题写入未反馈失败、图片入口仅响应指针、文件目录选择依赖首次挂载、切换对象后迟到读取仍更新页面等问题。布局与设备测量单列在[执行记录](../../exec/kastention-ui-v31.md)。

### 目标与边界

沿原导航与保存流程改善可读性、键盘操作和恢复反馈。沿用权限、数据归属、网络协议、任务及队列所有者。网页布局通过现有组件样式实现，原生通过现有主题投影和控件属性实现。产品稿中的页面骨架定义栏目和滚动关系。原图、历史术语、前置任务的独立验证记录原样保存。

### 概念与规则

| 领域与依据 | 现状及方案比较 | 采用的操作、反馈和适用边界 |
| --- | --- | --- |
| 01 色彩与层级，3–9、16 页 | 逐页覆写会造成默认、悬停与原生投影分离。整体反相会影响导出和角色图形。 | 在 tokens.css 和 inkColors 中同步弱文字、次级文字、链接、状态和按钮前景。浅色文字用较深的暖棕或同色相反馈色，深色浅底操作用深墨。保留独立导出、品牌标记和图表色。按局部容器修正低透明度文字及焦点，原字号、圆角和纵向节奏由各组件保持。 |
| 02 框架，6、10、14 页 | 系统变化只更新订阅，根表单外观可能滞后。设置始终跳转 Dream 会丢失来源。 | Web ScreenFrame 读画布变量，initTheme 跟随系统时同步原生表单外观。StoryWorkspaceRouter 记录进入设置前的站内来源，设置间切换沿用同一来源，直达沿原默认。仅允许当前账户的稳定站内页面和业务定位，清除一次性动作、草稿和敏感查询参数。账户切换或退出即清除来源。原生由 MoreNavigator 和宿主处理返回、键盘及安全区。 |
| 03 对话，8、11、15 页 | 输入、历史、任务及插件回执分别拥有状态。重新挂载会丢失输入。 | AIInputDock 保留专用容器，附件展开项按可用宽度排列，上传失败就地播报。历史搜索在短屏可滚动，焦点在输入区可辨。插件读取错误与确实未安装分开反馈。按上文 Chat 三图和移动恢复专项核对收尾、断流、旧确认和重开，主对话、侧会话、Dream 共用阅读。 |
| 04 写作，5、8、12 页 | 旧示意有横线，现行写作稿使用纯色。评论用固定深色且图标缺名称。 | 保留纯色纸面和现有输入行框。CommentGroupCard 以声部色点缀，正文按主题显示。切换、星标、负反馈、收起和发送均可辨，保留实际操作与焦点。心情、关联对话和保存沿[写作设计](writing-mobile-layout.md)。 |
| 05 时间线与日历，8–10、15 页 | 图片卡只有点击，查看层重复实现关闭。登录读取失败会进入本地路径。 | TimelineCard 有图片或报告时提供按钮，普通日期静态。图片查看复用 Modal 的焦点及关闭，宽屏图文并排、短屏内部纵滚。CalendarPopup 按账户和时区隔离日记清单，失败保留同源快照及重读，游客沿原本地入口。选中记录只接受当前日期、页签、账户、实例的最后一次请求。 |
| 06 回顾，9、13 页 | 详情以细小圆点作为完整按钮，窄屏章节缺文字。 | ReflectionBlogPage 展示轻量标记，扩大实际命中区、标明目标和当前位置，补齐方向与关闭名称。保留键盘手柄和原生可调语义、三档吸附、独立阅读、同日重分析与仅保存重试。时间线和回顾共用。 |
| 07 卡片结构，3、7、9 页 | 启动条目显示预览，朗读提示编辑。 | DeckManagerPanels 与 DeckLaunchScreen 按实际预览操作命名，保留系统只读、列表位置和维护版本差异。对话试用载入草稿，网页 Dream 携目标示例沿 previewDreamLaunch.start 进入执行页，无目标沿 onChatWithDeck，原生隐藏 Dream 类型。功能名按[现行规则](../../prd/kastention/kastention.md#当前功能名称)。 |
| 08 更多与设置，9、10、14 页 | 统一换成普通行会丢失用途提示。网页设置忽略保存异常，部分页签无法键盘进入。 | MoreNavigationContent 保留五个同层入口与用途卡片。常规外观先写本机，失败停止账户更新。账户保存失败保留本机值，原地重试同一值。网页与原生常规设置按意图顺序写入，迟到结果不覆盖新选择，账户切换时丢弃旧意图。侧栏与更多沿本机切换，失败原地反馈。工作台和卡片结构页签用左右方向键循环、Home 和 End 移动焦点，Enter 和空格激活。连接器目录使用分隔行，保留多操作服务卡。资源返回原条目，条目消失时回到当前列表。 |
| 09 文件，7、9、10 页 | 目录控件按需挂载，首次副作用可能找不到输入。读取错误与空目录重叠。 | FileSidebar 随输入挂载设置目录属性。明确上传、下载、展开和关闭名称，宽度受可用空间限制。按对话及路径核对读取，切换后隔离树、选中对象和上传提示。访问权限失效即清除原目录显示。刷新失败保留同目录内容，重试只读。 |
| 10 登录与启动，4、6、8 页 | 固定浅色遮罩、卡片宽度加内边距和垂直居中使短屏易裁切。 | App 与 AuthEntry 用主题背景、边框盒、可滚动区域和可见焦点。切换表单和授权取消沿原逻辑。迁移询问保持两个原选项和原提交条件，长文可滚动，进行中不重复提交。 |
| 11 工作台，3、8、15 页 | 错误边框引用缺失变量，控件自有样式会丢失焦点。 | StoryWorkspaceDreamPage 使用已注册危险色和焦点边界。项目、分集、角色、场景、产物、审核与执行降级按[工作台合同](../story-workspace/README.md)处理。只读重入保留既有会话，无新增业务确认。 |
| 12 分享，5、9、10 页 | 单行长地址难以完整阅读，列表刷新会清除其他行的待核实状态。 | 外链管理及分享弹窗允许地址换行、选取和完整复制。菜单按标题命名。useExternalLinks 仅按同账户、同记录清理已核实状态，筛选和其他行刷新保持原限制，保留请求键与显式刷新，不泄露私有工具或附件。 |
| 13 定时与活动，8–10、15 页 | 任务详情可能接收旧任务，空的下次执行时间回落到旧值。原模型失效时替换为默认值会改变用户选择。 | ScheduledTaskDetailSidebar 显示匹配任务、规则时区及最新计划，明确空值优先。关闭回原触发控件。入口随弹层卸载时回到对应打开按钮，跳转对话时由目标页管理焦点。CalendarPopup 保持原草稿，目录失败可重读，失效或缺失的模型要求用户显式选择，目录为空可再次读取。按原版本保存。 |
| 14 时钟与诊断，3、6、16 页 | 演示中点脸切换与应用屏保整屏关闭冲突。 | 保留[启动专项](mobile-startup-interaction.md)与[恢复专项](mobile-recovery-interaction.md)的手势，沿 v4.2 离散跳针、发丝、表情、回前台对时和减少动态。诊断刷新只读。锁屏任务卡沿现有 v4.2 图形与点卡进入原对话的路径。 |

### 页面组织和跨模块约束

桌面侧栏保留导航和账户，正文、文件、活动与侧会话各有滚动区域。窄屏网页的更多菜单使用原弹层，原生三个主栏目保留挂载。输入所在宿主处理键盘与底部可用高度，原生内嵌写作、草图、输入、工具结果、图表和导出文档沿原消息协议。原生长名称在必要时视觉省略并提供完整朗读名。网页焦点样式作用于具体表单、按钮或承载组，不覆盖富文本选择和图表内容。字重、间距和边框取自当前控制对象，操作与装饰分开着色。

### 正常业务时序

```mermaid
sequenceDiagram
  actor U as 用户
  participant R as StoryWorkspaceRouter
  participant S as StoryWorkspaceSettingsPage
  participant T as theme
  participant A as /api/system-config
  participant C as CalendarPopup
  participant E as App
  participant V as voiceApi
  U->>R: 从写作打开设置
  R->>S: 记录原业务页，显示设置
  U->>S: 选择跟随系统
  S->>T: setThemeMode(system)
  T-->>S: 已写入本机并刷新外观
  S->>A: PUT 选定外观
  A-->>S: 当前请求保存成功
  U->>S: 返回应用
  S->>R: 返回进入前的写作页
  U->>C: 选择日期和日记
  C->>V: getSession 读取所选记录
  V-->>C: 返回记录
  C->>E: 当前选择仍匹配，加载记录并关闭日历
  E-->>U: 正文与心情，关联对话等待明确点击
```

### 异常与恢复时序

```mermaid
sequenceDiagram
  actor U as 用户
  participant S as AppearanceThemeSetting
  participant T as theme
  participant A as /api/system-config
  participant F as FileSidebar
  participant W as workspaceFilesApi
  participant C as CalendarPopup
  participant V as voiceApi
  U->>S: 选择外观
  alt 本机保存失败
    S->>T: setThemeMode
    T--xS: 存储拒绝
    S-->>U: 保留原外观并提示，再次选择
  else 本机生效，账户未确认
    S->>A: PUT 当前选择
    A--xS: 网络失败或非成功响应
    S-->>U: 保留本机外观，提示账户未确认
    U->>S: 再次选择后保存
  end
  U->>F: 刷新当前目录
  F->>W: readWorkspaceFileTree(sessionId)
  alt 认证或权限失效、工作区消失或停用
    W--xF: 当前会话不可访问
    F-->>U: 清除失效树和选择，显示原因
  else 暂时断网
    W--xF: 读取失败
    F-->>U: 同会话目录已有内容与重试
    U->>F: 重试读取
    F->>W: readWorkspaceFileTree(sessionId)
    W-->>F: 整棵树，按当前会话及路径投影
  end
  U->>C: 依次打开日记甲、乙
  C->>V: 两次读取
  V-->>C: 乙先返回
  C-->>U: 仅装载乙
  V-->>C: 甲迟到，丢弃
```

### 业务状态转换

```mermaid
stateDiagram-v2
  [*] --> Reading
  Reading --> Showing: 匹配当前对象
  Reading --> ReadError: 当前读取失败
  ReadError --> Reading: 重试读取
  Showing --> Reading: 刷新保留同源内容
  Showing --> Preview: 主动打开详情
  Preview --> Showing: 关闭并恢复原焦点
  Showing --> Local: 本机应用成功
  Showing --> LocalError: 本机保存失败
  LocalError --> Showing: 保留原值
  Local --> Saving: 设置请求已发出
  Saving --> Showing: 对应保存成功
  Saving --> Unconfirmed: 结果未确认
  Unconfirmed --> Saving: 外观再次选择
  Reading --> Reading: 旧请求返回时忽略
  Showing --> [*]: 退出账户
```

### 单条外部链接的操作与恢复

```mermaid
sequenceDiagram
  actor U as 用户
  participant S as ExternalLinksSettings
  participant H as useExternalLinks
  participant A as 分享服务
  U->>S: 在共享设置的访问范围选择使链接失效
  S->>H: 当前记录与请求键
  H->>A: 撤销这条链接
  alt 确认失效
    A-->>H: 当前记录已失效
    H-->>S: 更新该行与数量
  else 明确拒绝
    A--xH: 失败原因
    H-->>U: 保留原状态，重试沿用原请求键
  else 响应中断
    A--xH: 结果未知
    H-->>S: 限制本条操作，保留其他行
    U->>S: 主动刷新
    S->>H: refreshShare
    H->>A: getExternalShare(id)
    A-->>H: 当前单条状态 active 或 revoked
    H-->>S: 确认后更新该条并刷新列表，列表缺项不解除待核实
  end
```

```mermaid
stateDiagram-v2
  [*] --> Active
  Active --> Revoking: 选择使链接失效直接提交
  Revoking --> Active: 明确拒绝并显示原因
  Revoking --> Revoked: 确认失效后更新计数
  Revoking --> Pending: 结果未确认
  Pending --> Pending: 切换筛选或语言、处理其他行
  Pending --> Revoked: 主动核对确认失效
  Pending --> Active: 主动核对确认可用
  Pending --> [*]: 切换账户清除本地记录
  Revoked --> [*]
```

### 验收矩阵

| 对象 | 正常旅程 | 失败和恢复 | 适用平台 |
| --- | --- | --- | --- |
| 主题、导航、账户 | 启动、登录、从业务页切换、返回、重开 | 本机拒绝、账户写入失败、切换系统外观、取消授权、重新登录 | 桌面、窄屏、原生 |
| 写作、日历、时间线、回顾 | 编辑保存、查看详情、切换章节、返回原位 | 乱序、空态、列表重读、保存重试、停止后核对 | 网页、原生及写作文档 |
| 对话、任务、文件 | 附件、增量、确认、停止、查看目录与活动、续发 | 切会话、断流、目录失败、模型失效、关页重开、零重复写入 | 网页、原生 |
| 资源、卡片结构和分享 | 预览试用、编辑版本、管理资源、复制与撤销 | 版本冲突、权限拒绝、长地址及多条待核实 | 网页、原生和公开阅读 |
| 工作台 | 重入项目、选择分集、读取和审核、返回 | 缺失内容、绑定冲突、保留原始输入 | 网页 |
| 角色与系统反馈 | 闲置、关闭、返回原对话 | 后台跳时、减少动态、启动失败及诊断 | 已接入的原生宿主 |

以上是设计条件。验收须分别保留真实渲染、按键、辅助功能、持久化与用户再次进入的结果。独立评审和状态登记见执行记录。

### 指定页面的尺寸与交互补充

对话首页的工具选择和历史共用列宽。按窗口宽度压缩全部工具会忽略活动栏与写作分栏。采用输入容器实宽，窄列先收短次要名称，必要时换行，保留发送和停止。历史与 Dream 面板各有可读高度与独立滚动，短屏外层可纵滚，分页事件继续由列表触发。页签按方向键移动焦点，显式激活后展示对应面板。删除入口支持悬停、键盘和触摸，确认沿原操作。ActivitySidebar 在可并排的区域保留侧栏，空间不足时沿用原模态及焦点恢复。标题、筛选与滚动正文分开，菜单限制在可用高度内。

DeckLaunchPanel 原标签和标题相同，保留一个主标题及其用途，下方搜索、快捷项与分组入口沿原顺序。返回预览时恢复检索、筛选、列表位置和触发项。DeckEditorModal 窄屏先展现身份和版本，再展现实际提交进度、历史与关闭。页签移焦调用相同的键盘处理。保留版本差异和草稿修订，系统卡权限保持。短屏允许滚动到内容和操作，键盘焦点不被页头覆盖。

更多只调整 StoryWorkspaceSidebar 的窄屏 Modal。标题关闭区固定，五项和账户共用一个滚动区，内层不压缩卡片，焦点边界保留空隙。写作网页返回、标题与心情分列，长名称约束在所属列，原生内嵌页不增加页头。ReflectionBlogPage 使用轻纸面返回与标题，保留来源、章节、保存失败和重试，移除厚阴影。验收按 320、390、横屏和桌面分栏覆盖实际可用空间、长名称、字体缩放、键盘和页面重入。

### 异步操作、遮罩与返回

- 外观由用户所选模式和系统外观决定。显式浅色或深色保持对应纸面、文字和操作色。仅在跟随系统时应用媒体查询。按三种模式及两种系统外观交叉检查切换与重入。
- 从 Dream 未选择执行记录的页面进入设置时保留卡片结构选择，已选执行记录时保留该记录。打开分享来源前保存当前日记。保存或读取期间若账户、页面或日记内容变化，放弃旧请求的页面切换和内容载入。
- 版本预览打开后，焦点留在预览。Esc 先关闭预览，返回提交入口并保留编辑器、历史和草稿。提交中保留说明，禁止重复提交和关闭。提交成功或冲突重读后若原入口不可用，焦点回到版本记录。用户已选择其他控件时保留当前焦点。失败后沿原差异处理或重试。
- 文件删除成功即从当前列表移除对应路径及其下级条目，废弃删除前发出的读取。后续刷新失败保留已更新列表，重试刷新只读取目录。日记删除完成时仅在同一账户仍展示该记录的情况下解除关联。
- 首次导入在当前账户和当前页面内保留已接收的回执。完成标记保存失败时禁用跳过，重试沿用原回执。清理范围限于提交前记录的清单中值未发生变化的项。刷新页面或更换账户后由服务端完成状态重新判断，本地回执仅保留于本次弹窗。

```mermaid
sequenceDiagram
  actor U as 用户
  participant A as App
  participant V as voiceApi
  U->>A: 选择导入或跳过
  opt 选择导入
    A->>V: importLocalData
    V-->>A: 成功并返回统计
  end
  A->>V: markFirstLoginCompleted
  V-->>A: 已记录
  A-->>U: 清理未变化的导入项并关闭询问
```

```mermaid
sequenceDiagram
  actor U as 用户
  participant A as App
  participant V as voiceApi
  U->>A: 导入
  A->>V: importLocalData
  alt 导入失败
    V-->>A: 失败
    A-->>U: 保留本机内容与原操作
  else 已收到统计
    V-->>A: 导入统计
    A->>V: markFirstLoginCompleted
    V-->>A: 状态保存失败
    A-->>U: 保留回执并显示重试保存状态
    U->>A: 重试保存状态
    A->>V: markFirstLoginCompleted
    V-->>A: 保存结果
    alt 账户已变更
      A->>A: 丢弃迟到结果
    else 当前账户保存成功
      A-->>U: 清理未变化项并显示统计
    else 保存失败
      A-->>U: 继续保留回执和重试入口
    end
  end
```

```mermaid
stateDiagram-v2
  [*] --> Choice
  Choice --> Importing: 导入
  Importing --> Choice: 导入失败
  Choice --> Skipping: 跳过
  Skipping --> Choice: 保存失败
  Skipping --> Closed: 跳过成功
  Importing --> Marking: 收到统计
  Marking --> RetryMark: 状态保存失败
  RetryMark --> Marking: 仅重试保存
  Marking --> Closed: 已记录
  Choice --> Closed: 账户变更
  Importing --> Closed: 账户变更
  Skipping --> Closed: 账户变更
  RetryMark --> Closed: 账户变更
  Marking --> Closed: 账户变更
  Closed --> [*]
```

### 同一入口的跨尺寸与反馈

| 问题与依据 | 选择与边界 | 验收条件 |
| --- | --- | --- |
| 桌面折叠栏的宽度可能覆盖窄屏底栏。活动层与底栏重叠。第 6、10、11、14 页 | 仅在宽屏运用折叠宽度，保留桌面偏好。全屏活动打开时让已停用的底栏退出绘制，先关筛选和搜索，再关活动。写作返回更多按一次请求消费。移动浏览器横屏仍显示返回时，打开同一页，保持标题和关闭入口可见。重新挂载和换号清掉打开状态。 | 桌面折叠后缩至 320，四项入口可见，活动尾项可操作。返回宽屏还原折叠。写作经更多到设置再返回，保留正文并直接可编辑。 |
| 写作工具条手动保存和语音登录提醒使用固定白字，旧保存回执会改写新记录标识。第 4、8、9、12、16 页 | 复用 Toast 主题纸面与反色前景。成功以 status 朗读，失败或需登录用 alert。只允许当前账户和当前日记的保存回执显示，沿用原记录标识和自动保存。 | 同一日记保存失败后保留正文，原操作可重试。登录后从含正文或用户组件的日记新建时，保存成功且当前记录、编辑器、账户和内容一致才打开空稿。写入中重复点击沿用同一请求，继续编辑则保留新内容并提示再次新建。切换日记或账户后旧回执不改变归属。 |
| 主聊天与分享页复制按钮仅显示图标，系统剪贴板不可用时反馈缺失。第 8、9、15、16 页 | 复制成功沿用原勾选和可朗读反馈。失败在原位提示，允许用户重试。结果按本次操作归属，旧回执不得覆盖新结果，保持图表复制、导出、工具与原生系统操作的原权限。 | 主聊、侧会话、工作台和公开快照均核对成功、无权限、无剪贴板与恢复。图表及导出尺寸沿原专项，正文无用户操作时不写入系统。 |

```mermaid
sequenceDiagram
  actor U as 用户
  participant A as App
  participant S as useSessionLifecycle
  participant V as voiceApi
  U->>A: 手动保存或在有正文或用户组件时新建
  A->>S: handleSaveToday 或 handleNewSession
  S->>S: 记录日记、编辑器、账户和提交内容
  S->>V: saveSession
  V-->>S: 写入回执
  alt 手动保存并且内容一致
    S-->>A: 原日记标识
    A-->>U: 同账户同日记显示已保存
  else 新建并且内容一致
    S-->>A: 载入新日记
    A-->>U: 展示空白编辑区
  end
```

```mermaid
sequenceDiagram
  actor U as 用户
  participant A as App
  participant S as useSessionLifecycle
  U->>A: 手动保存或新建
  A->>S: 请求保存当前日记
  alt 当前日记写入失败
    S-->>A: 保存失败
    A-->>U: 提示失败并保留原稿
    U->>A: 通过原按钮重试
    A->>S: 保存当前内容
  else 新建过程中继续编辑
    S-->>A: 当前内容有更新
    A-->>U: 保留更新后的正文并提示再次新建
  else 切换日记或账户
    U->>A: 打开另一日记或账户
    S-->>A: 旧保存回执
    A->>A: 保留当前日记和选择
  end
```

```mermaid
stateDiagram-v2
  [*] --> Editing
  Editing --> Saving: 手动保存或新建前保存
  Saving --> Editing: 新建前保存成功且正文一致，打开空稿
  Saving --> Editing: 内容有更新，保留当前日记
  Saving --> Saved: 当前日记手动保存成功
  Saving --> Failed: 当前日记保存失败
  Failed --> Saving: 重试
  Saved --> Editing: 继续编辑
  Saving --> Editing: 切换日记或账户
```

### 文件、终端与短屏阅读

文件附件沿用户与助手的左右位置，使用与原生附件一致的纸面、主次文字及明确的下载入口。扩展名和类型限于消息宽度。第 4、7、16 页的前景须按所在背景选择，终端在所有主题下使用深底，标题、复制、命令与成功或失败信息沿深底可读的专用前景。正文、普通工具卡与图片下载按钮分别保持各自样式。按 Web 消息列表、原生工具详情与导出图的相同结果逐一检查。

回顾窄屏详情在 45% 档分成两块固定半高区域会挤占正文。采用描述与相关笔记区域连续纵滚，保留上方手柄、关闭、底部播放器和三档调节。宽屏保持原有分栏。按第 13 页在 320 × 460 及放大字号时，检查每一档均能从首段读到末尾，关闭后回到原列表位置。

运行版本由版本记录中的“选择运行版本”打开，沿用原选择和确认步骤。焦点限制在当前选择弹窗。Esc 或取消只回到版本记录的原入口。写入期间禁止重复提交和关闭，失败保留选择并可重试。窄屏版本记录覆盖表单时，隐藏区域退出键盘次序，关闭后回到版本记录按钮。桌面并排时保留原编辑能力。冲突重读后仅保留仍可选的版本。权限变化或版本下架时显示冲突，要求重新选择可用项。系统卡保持只读，已提交的选择从下一次运行生效。按第 8、10、16 页检查层级、键盘、拒绝与返回。

### 焦点与异步切换

外层编辑区原先只声明弹窗角色，背景仍能获得焦点。改用与运行版本相同的浏览器模态机制，保留编辑页头、窄屏独占、桌面尺寸和原背景点击行为。打开先读标题，Tab 在当前层移动，关闭回原编辑、创建或行菜单按钮。跳转到其他页面时由目标页安排焦点。键盘退出每次只关最上层，依次处理版本弹窗、版本记录、编辑。准备、提交与写后重读期间保持原锁定。系统卡只读。按第 8、10、16 页从预览、工作管理和创建三个入口分别核对。

聊天记录删除仅影响请求所属账户与目标记录。成功后校正历史、搜索和活动列表。删除回执到达时，当前仍为被删对话才清理其活动视图。已经切到其他对话时保留该对话的消息、输入与排队项。失败在原记录提示并提供同一删除操作，重试由用户触发。按第 9、11、15 页覆盖延迟删除、切换、失败、返回与分页。

原生未登录和恢复失败页面的原入口放在安全区域内，短屏可纵滚。登录、重试、重新登录、诊断共用可触及的控件尺寸，保留原登录、取消和账户恢复路径。按第 6、8、15、16 页核对短横屏、大字与读屏。

写作跳转来自编辑工具结果、关联对话返回和原生分享来源。按第 10、12、15 页处理并发。沿用原消息与授权接口，打开其他日记前保存当前内容。离开页面、切换账户或发出后一次请求后，旧读取不能切换日记或抢回焦点。原页在读取中继续编辑或更换日记时保留当前稿。写入失败、目标失效或快照已改变时提供可读提示，允许通过原入口重试。读取返回标识需与请求一致，焦点仅移至已载入日记中的目标。已处在目标日记时保持本机内容。

工作管理的关联对话以本次打开和卡片结构为界。关闭、重开或切换后，旧分页及删除回执不改变当前列表、错误和删除资格。沿用原确认、权限与分页。创建菜单仅以触发按钮及本菜单为范围，点击外部关闭，Esc 回触发按钮。关联对话与编辑层各自限定焦点和返回。回顾特质详情只展示一次依据，同时用可读名称说明置信度，保留当前量表和关联笔记区域。原生首次写作定位请求在同一账户的初始日记读取完成后处理，等待读取期间只保留最新请求。

首页输入在创建对话或发起 Dream 得到明确接收前保留恢复能力。缺少可用选择、附件不支持或创建失败时保留完整原文与附件，展示原提示，用户修正后主动重试。保留发送期间的后续编辑。已经创建且完成交接后沿用既有排队、停止和恢复机制，不重发历史请求。

原生回顾保留三个档位。根据实测标题、底栏与可用字号给正文保留滚动空间，横竖屏重排时保持同一结果的阅读位置。空间不足时允许向下滚到阅读区，关闭后仍可回到结果列表。相关笔记沿用占位说明，桌面右栏、窄屏和原生正文末尾只需一行标题和一条本地化说明。第 9、13、16 页对应的验收包括初次等待与静态占位的区别、放大后阅读末行、标题与说明的对比度。

#### 正常打开和返回

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as DeckManager
    participant M as DeckManagerDialog
    participant C as ChatView
    participant W as App
    participant S as useSessionLifecycle
    U->>D: 在工作管理行打开关联对话
    D->>M: 显示所选卡片结构的列表并聚焦标题
    M-->>U: 当前列表、分页和已有操作
    U->>M: 关闭当前层
    M-->>U: 焦点回到来源行
    U->>C: 打开对话并选择已完成的写作结果
    C->>W: editor:jump-to-cell 携带日记和段落
    W->>S: 等待初始化并取得当前稿
    alt 跨日记
        W->>S: 确认当前稿已保存
        S-->>W: 保存完成且内容保持
        W->>W: getSession 读取指定日记
        W->>S: loadPersistedEditorSession 载入匹配的记录
    else 同一日记
        W->>W: 保留当前编辑内容
    end
    W-->>U: 在写作页定位仍存在的目标段落
```

#### 请求失败与切换期间的恢复

```mermaid
sequenceDiagram
    actor U as 用户
    participant C as ChatView
    participant D as AIInputDock
    participant L as useExternalLinks
    participant W as App
    U->>D: 在首页填写首条消息
    D->>C: 提交当前输入和附件
    alt 创建被拒绝或附件不支持
        C-->>D: 保留当前输入及附件并给出提示
        U->>D: 修正后再次发送
        D->>C: 提交修正后的输入
    else Dream 已接收但页面未打开
        C-->>U: 提供已接收任务的工作台入口
        U->>C: 打开原任务
    end
    U->>L: 从共享设置查看原内容
    L->>W: 传入来源和本次请求的有效条件
    alt 账户或列表切换
        L-->>W: 原请求失效
        W-->>U: 保留当前页面
    else 保存失败或目标不匹配
        W-->>U: 保留当前日记并提示打开失败
        U->>L: 通过原入口重新打开
    else 本次请求有效且正文未变化
        W-->>U: 进入目标日记
    end
```

#### 写作目标的生命周期

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Waiting: 收到定位请求
    Waiting --> Waiting: 新请求替换待处理目标
    Waiting --> Saving: 初始化就绪且跨日记
    Waiting --> Locating: 同一日记保留原稿
    Saving --> Reading: 当前稿已保存
    Saving --> Retained: 保存失败或编辑继续
    Reading --> Retained: 读取失败或标识与正文校验失败
    Reading --> Locating: 日记匹配且原稿未变
    Locating --> Ready: 已定位或目标段落已移除
    Retained --> Waiting: 用户重试
    Saving --> Waiting: 收到更新目标
    Reading --> Waiting: 收到更新目标
    Locating --> Waiting: 收到更新目标
    Waiting --> Ready: 离页或换号
    Saving --> Ready: 离页或换号
    Reading --> Ready: 离页或换号
    Locating --> Ready: 离页或换号
```

保存或读取中若原日记已经换成另一篇，旧请求结束，保持用户当前选择。外链来源离开列表、换号、刷新或再次选择后，已失效的回执不再触发跳转和错误提示。原生先读取来源日记与文本段落，再将目标交给原有写作文档。文档的派发回执仅表示已接到定位请求。页面打开、正文一致和焦点落点分别验收。

### 原生首页的标题与操作

**背景与问题**　用户提供的 iOS 截图中，应用品牌、栏目小字与页面标题连续重复。原生首页套用了预览封面的上下留白，说明末尾靠近悬浮诊断按钮。网页已经合并标题，原生的 `Business` 与 `DeckLaunchScreen` 分别输出标题。

**目标与边界**　按第 3、5–9、16 页让用户先识别页面，再直接检索或创建。保留应用的安全区、键盘处理、对话工具栏、侧聊关闭、底部三栏目、系统项只读及独立诊断窗口。品牌页头沿用命名稿的英文名称，卡片结构页使用中英文业务标题，应用名称继续由 `ScreenFrame` 提供。

**概念与规则**　单纯缩小字号仍会重复朗读。选用与桌面相同的单标题和操作顺序。原生只在对话显示应用工具栏，卡片结构首页、预览与工作管理各自提供标题或返回。首页用短句说明预览和草稿位置，随后显示带焦点边界的搜索框。刷新和创建右对齐，按内容宽度整体换行。设置矢量图标跟在“已安装”标题后，独立于快捷横滚区，避免与右侧浮动入口争用位置。按钮有操作名称、按下反馈和至少 44 × 44 的触摸区域。创建与刷新沿原忙碌条件禁止重复操作。

```mermaid
sequenceDiagram
    actor U as 用户
    participant B as Business
    participant D as DeckManager
    participant H as DeckLaunchScreen
    U->>B: 选择卡片结构栏目
    B->>D: 显示目录
    D->>H: 提供当前可用记录与操作
    H-->>U: 一个标题、用途、搜索与分组
    U->>H: 检索并打开预览
    H-->>U: 显示选中记录与返回入口
    U->>H: 返回列表
    H-->>U: 保留查询、筛选和纵向位置
    U->>H: 选择已安装旁的设置
    H->>D: onOpenSettings
    D-->>U: 工作管理及原返回入口
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant H as DeckLaunchScreen
    participant D as DeckManager
    participant B as Business
    U->>H: 刷新或创建
    H->>D: 提交当前操作
    alt 刷新失败
        D->>B: onRefresh
        B-->>D: 读取失败
        D-->>U: 显示错误并保留可用列表
        U->>H: 再次刷新
        H->>D: onRefresh
        D-->>U: 刷新结果
    else 创建被拒绝
        D-->>U: 原位置显示失败
        U->>H: 再次创建
        H->>D: onCreateDeck
        D-->>U: 创建且目录更新成功后打开编辑
    end
```

```mermaid
stateDiagram-v2
    [*] --> Home
    Home --> Preview: 选择快捷项或列表记录
    Preview --> Home: 返回
    Home --> Work: 打开设置
    Work --> Home: 返回应用
    Home --> Refreshing: 刷新
    Refreshing --> Home: 更新完成或保留记录并提示失败
    Home --> Creating: 创建
    Creating --> Home: 创建被拒绝
    Creating --> Editor: 已创建并读到新记录
    Editor --> Home: 关闭
```

**验收**　英文和中文在 320 宽短屏、常规手机和横屏分别检查。默认字号下标题和操作并列，搜索前没有重复品牌行或预览留白。放大文字不截断，触摸区不重叠。检查三种外观、软键盘、空列表、刷新失败、创建、系统项只读、预览返回、工作管理、对话和侧聊。iOS 另核对诊断入口默认位置、拖动与读屏。

### 原生端手势与返回顺序

**背景与问题**　原生应用保留多栏目的页面实例。原有 Android 返回监听分散，报告、外链分类与诊断覆盖层可能被父页抢先处理。iOS 使用独立的 React Native 根视图，应用业务栈由页面维护。

**目标与边界**　依据规范第 6、10、15、16 页，手势与已有按钮执行相同返回动作，保留输入、列表定位和在途任务。不会通过返回自动批准权限、提交内容、取消生成或关闭应用。原生弹窗沿用各自的关闭条件。系统授权、系统选取器和确认框由系统处理。

**概念与规则**　全屏横滑会与代码横滚、编辑器选字和列表手势冲突；全局返回事件还会命中保留的隐藏页面。采用局部 NativeBackView，iOS 在页面左缘通过 UIKit 单指平移识别器于松手时交付一次，Android 沿用系统返回和 Modal 的 onRequestClose，保留宿主键盘避让。页面变更或停用时撤销本次识别。手势不在界面上方增加透明拦截区。原有按钮保持可用。

**平台处理**　iOS 的 `InkEdgeBack` 使用本页内容坐标，包含横屏安全区内的页面和独立窗口。起点位于左侧 24 点内，向右位移超过纵向绝对位移的 1.5 倍时开始识别，取消这次触摸的按钮按压。常规滑动达到页宽的 24%，距离下限 64 点、上限 104 点。快速滑动至少 44 点且松手速度达到每秒 650 点。回撤超过 16 点、页面尺寸改变、应用离开前台或起点被覆盖时取消。这些数值为当前实现参数，需在设备上测量。页面局部序号隔离迟到事件，文件路径和业务标识留在页面内。

**操作冲突**　滑块、文字选择和草图画布优先处理原手势。侧聊下拉与 Android 返回先交给当前编辑器或面板。卡片编辑器有未保存字段、失败草稿、在途保存或版本说明时保留对应编辑层。回顾配置变更或保存中保留表单。用户可继续使用显式关闭、保存和重试操作。

| 当前位置 | 一次有效返回 |
| --- | --- |
| 关于里的诊断、关于、设置菜单、更多 | 依次回关于、设置、更多、打开更多的栏目 |
| 工作台资源详情、Notion 文件 | 文件回技能，技能与来源回概览，概览回资源列表，工作台回设置 |
| 外部链接分类 | 回外部链接首页；授权与设置浮层先在本层处理 |
| 写作、时间线、回顾 | 报告先回来源列表，一级业务页回更多。保留写作状态和报告生成任务 |
| 卡片结构 | 预览回原列表，工作管理回首页，编辑和版本层沿用各自关闭与提交保护 |
| 对话 | 搜索先回活动，文件预览关闭后回来源。工作区子目录回父目录，根目录关闭。分享预览回选项，下载期间保留预览。侧会话沿用原清理逻辑与草稿保护 |
| 顶层页面、覆盖状态 | 主对话和卡片结构首页无上级；屏保、弹窗和独立诊断窗口隔离下层 |

```mermaid
sequenceDiagram
    actor U as 用户
    participant OS as 原生系统
    participant V as NativeBackView
    participant P as 当前页面
    U->>OS: 从边缘滑动并松手或触发系统返回
    OS->>V: 当前可见层收到返回意图
    V->>P: 复用本层按钮的返回处理
    P-->>U: 显示来源页及保留的内容
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant OS as 原生系统
    participant V as NativeBackView
    participant P as 当前页面
    U->>OS: 开始滑动
    alt 取消、转向或切换页面
        OS-->>U: 保留当前页面
    else 原动作暂不可用
        OS->>V: 完成手势
        V->>P: 沿原操作判断离开条件
        P-->>U: 保持原提交或确认状态
        U->>P: 处理完成后再次返回
        P-->>U: 显示上一级
    end
```

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Tracking: 当前页边缘起手
    Tracking --> Idle: 短拖、反向、中断或换页
    Tracking --> Request: 有效右滑后松手
    Idle --> Request: Android 系统返回
    Request --> Idle: 原关闭条件阻止离开
    Request --> Parent: 返回一层
    Parent --> [*]
```

验收覆盖中英文、横竖屏、软键盘、返回按钮、读屏、纵向滚动、中部横滚、连续返回、手势中断、隐藏页、前后台切换、报告返回、写作重入、提交保护及原会话继续发送。iOS 实际边缘触摸、Android 系统返回、组件级回调和真实业务流程分别留证。

### 网页应用纸面与视口

**网页宿主**　App.web 由 ScreenFrame 承载。主内容脱离普通排版时，基于父级百分比的最小高度可归零。Web 根纸面采用当前动态视口最小高度，旧浏览器使用视口高度回退。保持正常内容可扩展，沿用原主题变量和系统外观监听。调整局限于应用外框，避免改变工具文档和嵌入页的滚动。原生继续使用安全区和现有高度。分别核对桌面及窄屏首次进入、切换系统外观、刷新后高度和页面滚动。

### 任务侧会话与工具提问

**背景与问题**　页面宽度无法代表工作台内可用宽度。390 像素下侧会话旁露出窄条主输入区，关闭按钮短边约 21 像素。工具提问多选失败后保留勾号与答案，浏览器辅助功能树缺少已选状态。

**目标与边界**　依第 6、8、10、11、15、16 页保留主区原稿、独立消息与原来的授权、拒绝和取消路径。原生端使用既有侧会话页面和返回手势。网页沿用现有面板，避免增加弹窗层级和额外确认。

**概念与规则**　ChatView 与 Dream 原聊天区按容器可用宽度排列主栏与侧栏。空间不足时原主栏保留挂载，退出排版和键盘顺序。侧栏占满原区，标题可收缩，关闭按钮保留至少 44 × 44 像素。关闭后恢复原区，保留其首轮启动失败提示。ChatView 仅移除任务参数，Dream 保留原面板导航。键盘用户可从关闭入口回到原焦点或当前主区，其他面板已取得焦点时保持该焦点。单独放大按钮仍会露出主栏残片，整页覆盖会遮住工作台的其他入口。

**侧会话刷新**　实测同一任务追加历史时重建输入区，旧任务的延迟响应会干扰新稿。按消息数重新挂载会释放编辑器，单独保留编辑器又会漏掉服务端的新消息。选择沿用 ChatPanel 的历史归并，按任务编号区分面板实例。外层关闭入口保留原焦点来源。首读成功后由当前面板按原节奏在可见且空闲时检查历史。同一时刻只启动一次空闲读取，发送、重连、停止和权限确认沿原流程执行。会话、轮次、重连或显式恢复已变化时，丢弃过期回执。核对历史、标题和工具状态后再显示结果。空闲时收到新的末条消息编号，再读取关联任务，连续相同的编号不触发额外任务请求。读取失败时保留上次已知内容。

原生提问的普通复选框、单选和多选使用同一选中值提供视觉与辅助状态。提交失败后恢复可编辑，继续使用原审批编号和已有答案。Web 的工具确认与原生读屏分别验收。核对宽屏、窄屏、面板缩放、浅暗外观、历史失败、发送、关闭、拒绝和失败后重试。

```mermaid
sequenceDiagram
    actor U as 用户
    participant H as ChatView 或 Dream
    participant S as TaskSessionSidebar
    participant C as ChatPanel
    U->>H: 打开任务
    H->>S: 交付任务对话编号，保留主区
    S->>C: 读取历史与状态后展示
    U->>C: 在侧栏输入并提交
    C-->>U: 显示该任务的回答
    U->>C: 输入下一条草稿
    C->>S: 空闲时读取同一任务的历史和状态
    S-->>C: 返回已保存的新回复
    C-->>U: 归并消息，保留输入和焦点
    U->>S: 关闭
    S->>H: 结束侧栏阅读
    H-->>U: 恢复原面板及主稿
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant S as TaskSessionSidebar
    participant D as ToolConfirmationDock
    participant A as 对话服务
    alt 读取任务失败
        S-->>U: 保留标题和关闭，提示重读
        U->>S: 重试
        S->>A: 读取原对话
        A-->>S: 返回历史和当前状态
    else 上一任务的回执迟到
        U->>S: 切到关联任务并输入
        A-->>S: 返回上一任务的历史
        S-->>U: 保留当前任务标题、消息和输入焦点
    else 提问提交失败
        D->>A: 交付本次选择和填写内容
        A-->>D: 提交失败
        D-->>U: 保留各项选中状态、输入并显示失败
        U->>D: 核对后重试
        D->>A: 再次提交原问题的答案
        A-->>D: 返回已处理结果
    end
```

```mermaid
stateDiagram-v2
    [*] --> Main
    Main --> Split: 打开且容纳两栏
    Main --> Side: 打开且仅容纳单栏
    Side --> Split: 工作区变宽
    Split --> Side: 工作区收窄
    Side --> Side: 归并同一任务的新消息或丢弃旧回执
    Split --> Split: 保留当前任务的编辑器和主稿
    Split --> Main: 关闭侧栏
    Side --> Main: 关闭侧栏
```

### 审阅工具栏与设置栏目

**背景与问题**　主容器裁切横向内容，页面宽度仍与窗口一致。故事、角色和场景管理的筛选文字逐字换行，排序与每页提示被截断。设置页直达链接仅改变选中样式，两行导航的当前位置可能均在可见区域之外。

**目标与边界**　按第 6–9、14–16 页检查实际子区域。保留原分页、搜索条件、审阅权限、设置路径和手动横滚。角色与场景携带运行编号进入的文件阶段继续走 Dream。独立原生入口延续原布局。

**概念与规则**　宽列沿用 [FE-003 旧稿](../../task/task_202c_frontend_data-table-components.md) 的搜索宽度。工具栏按可用宽度换行，窄列先放搜索，再放筛选与排序。筛选内容可在原页滚动范围内完整操作。批量栏和分页可换行，数据表横滚限于表格容器。缩小文字、隐藏分页说明会影响阅读。设置横向定位以当前选项与本行左右边界的差值为准。一级常规菜单标出工作分类，搜索态仅匹配已解析的当前子项。没有匹配时保留搜索结果。避免整页滚动定位抢走纵向位置和输入焦点。

```mermaid
sequenceDiagram
    actor U as 用户
    participant T as StoryWorkspaceToolbar
    participant L as 审阅列表
    participant S as StoryWorkspaceSettingsPage
    U->>T: 输入搜索词，筛选并排序
    T->>L: 应用条件并从第一页读取
    L-->>U: 展示结果、数量及翻页入口
    U->>L: 勾选待审项后取消批量操作
    L-->>U: 返回原查询及排序
    U->>S: 直达设置或切换工作子项
    S-->>U: 仅横移超出边界的相应栏目
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant L as 审阅列表
    participant S as StoryWorkspaceSettingsPage
    alt 请求失败
        L-->>U: 保留错误与查询条件
        U->>L: 调整条件重新读取
        L-->>U: 更新结果及分页
    else 搜索未命中当前设置
        S-->>U: 保留搜索焦点和匹配结果
        U->>S: 清除搜索词
        S-->>U: 显示原栏目并恢复当前项可见性
    end
```

```mermaid
stateDiagram-v2
    [*] --> Browse
    Browse --> Filter: 打开筛选
    Filter --> Browse: 收起并保留条件
    Browse --> Review: 勾选待审项
    Review --> Browse: 取消并恢复工具栏
    Browse --> Settings: 进入设置
    Settings --> Settings: 切换或调整宽度，定位当前项
```

**验收**　按 320、390 和宽屏检查三个列表。比较控件相对栏位的几何边界，验证搜索、计数、排序、分页和取消。逐条进入设置深链并切换两级栏目，核对选中项、键盘焦点与原纵向位置。

### 加载入口与来源恢复

**背景与问题**　时间线把加载入口叠在首条记录上。回顾详情替换滚动容器后丢失历史位置。卡片结构创建完成后仍需回读目录，回读异常与创建失败共用错误路径会引发重复操作。

**目标与边界**　按第 6、8–10、13、15、16 页处理占位、状态归属、返回和恢复。保持目录过滤、历史排序、登录身份、权限和服务接口。写作保存失败后经显式重试，重新读取同一篇日记核对正文与心情。原生刷新图形沿用对话重试图形，网页将该图形移入现有 Icons 库并保留原尺寸。

**概念与规则**　加载入口参与排版，虚拟记录、首次定位和滚动锚点采用同一正文起点。仅增加遮盖层级仍会盖住文字。回顾手动阅读记录来源，返回时恢复位置，网页恢复焦点，自动生成和新入口不沿用旧锚点。独立分析内容窗口由自身处理返回，内嵌选择沿再次分析窗口。卡片结构只在收到明确创建成功后进入读取阶段。将读取失败当成创建失败会重复写入。目录更新仅替换本次有效结果，失败消息在当前内容区呈现一次，服务、配置与目录各自恢复。

**原生时间线**　首次定位前，列表顶端的暂时偏移无法代表阅读位置。此时选择报告或切换栏目，暂停首次定位，保留原列表。返回可见列表后定位到最近记录。定位完成后，再用条目和偏移恢复阅读位置。限制保存时机可保留快速阅读和主动上滑分页。延时开放报告会增加等候时间，关闭滚动分页会改变原操作。验收分别覆盖首次定位前激活、正常阅读后返回、隐藏期间收到滚动结束事件、主动上滑和按钮加载。

```mermaid
sequenceDiagram
    actor U as 用户
    participant L as 时间线或回顾
    participant P as 报告
    alt 加载更早记录
        U->>L: 请求更早记录
        L->>L: 保留当前条目和偏移
        L-->>U: 补入记录并保持阅读位置
    else 阅读历史报告
        U->>L: 选择报告
        alt 原生时间线尚未定位
            L->>L: 暂停首次定位，保留最近记录为返回目标
        else 已有阅读位置
            L->>L: 记住来源条目和阅读位置
        end
        L->>P: 打开选中的报告
        U->>P: 返回按钮或系统手势
        P-->>L: 结束当前阅读
        L-->>U: 完成首次定位或恢复来源位置和可用焦点
    end
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as DeckManager
    participant A as 目录服务
    U->>D: 创建
    D->>A: 创建草稿
    alt 创建被拒
        A-->>D: 创建失败
        D-->>U: 显示失败，允许重新创建
    else 已经创建
        A-->>D: 返回新记录 ID
        D->>A: 读取目录
        A-->>D: 失败或暂缺该记录
        D-->>U: 已创建，重试读取
        U->>D: 重试
        D->>A: 仅读取目录
        A-->>D: 返回含原 ID 的列表
        D-->>U: 仍在当前入口时打开该条目
    end
```

```mermaid
stateDiagram-v2
    [*] --> List
    List --> Creating: 创建
    Creating --> List: 明确被拒
    Creating --> Reading: 取得草稿身份
    Reading --> RetryRead: 失败或暂缺新条目
    RetryRead --> Reading: 重试读取
    Reading --> Editing: 找到草稿且入口有效
    Reading --> List: 已切换入口
    Editing --> List: 显式关闭或允许返回
```

验收覆盖 320 宽、横屏、大字号、两种语言和外观，首行与加载入口无相交，回顾返回后可继续阅读，内容窗口退出不提交，目录错误原位重试，已成功创建的记录只写入一次。配置失败与目录恢复同时出现时，检查相应提示各自保留与消失。

### 端内工具结果的账户与返回

**背景与问题**　原生对话中的独立工具文档在初次接收状态后读取会话。浏览器投影发现其选择了浏览器登录路径，已登录用户看到重复登录提示。写作的独立文档已有本机会话选择规则。

**目标与边界**　桌面沿用网页会话。窄屏和原生对话沿用消息、工具区、输入区、键盘和返回布局。仅独立工具主文档接收宿主状态。保留既有账户验证、CSRF、工具授权、沙箱权限、对话归属及销毁回执。

**概念与规则**　原生宿主由既有回环地址校验与固定路径生成文档地址。按文档、对话、工具调用身份完成原有核对。发送前检查顶层窗口与完整地址，地址不同、带其他查询或位于子框时不交付。首条状态前设置只读的宿主类型标记，文档通过原会话接口读取账户。标记仅用于选择已有的会话读取方式，消息中禁止加入凭据。写作消息结构与工具消息独立，复用相同的来源限制。全局更换登录模式会影响网页或沙箱，单在测试夹具里初始化会掩盖原生宿主缺口，本次调整工具文档的消息交付与会话读取反馈。

```mermaid
sequenceDiagram
    actor U as 用户
    participant N as ToolResultSurface
    participant D as ToolResultDocument
    participant S as AuthProvider
    U->>N: 查看对话工具结果
    D-->>N: 就绪与文档编号
    N->>D: 核对主文档地址并交付宿主类型和状态
    D->>S: 读取当前会话
    S-->>D: 已登录账户
    D-->>U: 呈现原工具界面
    U->>N: 退出工具或切换对话
    N->>D: 关闭当前工具会话
    D-->>N: 返回匹配身份的销毁回执
```

```mermaid
sequenceDiagram
    participant N as ToolResultSurface
    participant D as ToolResultDocument
    participant S as AuthProvider
    alt 地址变化或子框
        N--xD: 中止状态交付
    else 合法主文档
        N->>D: 交付状态
        D->>S: 读取会话
        opt 服务暂时不可用或读取失败
            S-->>D: 显示会话读取失败与重试
            D->>S: 用户点击重试后在原位读取
        end
        alt 会话已失效
            S-->>D: 会话过期
            D-->>N: 通知登录失效
            N->>N: 沿用原登录恢复后重新打开
        else 会话有效
            S-->>D: 显示原工具结果
        end
    end
```

```mermaid
stateDiagram-v2
    [*] --> Waiting
    Waiting --> Reading: 主文档就绪且来源匹配
    Waiting --> Waiting: 来源不匹配
    Reading --> Retry: 会话读取失败
    Retry --> Reading: 用户在原位重试
    Reading --> Visible: 会话有效
    Reading --> Expired: 会话失效
    Expired --> Waiting: 重新登录并打开
    Visible --> Visible: 状态更新或工具操作被拒
    Visible --> Closing: 退出
    Closing --> [*]: 销毁完成
```

工具内容区单独呈现读取错误，点击重试复用文档内原有的会话恢复事件，读取期间仅显示等待状态。503 或网络异常不发登录失效、不发送消息、不执行工具。验收检查独立文档和原生宿主使用相同脚本，覆盖精确地址、子框拒绝、无凭据状态、503 后重试、会话失效、工具拒绝、草稿保持与销毁。普通浏览器、写作、图表和分享保持既有行为。

### 日历与账户切换

**背景与问题**　删除当前日记使编辑器创建空白记录。整个日历随笔记编号重建时，用户被带到任务栏，原页签的重试与空态不可见。另一窗口退出时角色读取仍会发起请求。

**目标与边界**　保留当前日期、页签、既有删除确认、错误和存活条目。桌面与窄屏写作共用此规则，端内写作文档复用同一编辑器。原生独立时间线保持既有读取方式。

**概念与规则**　按账户维护日历，打开时初始化日期和月份。整窗随记录重建会丢失阅读位置。仅在换篇时结束旧详情读取并重置文章选择，保留日期、月份和页签。删除成功后只移除原记录，列表重试仅读取。用户在删除请求发出后关闭日历时，编辑器仍要核对原账户和当前篇。

退出或换账户关闭日历，清空当前显示的目录、偏好和默认角色，保留已保存的配置。登录完成后读取默认角色和当前账户的目录。无账户标识的本地角色留给显式导入。临时读取失败保留同账户已有配置并记录错误。每次读取后核对账户和请求顺序。

将三种来源写入同一列表会让迟到的偏好重新显示用户刚刚停用的角色。`App` 分别保存目录、账户偏好和默认角色。首次目录非空时使用目录。首次目录为空时，优先采用本账户非空偏好，缺少偏好时显示默认角色。卡片维护成功后以重新读取的目录为准，空目录清除旧选择。同账户偏好随后到达时只更新偏好，保留维护后的目录。

```mermaid
sequenceDiagram
    actor U as 用户
    participant C as CalendarPopup
    participant V as voiceApi
    participant A as App
    U->>C: 在日记页签确认删除
    C->>V: 按原编号删除一次
    V-->>C: 已删除
    C->>A: 通知已删除的记录编号
    alt 同账户且删除当前篇
        A->>A: 建立空白记录
    else 其他记录或账户已切换
        A->>A: 保留当前编辑内容
    end
    opt 原日历仍打开
        C->>C: 保留月份、日期与栏目并移除条目
        C->>V: 读取日记列表
        V-->>C: 返回当前账户记录
        C-->>U: 显示剩余条目或空态
    end
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant C as CalendarPopup
    participant V as voiceApi
    participant A as App
    C->>V: 删除成功后重读列表
    V--xC: 网络异常
    C-->>U: 保留剩余条目与重试
    U->>C: 重试读取
    C->>V: 读取当前账户日记列表
    alt 同一账户
        V-->>C: 返回有效记录
    else 退出或换账户
        A->>A: 关闭日历并清空原角色
        V--xC: 丢弃旧响应
        opt 新账户登录完成
            A->>V: 读取默认角色和本账户目录
            alt 首次目录为空
                V-->>A: 无可用角色
                A-->>U: 显示本账户非空偏好或默认角色
            else 首次目录非空
                V-->>A: 返回可用角色
                A-->>U: 显示目录中的角色
            end
            opt 用户停用全部角色并保存成功
                U->>A: 更新卡片结构
                A->>V: 重新读取本账户目录
                V-->>A: 确认目录为空
                A-->>U: 清空角色列表
            end
            opt 同账户偏好稍后到达
                A->>A: 仅在首次目录为空且尚未收到维护结果时应用非空偏好
            end
        end
    end
```

```mermaid
stateDiagram-v2
    [*] --> Diary
    Diary --> Removing: 确认删除
    Removing --> Closed: 关闭或更换账户
    Removing --> Diary: 删除失败
    Removing --> Refresh: 成功并移除目标
    Refresh --> Retry: 刷新失败
    Retry --> Refresh: 重试读取
    Refresh --> Diary: 成功
    Diary --> Closed: 关闭或更换账户
    Refresh --> Closed: 关闭或更换账户
    Retry --> Closed: 关闭或更换账户
    Closed --> Diary: 主动重开并选择日记
```

验收使用非当天日记，检查删除当前篇和其他篇、确认后关闭、失败重读、切换账户再重开，以及新账户空目录与原账户迟到的角色回执。分别安排同账户偏好先于和晚于目录到达，核对首次空目录选用偏好或默认角色、非空目录保留可用角色、维护后空目录保持为空、刷新失败保留原列表。详见[日期与栏目骨架](../../prd/calendar/calendar-right-panel-tabs-prd.md#删除当前日记和退出账户)。

### 窄屏底栏与原生首页的实测修订

**背景与问题**　320 × 460、两倍文字时，窄屏底栏中间两个英文栏目侵入相邻栏目。iOS 模拟器的卡片首页图标按钮用 44 点布局，在小数坐标上测得宽度 43.99998 点。

**目标与边界**　沿用桌面侧栏、窄屏网页固定四栏和原生首页三栏。保留名称、字号缩放、当前位置、系统安全区和所有点击行为。返回、异常和恢复见前述页面流程。

**概念与规则**　用栏目自身的可用宽度约束文字并允许长词换行，完整显示优先于省略号。禁止用全局缩字规避重叠。原生首页刷新与设置图标扩大居中触摸区域，图形尺寸不变。两处图标采用 48 × 48 点触摸区域，按实际宽高各至少 44 点验收。窄屏网页测量四个按钮和完整标签，检查换行后相邻文字、固定输入与末行正文均可见。重测卡片标题至搜索行、菜单与回顾短屏按键和阅读位置。

### 历史分页与输入区技能建议

**背景与问题**　删除前发出的首页刷新可能覆盖已读的后续页。进入历史时提前读取技能目录会触发与阅读无关的插件请求。

**目标与边界**　按第 8、9、11、15 页保留[活动栏和原对话](../../prd/chat/priority-activity.md)的滚动、失败重试和输入。保留删除权限、历史排序、技能授权和原有发送操作。

**概念与规则**　仅隐藏已删除行仍会让迟到的首页重置分页位置。网页 `ChatView` 与原生 `useNativeChatHistory` 按已读取的历史记录维护下一页起点，活动分类筛选不改变该位置。删除成功时，已有列表拒绝删除前的旧读取。若目标计入已读记录，起点前移一条。首屏尚无记录时继续读取并排除已删条目。网页滚动到底或激活“加载更多历史”共用一个读取操作，失败后等待用户重试。

网页和原生的 `AIInputDock` 共用 `useComposerSkills`。仅在输入框聚焦、工作区开启、草稿以 `/` 开始且指令中没有空白时查询。忽略编辑器附加的末尾换行，保留用户选中指令后插入的空格。同一次展开内继续输入只筛选已有结果。已有对话沿用冻结的插件加载回执，只展示验证通过且版本和摘要匹配的已启用技能。切换对话或卡片结构后拒收旧结果。内置 `/compact` 独立于目录和工作区。

```mermaid
sequenceDiagram
    actor U as 用户
    participant H as ChatView 或 useNativeChatHistory
    participant T as 对话历史
    participant C as AIInputDock
    participant S as useComposerSkills
    U->>H: 打开活动并阅读历史
    H->>T: 从当前起点读取一页
    T-->>H: 返回记录及下一页线索
    U->>H: 选择对话
    H-->>U: 回到选中对话和草稿
    U->>C: 聚焦并输入斜线
    C->>S: 提供当前对话、卡片结构与草稿
    S-->>C: 返回当前可用建议
    U->>C: 选择指令
    C-->>U: 填入指令和空格，等待主动发送
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant H as ChatView 或 useNativeChatHistory
    participant T as 对话历史
    U->>H: 刷新历史
    H->>T: 重新读取首页
    U->>H: 等待刷新期间删除已读条目
    H->>T: 删除指定对话
    alt 删除成功
        T-->>H: 确认删除
        H->>H: 移除目标并修正下一页起点
        T--xH: 丢弃删除前的刷新结果
        U->>H: 继续读取
        H->>T: 从修正后的位置读取
        T--xH: 读取失败
        H-->>U: 保留其他行并显示重新加载
        U->>H: 重试
        H->>T: 重读同一页
        T-->>H: 返回后续记录
    else 删除失败
        H-->>U: 保留条目和删除重试
    end
```

```mermaid
stateDiagram-v2
    [*] --> Reading
    Reading --> Loading: 有效斜线草稿且工作区已开启
    Loading --> Choosing: 本次可用建议到达
    Loading --> Builtin: 目录失败时保留内置指令
    Reading --> Builtin: 工作区关闭时匹配内置指令
    Loading --> Reading: 失焦或切换对话
    Choosing --> Reading: 收起或切换对话
    Choosing --> Draft: 选中建议
    Builtin --> Draft: 选中内置指令
    Builtin --> Reading: 收起
    Draft --> Reading: 用户发送或清空
```

网页验收分别用滚动和键盘触发翻页，原生通过历史列表继续读取。删除已读记录，重试失败页，再在刷新期间删除第二条，核对已读末行和新页首行均只出现一次。仅阅读历史不发起技能查询。核对首次斜线、连续筛选、收起、切换后迟到结果以及明确选择后再发送。

### 回顾结果的名称与任务错误

任务失败沿用 `useReflections` 的任务状态。网页和原生在任务结束后将相同错误合并为一次可朗读提示。将任务错误再放入第一节容易误导用户重做该节。各节继续展示自身的进度和正文。停止失败、配置读取失败和报告保存失败各自在原操作处恢复。

网页标题按钮按序号和标题朗读，装饰箭头隐藏于读屏，展开状态由按钮提供。打开首条、选择末条、退到上一条后关闭详情，焦点回到当前条目的标题。退出报告沿用[来源位置恢复](#加载入口与来源恢复)。验收核对长标题、长队列、键盘和缩放，任务提交结果待核对时只显示一次提示，显式重试沿用原请求标识。

### 日期、序号和工具授权文字

时间线空日期整行淡化会同时降低日期对比度。单独加深文字仍受父层透明度限制。采用背景与文字分层，保留原步长、交错顺序和无记录状态。Web 的空日期背景保留四成纸面色，原生背景层与虚框各保留半透明。日期沿用辅助文字色。加载上一段后核对相邻日期、摘要与图片上沿，进入详情再返回原行。

回顾的未选序号沿用辅助文字色，展开箭头、当前条目及焦点顺序保持原有行为。工具确认区的快捷键继承操作文字色，待授权徽标沿用警告色，成功结果沿用成功色。按键与点击共用提交入口，提交过程中保留单次决定，失败时沿用重试和拒绝路径。验收以文字实际前景、逐层透明度和合成底色为准，三种外观分别检查。

代理网络访问选项的底色比页面纸面深。保留分组底色，未选项使用次级文字色，选中项使用纸面和主文字色。分组限制在可用宽度内，两个按钮等宽，可随文字增高。键盘与点击沿用同一选项入口。关闭时保存禁用状态，写入失败时恢复原选择并显示失败提示，重新进入时读取已保存配置。

### 原生屏保的触摸与恢复

按[移动恢复专项](mobile-recovery-interaction.md)保留前台连续 25 秒无操作的规则。每次触摸和滚动经 `useIdleScreenSaver` 重置唯一计时器。`createIdleScreenSaver` 调用宿主的计时清理函数，避免将时钟对象作为宿主传入。保留单一计时器可以防止旧回调在新操作后提前覆盖页面。

```mermaid
stateDiagram-v2
    [*] --> Waiting
    Waiting --> Waiting: 用户操作后重新计时
    Waiting --> Checking: 满足无操作时长
    Checking --> Waiting: 新操作或资格未确认
    Checking --> Visible: 当前计时有效且允许显示
    Visible --> Waiting: 点击关闭或返回
    Waiting --> Paused: 键盘或弹窗占用或进入后台
    Checking --> Paused: 取消本次显示
    Visible --> Paused: 离开前台
    Paused --> Waiting: 回到前台且占用解除
```

验收覆盖反复触摸、临近到期时重新输入、前后台往返和关闭后继续操作。异步检查的迟到结果不得遮住键盘或新弹窗。屏保关闭后保留原页面、草稿、任务和滚动位置。时钟指针及动态表现沿用 v4.2。
