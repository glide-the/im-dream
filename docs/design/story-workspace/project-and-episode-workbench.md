<!-- [Sync] 2027-01-03: 增加故事资产的详情复制和与分镜共用的反馈流程。 -->
<!-- [Sync] 2027-01-02: 补充单个分镜的复制范围、剪贴板反馈与重试。 -->
<!-- [Sync] 2026-12-20: 记录窄屏三列命中范围与已绑定会话的往返。 -->
<!-- [Input] Published Project/Episode identities, Dream stage projections, and canonical Episode artifacts. -->
<!-- [Output] Product rules for draft focus, sync coordination, and responsive Episode reading. -->
<!-- [Pos] Story Workspace Project/Episode workbench interaction contract. -->
<!-- [Sync] 2026-08-31: assign the reader to its draft EP and move its overview into the list description. -->
<!-- [Sync] 2026-08-31: define the header-triggered, three-stage creation guide and its read-only future boundary. -->
<!-- [Sync] 2026-08-31: move the Dream guide entry to a run-independent static route. -->

# Project 与 Episode 工作台

## 内容层级

```text
Project
└── Episode（EP01–EP99）
    ├── 概览
    ├── 故事弧
    │   └── 叙事节拍
    │       └── 场景
    │           └── 镜头
    ├── 剧本
    ├── 分集大纲
    ├── 分镜
    └── 审阅报告
```

Episode 导航以已经发布的注册表为准，不通过目录发现推断。选择操作使用稳定的
Project、Episode 和来源键；只用于渲染的 View ID 可以派生，但不能持久化成业务身份。

## 创作阶段指引

### 背景与问题

首次进入故事线的用户需要先理解哪些工作只做一次、哪些工作要按 Episode 循环，以及尚未开放的
制作环节。若把指引混入 EP 索引，会让说明性内容看起来像一条业务产物，并打断 EP01、EP02 的
连续顺序。

### 目标与边界

绑定 Run 的 Dream 页在“创作工作空间”标题下方提供“查看短剧创作阶段指引”入口，跳转到与 Run
和 Execution 均无关的静态 `/story-workspace/creation-guide` 页面；Execution 的 Outline 标题说明
位置保留同名入口，但只在当前页面打开分镜预览式聚焦层。两个入口复用同一只读指引组件，且不
占用故事线索引条目，不建立持久化状态、Agent 调用、Hook 或数据库写入。阶段三仅说明完整制作
方向，不能展示成可执行、可确认或已交付功能。静态页返回操作使用工作台路由已记录的来源历史
回到原“创作工作空间”；Outline 原位入口仍返回当前故事线。
聚焦页只保留中性标题“短剧创作流程”，不叠加英文眉题、宣传口号或重复引导句。桌面端遵循
UI Design v2 的三功能卡结构并在一个视口内横向呈现三个阶段；卡片使用暖纸底色、12px 圆角、
轻边框和零静态阴影。窄屏再转为单列自然阅读。

### 概念与规则

| 阶段 | 业务规则 | 指令说明 |
|---|---|---|
| 阶段一 · 跨集复用 | 角色卡和场景卡首次创建并定稿后，由后续所有 Episode 复用 | `/drama-init` 初始化项目；`/drama-plan` 分集规划；`/drama-asset` 创建并定稿角色卡、场景卡 |
| 阶段二 · 每个 EP 重复 | 每一集都依次完成剧本、分镜、Prompt 包和五维度审查 | `/drama-script (EP01)`；`/drama-storyboard (EP01)`；`/drama-prompt (EP01)`；`/script-reviewer` |
| 阶段三 · 尚未实现 | 只读展示未来的渲染、配音、后期和宣发方向 | `/drama-render + /drama-voice`；`/drama-edit`；`/drama-promote` |

指引页的三段插图只承担“共享资产 → 每集循环 → 尚未开放”的关系解释，不形成第四套流程事实；
页面文本仍是可访问、可检索的权威说明，图片不能替代阶段标题和命令描述。角色身份与识别配件
来自 `docs/prd/Ink & Memory UI Design v2.pdf` 的 Mimo 定义，并按本工作台插图语境转译为“小黑”式
二维黑色手绘形象，不使用 C4D：保留笔形耳、折纸耳、黄色记忆徽章、绿色灵感星和炭棕斜挎包，
但让黑色主体轮廓保持第一识别层。三个阶段复用同一张角色原图的不同画面段，避免独立生成造成
角色走样。

## 阅读交互

进入 Execution 时默认显示“初稿”：人物、场景和分镜 stage 直接占据主工作面，不再包在
“Dream 初稿阶段投影”的折叠层中。Dream Agent 对话框标题栏在 Chat 入口旁提供“初稿 / 同步”
切换：

- 初稿：读取 `dream-files` 的人物、场景、分镜和完整资产正文，是默认视图；点击分镜中的
  对应 Episode 后，在该 Episode 聚焦页读取 canonical 文件 reader；
- 同步：读取 Episode Artifact 的关联/可用性、Story Index、故事线、审阅与辅助产物，
  是按需扩展的协调视图，但不承载文件 reader；
- 两个视图互斥显示，切换只影响当前页面呈现，不写入数据库、不触发 Hook、不改变 thread；
- 刷新或进入另一个 Run 后回到初稿，不把上一次页面选择持久化成业务事实；
- 窄屏在切换后收起 Dream Agent 对话框，立即露出目标工作面。

同步视图选择当前已注册的 Episode，再选择首个可用的叙事条目。模块导航分别显示大纲、
剧本、分镜和审阅报告是否可用。选择节拍会限定中间阅读面；选择镜头会打开详情检查器，同时
保留当前节拍选择。从同步视图点击“阅读分集大纲/剧本/分镜/审阅”时，页面回到初稿中与
canonical Episode code 或关系匹配的分镜条目，并在该 EP 聚焦页定位 reader 对应标签。直接从
初稿点击 EP 时也在同一位置显示 reader，不形成推荐动作或 Episode 状态机。

初稿的分镜索引描述使用 Episode 投影中的镜头数量与组合时长（例如“14 镜、53 秒。”），
不得把 YAML/对象的扁平化正文当作描述展示。该概览只在索引中出现；进入 EP 聚焦页后直接展示
镜头说明和文件 reader，不再重复“分镜概览”区块。

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as 页面
    participant D as Dream Agent 标题栏
    participant API as Artifact 投影 API
    participant VM as 工作台 View Model

    U->>P: 进入 Execution
    P-->>U: 默认显示初稿工作台
    U->>P: 点击初稿中的对应 EP
    P-->>U: 在 EP 聚焦页显示 canonical 文件 reader
    U->>P: 打开 Dream Agent
    U->>D: 点击“同步”
    D->>P: 本地切换同步视图
    P->>API: 读取授权投影与 revision
    API-->>P: 注册表、allowlist 事实和有界解析模块
    P->>VM: 规范化 canonical 来源键
    VM-->>P: Episode/节拍/场景/镜头图与本地可用性
    U->>P: 依次选择节拍和镜头
    P->>P: 保留 Episode/节拍，打开镜头检查器
    U->>P: 点击“阅读剧本”等文件入口
    P->>P: 返回匹配 EP 聚焦页并定位 reader 标签
    Note over P,API: 切换不产生写入或同步副作用
```

## 故事资产的复制交互

**背景与问题**　人物和场景的完整资料在打开详情后展示。将图标放在详情标题旁，用户可以直接核对复制对象，避免把索引摘要当作完整资料。

**目标与边界**　[复制故事资产](../../prd/dream-workspace/dream-workspace.md#复制故事资产)沿用当前详情的名称、类别、版本、关联和资料。复制期间保留当前选择和滚动位置。切换条目时清除上一条的反馈。

**概念与规则**　StoryWorkspaceExecutionPage 将同一份资产属性和正文传给详情与复制操作。正文开头与资产名称相同的一级标题仅保留一次。图片沿用页面的文字占位，隐藏的注释不进入剪贴板。原文资料和无法解析的属性以代码块保留。复制结果排除导航按钮、来源路径和相邻资产的资料。

```mermaid
sequenceDiagram
  actor U as 用户
  participant P as StoryWorkspaceExecutionPage
  participant B as StoryWorkspaceMarkdownCopyButton
  participant C as 浏览器剪贴板
  U->>P: 打开人物或场景
  P-->>U: 展示当前资产及标题旁的复制图标
  U->>B: 点击图标或按回车键
  B->>P: 获取该资产的 Markdown
  alt 有完整资料
    P-->>B: 标题信息、关联、属性及正文或原文
  else 仅有主要信息
    P-->>B: 标题信息、关联和当前摘要或空白提示
  end
  B->>C: 写入当前资产
  C-->>B: 写入成功
  B-->>U: 显示对勾并提示已复制
  U->>P: 选择上一条或下一条
  P-->>U: 更新标题、内容和复制对象
```

桌面与窄屏均检查标题、图标及当前内容。依次复制完整人物资料、场景摘要，返回人物后核对粘贴结果。写入异常按[复制反馈与恢复](#复制反馈与恢复)验收。

## 单个分镜的复制交互

**背景与问题**　创作者在阅读一个镜头时可能需要复制相邻镜头。将复制图标放在每个编号后面，可以直接指明要复制的内容，省去切换和返回操作。

**目标与边界**　按[复制单个分镜](../../prd/dream-workspace/dream-workspace.md#复制单个分镜)处理当前分集的可读镜头。复制沿用详情展示的字段和顺序。工作台保留分集、镜头选择和文件标签，稿件与会话保持原状。

**概念与规则**　StoryboardInspector 将编号和复制图标呈现为相邻的独立按钮。窄屏下两者一起横向滚动。复制按钮的名称含镜头编号与 Markdown 格式，支持键盘操作。反馈只出现在本行，来源版本更新时清除旧反馈。

```mermaid
sequenceDiagram
  actor U as 用户
  participant I as StoryboardInspector
  participant B as StoryWorkspaceMarkdownCopyButton
  participant C as 浏览器剪贴板
  U->>I: 打开分镜标签
  I-->>U: 展示可读镜头和选中镜头的详情
  U->>B: 点击目标镜头编号右侧的复制图标
  B->>B: 按该行镜头的详情字段生成 Markdown
  B->>C: 写入单个分镜的文本
  C-->>B: 写入成功
  B-->>U: 显示对勾并提示已复制，随后恢复复制图标
```

验收覆盖桌面和窄屏，核对编号与图标的点击区域、跨镜头复制、空角色与空对白、多行文本中的 Markdown 符号、写入失败后的原位重试。复制结果仅包含对应详情，排除内部标识和其他镜头。

## 复制反馈与恢复

```mermaid
sequenceDiagram
  actor U as 用户
  participant B as StoryWorkspaceMarkdownCopyButton
  participant C as 浏览器剪贴板
  U->>B: 复制当前资产或指定镜头
  B->>C: 请求写入 Markdown
  C-->>B: 剪贴板不可用或写入被拒绝
  B-->>U: 在标题或镜头行显示复制失败提示并保留入口
  U->>B: 再次点击图标
  B->>C: 写入当前条目的内容
  alt 写入成功
    C-->>B: 写入完成
    B-->>U: 清除失败提示并显示对勾
  else 写入失败
    B-->>U: 继续提示重试
  end
```

```mermaid
stateDiagram-v2
  [*] --> 可复制: 打开资产或显示可读镜头
  可复制 --> 写入中: 点击复制
  写入中 --> 已复制: 写入成功
  写入中 --> 可重试: 写入失败
  可重试 --> 写入中: 再次点击
  已复制 --> 写入中: 再次点击
  已复制 --> 可复制: 提示结束、资产切换或版本更新
  可重试 --> 可复制: 资产切换或版本更新
  写入中 --> 可复制: 资产切换或版本更新
```

验收时拒绝首次写入，核对失败提示、按钮焦点与重试结果。切换资产后旧请求返回时，当前资产保持独立的反馈状态。

## 编辑

只有明确允许编辑的业务字段显示编辑控件。保存请求携带预期 revision 和稳定身份。用户存在
未保存修改时，新到达的 Agent 更新不能覆盖本地内容；页面显示 revision 冲突并提供比较或
重新加载。保存成功后，页面必须重新读取权威投影才能声明完成。

## 渐进到达

各模块可以独立到达：分镜缺失时剧本仍可阅读；审阅失败不能清除大纲；生成后的渲染资产
不能重新定义分镜身份。当新的 observation revision 到达时，页面保留仍有效的模块和本地
选择；只有所选稳定身份已经不存在时才清除选择。

剧本创作台只显示当前可读的 Project、Episode 和资产事实，不提供“工作空间更新流”、
revision 时间线或来源文件计数。revision 继续作为传输、并发和 last-good 恢复事实存在，
不能形成第二套用户工作流或进度模型。

## 来源信息

UI 可以显示安全的来源类型、Episode code 和 revision，但不能显示绝对路径、thread 目录键、
prompt/system 消息、内部 source message metadata 或凭证。

## 响应式行为

桌面端的切换器与 Chat、收起操作位于同一 Agent 标题栏；对话框保持打开时，背景主工作面可以
立即切换。窄屏点击初稿或同步后先收起模态对话框，再显示目标页面。同步视图保持相同语义
顺序并拆成可导航面板：Episode/模块 → 叙事内容 → 详情。返回操作回到上一个语义选择；焦点
和滚动恢复绑定稳定条目，而不是数组位置。

## 绑定稿件导航与消息

**背景与问题**　固定按钮最小宽度超过可用列宽，会覆盖相邻按钮。窄屏隐藏活动摘要后只剩圆点。

**目标与边界**　按 [工作台需求](../../prd/dream-workspace/dream-workspace.md#绑定稿件的模块选择和消息返回) 保留同一行的三个入口。横滚会将后续入口推到视区外。采用等分列，序号与可换行的名称分列。桌面保留摘要，窄屏沿用同一按钮并显示 Dream Agent。

**概念与规则**　StoryWorkspaceDreamPage 保留原 selection、activeStage 和 Thread。点击模块沿用原选择逻辑。StoryWorkspaceDreamAgentPanel 关闭时将焦点交回页头。浏览器缩放和尺寸变化只改变排列。

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as StoryWorkspaceDreamPage
  participant Panel as StoryWorkspaceDreamAgentPanel
  User->>Page: 选择已到达的分镜
  Page-->>User: 显示选中分镜
  User->>Page: 打开 Dream Agent
  Page->>Panel: 传入原会话与返回入口
  Panel-->>User: 展示消息和返回操作
  User->>Panel: 返回 Dream 内容
  Panel->>Page: 还原入口焦点和分镜选择
```

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as StoryWorkspaceDreamPage
  participant Run as 原运行数据
  Run-->>Page: 模块版本未到达
  Page-->>User: 模块禁用，当前可读区域保留
  Run-->>Page: 模块版本到达
  Page-->>User: 对应入口可操作
  User->>Page: 选择该模块
  Page-->>User: 仅打开选中的内容
```

```mermaid
stateDiagram-v2
  [*] --> Reading: 选择已到达模块
  Reading --> Messages: 打开原会话
  Messages --> Reading: 返回原内容
  Reading --> Reading: 切换可用模块
```

验收以三个按钮左右边缘的实际命中、内容不裁切和当前项为准。核对窄屏入口可见、桌面摘要保留、同一会话往返后无新增发送。无效旧地址单独验证回退，合法入口读取实际稿件。
