<!-- [Sync] 2026-12-20: 首篇日记、首次编辑与等待中跳转按当前账户和编辑器提交顺序处理。 -->
<!-- [Sync] 2026-12-20: Web 分栏按笔记、对话和当次打开动作核对发送快照，补齐保存期间换篇及恢复路径。 -->
<!-- [Sync] 2026-12-18: 限定写作进入、心情保存与工具回读的有效范围，保留输入法合成。 -->
<!-- [Sync] 2026-11-28: 同步原生日记认证的宿主握手、保存请求和登录失效路径。 -->
<!-- [Sync] 2026-11-01: 移动应用PRD迁至docs/prd/mobile-app/mobile-app.md，更新现行引用，保留历史回执。 -->
<!-- [Input] 原App写作画布、StateChooser/StateCube、WritingView.native、会话生命周期与已通过设计。 -->
<!-- [Sync] 2026-11-01: 写作关联对话修复已接入移动入口及按请求保存上下文；实施前原文归历史快照，源码与设备采用分别验收。 -->
<!-- [Sync] 2026-11-01: 补充写作记录关联对话的只读诊断设计；保留原入口、三类关联及草稿生命周期，修正建议与设备验收分别登记。 -->
<!-- [Output] 写作移动排版、心情内层滚动、所属页头接线、关联对话与触屏入口诊断设计。 -->
<!-- [Pos] 现行跨平台写作交互；产品规则及骨架归mobile-app PRD，执行与验证归专项评审记录。 -->
<!-- [Sync] 2026-11-01: 最小实现已接入源码；技术、浏览器与真机资格按执行记录分别判定。 -->

# 写作排版、心情滚动与导航入口

## 背景与问题

用户反馈手机写作段落留白、启动心情内容无法触摸滚动，以及心情入口占用正文首行。实现前的18px×1.8与全页横线32.4px周期一致；固定偏移、非整行卡片混排和字体/宽度变化后的高度更新构成布局风险。当前源码将移动正文行框、内层滚动与所属页头分别交给原所有者处理。

产品规则、桌面及窄屏骨架归[移动PRD](../../prd/mobile-app/mobile-app.md#写作排版与心情入口)，[定位与评审记录](../../exec/writing-mobile-layout-review-20261101.md)保留判断与分项回执。[实施前设计原文](history/writing-mobile-layout-before-implementation-20261101.md)完整保存原建议及业务图。

## 目标与边界

- iOS/Android沿原`WritingView.native`和局部`WritingDocument`；Web窄屏沿原App、Router和Sidebar。原生横屏继续移动排版，桌面保持18px/1.8、纯色纸面、正文心情入口、工具和Writing/Chat分栏。
- 复用原EditorEngine、`useSessionLifecycle`、`useTextCells`、`StateChooser`与`StateCube`。会话恢复优先级、时区和跨日规则、前3项与锁定面、选择即提交、原保存及认证权限保持。
- 当前源码实现布局与消息接线。原生手指触摸、系统文字缩放、安全区及软键盘仍需设备验收；浏览器模拟指针和原生组件边界分别记录资格。
- 新依赖、全局导航入口、字号设置、全局状态服务、后端接口和数据库变更退出范围。

## 概念与规则

### 排版与高度

| 对象 | 当前实现 |
| --- | --- |
| 移动范围 | `App`以`mobileWriting`覆盖原移动识别和原生局部文档，根节点`data-mobile-layout`限定全部新增样式；桌面保留原样式分支 |
| 字体与行框 | 原18px字体栈与字体资源保留，`--writing-font-size`和`--writing-line-height: 1.6em`供textarea及高亮层共同消费，默认行高28.8px；缩放后的实际字号同步改变行框 |
| 写作背景 | 桌面、窄屏和共用网页的原生写作表面使用纸色。正文、引用和输入行按各自内容决定高度。 |
| 盒模型 | 移动textarea采用block、border-box、零padding和零margin，空输入采用rows=1且最小高度一行；高亮层采用相同字体、行高、换行和零内外边距。用户换行与单元间原文保持 |
| 元信息 | 日期与标签在原Chooser位置自然换行；移动移除正文心情按钮、32px槽、10.8px段距及首段0.4px补偿。桌面原值保持 |
| 重排 | `useTextCells`在React提交文字后、引用就绪、字体ready/loadingdone、实际宽度或有效字体尺寸变化时，复用auto→scrollHeight更新。ResizeObserver只用宽度和字体签名调度一帧，避免高度观察循环 |
| 阅读位置 | 高度变化保留当前输入选择和焦点，以当前textarea可见位置修正原滚动容器scrollTop；没有聚焦输入时保留原scrollTop。重排不调用保存或生成函数 |

源码范围：[App](../../../frontend/app/_dream/App.tsx)、[App.css](../../../frontend/app/_dream/App.css)、[useTextCells](../../../frontend/app/_dream/hooks/useTextCells.ts)。移动评论仍采用原移动评论面板；桌面评论中的原Chooser几何计算保持原分支。

### 页头、滚动与键盘

1. Web窄屏新增本页页头，左侧返回更多，中间写作，右侧由同一`StateChooser`通过Portal呈现当前心情。`StoryWorkspaceRouter`只将返回请求与更多打开状态传给原Sidebar；原五项更多菜单、路由和账户操作保持。
2. 原生由`WritingView.native`既有页头右侧Pressable显示当前图标与名称。原日历、新建及Agent三个工具继续原动作，在文档中形成独立操作区；编辑滚动区域与原反馈栏位于其下。
3. Chooser把展开内容Portal到原编辑内容的滚动区域边界内；导航和原反馈栏保持可达。问候、完整立方体、选项及说明共同纵滚；短内容居中，长内容自然增高。背景正文与写作工具使用inert暂停触摸和焦点。
4. 保留原300px立方体最大尺寸和1200px透视，根据可用宽度计算尺寸，六面和半边长使用相同值。中排按文字自动增高，空装饰格让位；原可选项提供44px最小触摸区域、换行及键盘操作。
5. 纵向手势交给DOM内层滚动；触摸移动或pointercancel后拒绝同次合成点击。鼠标旋转沿原实现。`WritingView`外层`scrollEnabled=false`保持，实际WebView手势传递列为设备验收。
6. 点击心情入口先移除输入焦点；原生页头同时调用原生Keyboard.dismiss。移动分支关闭原通用空白单元自动聚焦，返回写作、心情确认和字体重排均不主动聚焦；用户点击正文后恢复键盘。原生宿主提供安全区与实际视口，局部文档不重复保留网页底部栏目占位。
7. 读取中入口禁用；已选展示图标与完整辅助功能名称，可见长名称单行省略；未选显示选择心情。选择后沿原200ms反馈、800ms淡出调用`handleStateChoose`，返回同一编辑内容。
8. 取消通过原页面返回更多或Android原系统返回。`active=false`和卸载清理两个延迟回调，并在回调执行前核对当前active。已经提交的原保存继续执行。再次进入由原恢复结果和loading决定展开。

源码范围：[StateChooser](../../../frontend/app/_dream/components/StateChooser.tsx)、[StateCube](../../../frontend/app/_dream/components/StateCube.tsx)、[WritingView](../../../frontend/app/_dream/components/WritingView.native.tsx)、[Router](../../../frontend/app/_dream/router/story-workspace.tsx)、[Sidebar](../../../frontend/app/_dream/components/story-workspace/layout/StoryWorkspaceSidebar.tsx)。

### 原生文档消息与所有权

| 消息 | 字段与校验 | 执行模块 |
| --- | --- | --- |
| 原`state` | 原documentId/revision/active/显示偏好；可选正安全整数`openChooserNonce` | WritingView 收到匹配地址的 `ready` 后发送状态，显示变化继续同步。WritingDocument 核对 documentId 和递增 revision，StateChooser 按 nonce 消费打开意图。 |
| `chooser-view` | documentId、正安全整数revision、loading、nullable selectedStateId、name及expanded；所有字段均检查类型 | 文档内展示revision独立递增；WritingView校验来源URL、documentId及更高展示revision后更新页头 |
| 原事件 | ready、session-expired、resources、open-thread、prepare-chat及editor-jump-dispatched保持原合同 | 继续原导航与会话所有者 |

文档重载清空宿主页头值及打开nonce，禁用入口，ready后等待新展示消息。旧文档或乱序快照保持当前页头；nonce不会因主题更新、切页或返回而重放。`WritingView`中的`ChooserIcon`沿原`getMiniStateIcon`几何，使用已安装`react-native-svg`；宿主不保存心情，不传全文、标签或StateConfig。

`WritingView` 在匹配本机 `/native/writing` 完整地址的文档中，先设置只读宿主标记 `__INK_NATIVE_HOST__`，再分发 `state`。`WritingDocument` 收到有效状态后挂载 `AuthProvider`，由 `cookieSession` 携带平台会话 Cookie 查询 `/auth/session`。服务端验证会话后返回账户信息与 CSRF 令牌。日记读取和自动保存使用原有接口，保存提交服务端签发的 CSRF 请求头。宿主状态消息只包含现有显示与操作字段，会话 Cookie 由平台持有。浏览器入口继续由 [Web Bearer 认证](../web-bearer-auth.md)管理。

源码范围：[WritingDocument](../../../frontend/app/_dream/components/Editor/WritingDocument.tsx)、[协议](../../../frontend/app/_dream/components/Editor/WritingDocument.protocol.ts)。

### 保存与恢复反馈

| 条件 | 执行与反馈 |
| --- | --- |
| 自动触发 | 原`useSessionLifecycle`按会话、偏好及日期恢复；Chooser继续依最终选择与loading展开。账户首次使用标记和严格每日一次计数保持范围外 |
| 字体加载/失败 | 后备字体可继续编辑，成功后重排；失败保留后备，无阻塞弹窗 |
| 偏好失败 | 原`handleStateChoose`更新原EditorState和当前值，再调用`saveChosenPreference`执行原savePreferences；移动反馈区显示失败及重试 |
| 手动重试 | 只重发同一selected_state，核对会话ID、选择和提交序号；不再调用完整handleStateChoose或建立会话。旧响应无法更新后来选择的提示 |
| 会话保存 | 继续原会话持久化，偏好与EditorState分别处理；本地值不等于全部服务端保存完成 |
| 文档失败 | 原failed/Retry/reload重建当前documentId并恢复已保存会话；未保存正文的进程故障恢复需独立验证 |
| 登录过期 | 原session-expired关闭页头操作并继续原会话刷新/登录；认证权限保持 |

### 正常业务时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant More as MoreNavigator
  participant View as WritingView
  participant Doc as WritingDocument
  participant Session as cookieSession
  participant App as App
  participant Life as useSessionLifecycle
  participant Chooser as StateChooser
  participant Cube as StateCube
  participant API as voiceApi
  User->>More: 更多中选择写作
  More->>View: active=true，保留实例
  Doc-->>View: ready(documentId)
  View->>Doc: 核对本机地址，设置原生宿主标记并分发state
  Doc->>Session: 使用已有Cookie查询 /auth/session
  Session-->>Doc: 账户信息与CSRF
  Doc->>App: 挂载写作画布
  App->>Life: 原会话与偏好恢复
  Life->>API: listSessions / getSession / getPreferences
  API-->>Life: 原DTO与日期、心情
  Life-->>App: state / selectedState / loading
  App->>Chooser: 会话选择优先，原onChoose
  alt 恢复后空选择
    Chooser-->>User: 自动展开，内层可纵滚
  else 恢复后已有选择
    Doc-->>View: chooser-view
    View-->>User: 页头当前心情
    User->>View: 点击心情入口
    View->>Doc: state + openChooserNonce
    Doc->>App: 透传openChooserNonce
    App->>Chooser: 按nonce消费一次并展开
  end
  User->>Chooser: 内层纵滚
  User->>Cube: 点击原已解锁选项
  Cube->>Chooser: 200ms后handleStateSelect
  Chooser->>App: 800ms后handleStateChoose
  App->>App: 原旧日期判断与本地更新
  App->>API: saveChosenPreference调用原savePreferences
  API-->>App: 原保存结果
  App-->>User: 原写作内容与当前值
  Note over App,Chooser: Web窄屏由同一Chooser的页头Portal直接展开
```

### 异常与恢复时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant More as MoreNavigator
  participant View as WritingView
  participant Doc as WritingDocument
  participant Session as cookieSession
  participant Gate as SessionGate
  participant App as App
  participant Chooser as StateChooser
  participant API as voiceApi
  alt 偏好保存失败
    Chooser->>App: 原handleStateChoose
    App->>API: saveChosenPreference调用savePreferences
    API-->>App: 错误
    App-->>User: 保留当前值，显示失败与重试
    User->>App: 点击重试
    App->>API: 原selected_state再次保存
    API-->>App: 成功
    App-->>User: 对应会话与提交序号仍匹配时清除提示
  else 返回更多
    User->>More: 返回或原Android Back
    More->>View: active=false
    View->>Doc: 原state(active=false)
    Doc->>Chooser: 关闭局部展开并清理200ms/800ms回调
    Chooser-->>User: 原草稿与选择保留
  else 文档加载失败
    View->>View: failed()
    View-->>User: 原Retry
    User->>View: Retry
    View->>Doc: 原reload，新documentId
    Doc->>App: 原认证与会话恢复
    App-->>User: 按恢复结果显示正文及心情
  else 会话过期
    Doc->>Session: 使用已有Cookie查询 /auth/session
    Session-->>Doc: 会话无效
    Doc-->>View: session-expired(documentId)
    View->>Gate: 刷新原生会话
    Gate-->>User: 会话确认失效后显示应用登录入口
  end
  Note over App,More: Web窄屏返回由原Router/Sidebar打开同一更多菜单，并将打开状态反馈Chooser的active
```

### 页面状态转换

```mermaid
stateDiagram-v2
  state "读取原生会话" as CheckingSession
  state "等待重新登录" as SignIn
  state "原selectedStateLoading" as Loading
  state "原写作与已选值" as Writing
  state "原isExpanded" as Expanded
  state "原isFadingOut" as Fading
  state "原active=false" as Hidden
  [*] --> CheckingSession: 原生文档收到宿主标记与状态
  [*] --> Loading: Web登录完成
  CheckingSession --> Loading: 读到有效会话
  CheckingSession --> SignIn: 会话确认失效
  SignIn --> CheckingSession: 登录后重新进入写作
  Loading --> Expanded: 原恢复为空
  Loading --> Writing: 原恢复有值
  Writing --> Expanded: 页头点击或一次nonce
  Expanded --> Expanded: 内层滚动或字体重排
  Expanded --> Fading: 原选项点击
  Fading --> Writing: 原onChoose及本地更新
  Writing --> Writing: 原偏好失败提示及重试
  Expanded --> Hidden: 返回并清理回调
  Fading --> Hidden: 清理尚未调用onChoose的回调
  Writing --> Hidden: 原页面返回
  Hidden --> Writing: 返回且有原选择
  Hidden --> Expanded: 返回且空选择
```

## 验收与当前资格

技术检查、隔离浏览器交互、iOS与Android真机资格分别见[实现阶段记录](../../exec/writing-mobile-layout-review-20261101.md#最小代码实现阶段)。浏览器源码组件及DTO夹具只验证其覆盖的公开入口和消息边界；原生系统字体放大、触摸滚动、键盘与安全区保留物理设备前提。实施前的方案比较及完整V01—V12验收矩阵继续归同一评审记录。


## 原生与包内网页资源一致性

### 背景与问题

构建22重新编译Hermes，并沿用构建21的Next资源。其`main.jsbundle`包含chooser-view，包内JS/CSS缺少移动写作和心情展示消息，用户页面出现原生页头读取中、正文仍有旧心情入口、工具覆盖元信息及旧稿纸线。前阶段独立源码副本与fake WebView分开验证，未覆盖实际安装资源组合。

### 目标与边界

写作交互规则保持本文定义。打包必须让原生页头加载包含对应协议与布局的实际文档。验证使用独立Simulator、原WritingView/Hermes、真实WKWebView与已打包Next资源；公开HTTP DTO使用明确内存fixture，真实账号、数据库和模型保持范围外。用户最新要求采用模拟器，物理设备与手机镜像退出本轮操作。

### 概念与规则

- `scripts/prepare-next.py`沿用`frontend/ios/Next`默认位置，显式`INK_IOS_NEXT_ROOT`可选择ios目录内的具名输出，保护其他构建和正常Web `.next`。该参数仅定义构建输出位置。
- source-receipt增加`sourceInputs`，记录原checkout运行资源摘要；原`sourceFiles`继续记录准备目录的实际文件摘要。生成类型声明、文档及测试退出运行资源输入清单。
- `scripts/bundle-next.py`在修改App资源前核对checkout与prepared来源。缺少sourceInputs时报告`IOS_NEXT_SOURCE_RECEIPT_MISSING`；输入或准备源码变化时报告`IOS_NEXT_SOURCES_STALE`。恢复顺序为重新prepare、独立Next编译、重新bundle。
- `bundle-next.py --verify-sources`只核对来源，保留应用资源；正常打包同时将source-receipt及其摘要写入Next制品，原static/public复制、依赖重定位、桌面原生模块排除及凭据分离继续保持。
- 实际输出为`TARGET_BUILD_DIR/UNLOCALIZED_RESOURCES_FOLDER_PATH/next`。验证从该根manifest的serverEntry启动，并核对该根source-receipt与本轮准备回执；准备目录通过检查后，实际服务根继续单独核对。
- 涉及Writing文档协议、布局或字体时，Hermes替换与Next资源采用必须逐项登记；复用旧原生库不包含复用旧网页的隐式授权。用户页面只显示原心情与编辑信息，构建技术信息留在制品回执。
- `writing-webview-entry.tsx`仅组合原WritingView与active回调。真实WKWebView加载实际Next原页面，服务端fixture只替代公开HTTP边界；禁止预置或伪造chooser-view回执。iOS UI测试必须等待包内文档实际通知原生页头，检查正文入口移除及可触摸滚动。

```mermaid
sequenceDiagram
  participant Source as frontend源码
  participant Prepare as prepare-next.py
  participant Build as Next build
  participant Bundle as bundle-next.py
  participant View as WritingView
  participant Doc as WritingDocument
  Source->>Prepare: 当前运行资源
  Prepare-->>Build: 独立准备目录及source-receipt
  Build-->>Bundle: 实际standalone与static/public
  Bundle->>Source: 核对checkout与prepared摘要
  alt 摘要匹配
    Bundle-->>View: 同一制品的原文档资源
    View->>Doc: 原documentId/revision/active
    Doc-->>View: chooser-view
  else 缺少回执或输入变化
    Bundle-->>Prepare: 明确失败，应用资源保持
    Prepare->>Build: 重新prepare及编译
    Build->>Bundle: 重新核对并装配
  end
```

当前原因、脚本命令、预期失败、模拟器截图及分项结果见[资源纠偏记录](../../exec/writing-mobile-layout-review-20261101.md#安装资源纠偏与模拟器验证)。

## 写作记录与关联对话

### 背景与问题

用户确认本次“笔记”指“更多 → 写作”或时间线中的写作记录。现行写作编辑对象为`EditorState`，持久化对象为Writing Session。打开指定记录的生产入口位于写作页的`CalendarPopup`日记列表，依次执行`handleOpenEntry → getSession → App.handleLoadEntry → loadPersistedEditorSession`。`CollectionsView`时间线展示日期、历史图片、评论和报告；Web与Native当前均未提供从普通日期卡直接打开写作对话的动作。

原诊断确认移动Chat按钮依赖鼠标悬停，端侧发送缺少写作上下文与保存屏障。当前源码通过原mobileWriting呈现已有按钮，使用原文档通信按次取得已保存快照，并拒绝切换后的旧回执。[实施前设计原文](history/writing-linked-chat-before-fix-20261101.md)与[只读诊断](../../exec/writing-linked-chat-review-20261101.md)保留原证据及当时状态；[修复执行记录](../../exec/writing-linked-chat-fix-20261101.md)保存当前实现和验证。产品规则及骨架归[移动PRD](../../prd/mobile-app/mobile-app.md#写作记录与关联对话)。

实施前的原组件隔离触摸样本在390宽度下两次点击均未打开Chat，底层标题分别折叠和展开；桌面hover后成功一次。原构建22本地Next静态chunk含相同显示条件。当前源码的真实DOM技术旅程已通过移动首触与A/B/A保存快照，连续5次结果一致；新候选WKWebView设备采用与真实账户请求继续独立验收。

### 目标与边界

- 采用Web当前入口和关系：选择写作记录后，由用户点击该记录现有对话卡片的“Chat →”。单纯切换记录只加载编辑内容。
- 保留原编辑、保存、手动建议、Voice关联、主Chat稿、侧会话、任务、Cookie会话、CSRF与服务端资源归属校验。
- 优先使用现有重新读取和重新进入；局部修改以实际故障回执为实施前提。禁止通过换服务地址、重建账户、自动新建Thread、发送模型探测消息解决未知失败。
- 设备构建22已读回；当前RN入口的两项源码摘要与原构建回执匹配。包内Next的逐文件源码来源仍有缺口，完整安装采用资格单列。Android当前设备与包体均未取证。

### 概念与规则

| 对象 | 当前规则与交互 |
| --- | --- |
| 当前记录 | `EditorState.id`标识Writing Session；日历选择后替换编辑器状态、文本、标签和心情，关闭日历 |
| 对话卡片 | 每个`ChatWidgetData.threadId`打开其指向的Thread；一份记录可以含多个卡片。mobileWriting下原Chat按钮直接可见且可点；桌面保持hover，折叠和缺少threadId仍隐藏 |
| Voice关联 | `ensureVoiceThread(voiceId, existingThreadId)`优先复用已有Voice Thread；不同记录的卡片允许指向同一Thread |
| 手动写作建议 | `EditorState.writingThreadId`由`WritingSuggestionController`懒创建、保存并复用；该引用与对话卡片分别消费，当前建议卡无直接Chat跳转入口 |
| Web展示 | `handleOpenWritingChatThread`传入准确Thread与递增nonce，`WritingWorkspaceSplitPane`显示原`ChatView`；桌面分栏，Web窄屏采用原覆盖面板 |
| 端侧展示 | `WritingDocument`发送带可选editorSessionId的`open-thread`；`WritingView.receive`核对固定URL、documentId和active；`MoreNavigator`透传；Writing侧Business按Session与Thread区分身份，原Modal呈现 |
| 主Chat稿 | 端侧切换到更多及打开侧会话保留底层`Business`与输入组件；覆盖期间暂停焦点，返回后恢复原实例 |
| 侧会话稿 | `useComposerDraft`持有组件内未发送稿；关闭Modal会卸载该侧`Business`。Web关闭写作Chat面板或切换Thread会卸载原ChatPanel。跨关闭/跨Thread恢复未发送稿未形成当前合同 |
| 写作正文 | 继续`useSessionLifecycle`的保存与恢复；切换后恢复已保存状态，保存失败沿原反馈处理。即时未保存稿的切换边界列入验证 |
| 已有任务 | 打开、关闭或切换对话只替换观察者并读取原history/status；停止任务继续使用原Stop动作。服务端任务状态与本地流读取状态分别维护 |

#### 请求与反馈

1. 记录读取继续使用`GET /api/sessions/{sessionId}`。读取失败沿`CalendarPopup.handleOpenEntry`的原失败反馈，原编辑器保持；网络恢复后在原日历重新选择同一记录。
2. 打开已有对话继续调用`hydrateClaudeThreadSession`读取原`messages`与`status`。运行中才附着原`GET /api/claude-agent/threads/{id}/stream`；打开和重试均不提交新用户消息。
3. 端侧未知状态使用现有“重试读取”；`retry`替换读取epoch，自动恢复沿原退避策略。`AppState`回前台重新读取。旧epoch或已卸载实例的结果不得更新当前Thread。
4. 原生文档加载失败显示原Retry，点击执行WebView重载。此操作可能影响尚未保存的编辑内容，应优先处理已有对话中的读取失败；记录读取和模型发送均未形成回执时，不连续重发。
5. 401经原`onSessionExpired → refreshSession → SessionGate`恢复；Web局部文档沿原`AuthProvider`。账户退出或切换释放原业务实例。恢复后重新选择原记录及其卡片，跨账户草稿恢复保持关闭。
6. 没有对话卡片、卡片已折叠或卡片缺少threadId时，Chat按钮不渲染；移动端已有threadId的展开卡片直接显示原按钮，首次触摸执行原onOpenChat。读取失败使用原读取反馈；缺少关联入口的产品扩展单列需求。历史503回执只支持其记录时段和接口的失败判断。
7. Web 写作分栏在提交前按卡片来源调用 `ensureSessionPersistedForAgent(expectedSessionId)`，仅传递本次核对过的 `editor_state`。端侧Writing侧会话每次普通或MCP App用户消息提交前，通过原state/event通信请求当前目标Session快照，等待原保存完成，调用原`buildClaudeChatRequest`投影为editor_state。原队列入口继续其既有协议。
8. 保存失败、笔记变化、文档替换、超时或取消均拒绝本次提交，原`useComposerDraft`恢复输入，不创建新Thread、不提交Agent POST。页面显示“当前笔记暂时无法用于对话”及输入保留反馈。用户返回写作核对原记录后可再次发送；原重新读取只读取历史和配置。
9. 普通主Chat、任务侧会话及Calendar打开的任务Thread保持原上下文规则。Writing侧会话内部选择其他Thread或新建Chat后不携带原笔记快照；账户切换继续释放原Business。

#### 当前修正与后续条件

| 观察结果 | 处理方式 | 状态 |
| --- | --- | --- |
| 原重试或网络恢复后，同一卡片打开原Thread | 保留现有实现并记录恢复回执 | 待设备复验 |
| 有关联的展开卡片在触屏上缺少可见Chat入口 | App将mobileWriting透传原ChatWidgetUI，原Chat按钮常显并接收点击 | 源码已实现；当前候选设备采用独立验收 |
| 安装资源缺少现有接线 | 按现有构建流程更新对应RN或Next资源，安装前后核对同一bundle ID与资源摘要 | 条件化后续工作，本轮未构建或安装 |
| 点击有open-thread且history/status成功，Modal未显示 | 在`Business`原`sideChat/Modal`呈现处修正具体条件 | 待该故障证据，建议、未实现 |
| 点击未形成open-thread | 在原`WritingDocument/receive`的实际阻断位置修正字段或active接线 | 待该故障证据，建议、未实现 |
| 打开正确Thread，发送时缺少写作上下文 | 原文档协议按请求取得快照，等待原保存，由原request builder发送 | 源码已实现，故障及A/B回归归修复记录 |
| 创建Thread迟到 | handleAgentSelect在await后核对原Session及原Chat卡片仍存在，再更新卡片与导航 | 局部身份守卫已实现；原Voice关联和已创建Thread保留 |
| 日历读取乱序 | 继续按原入口验收；后续依据实际乱序回执选择对应局部守卫 | 当前未调整，独立依赖 |

#### 按需保存与快照协议

| 对象 | 校验与生命周期 |
| --- | --- |
| 原open-thread扩展 | Writing卡片附带editorSessionId；Calendar任务可省略。宿主创建的准备回调绑定当时documentId与Session |
| 原state.contextRequest | 非空requestId和sessionId；固定URL、documentId与递增revision校验继续执行。每个WritingView只持有一个在途准备，重复并发请求直接拒绝 |
| App保存屏障 | `ensureSessionPersistedForAgent(expectedSessionId)`保存当前engine快照，校验等待期间的Session与内容；无参Web调用保持原行为 |
| chat-context | 带documentId/requestId/sessionId及editorState；id必须等于sessionId，cells必须为数组。App在保存完成后复核快照签名才回传 |
| chat-context-error | 仅session-changed或save-failed；拒绝本次发送，不包含原始异常、凭证或正文日志 |
| WritingContextRequests | 拒绝旧document/Session/request回执；重载、隐藏、会话失效及卸载取消等待。技术期限来自sessionSync的WRITING_CHAT_CONTEXT_TIMEOUT_MS，当前30秒，只结束本地等待 |
| Native提交 | `submitMessage`在createChatThread、beginClaudeThreadSubmission和stream POST前等待快照；读取epoch更换和卸载取消AbortSignal，迟到结果不派发 |

该通信仅传递当前用户明确发送所需的原EditorState；正文不写入诊断日志或全局缓存。原保存HTTP、认证、权限、Thread关系、builder及SSE保持原所有者。关闭侧会话释放组件内草稿；主Chat实例、已保存正文与服务端任务继续原生命周期。

#### 网页写作分栏的发送与换篇

- **问题与取舍**。从 A 打开卡片后切到 B，原面板在准备发送时读取当前编辑器，直接发送及等待 A 保存后发送均可能附带 B。仅在点击前检查无法处理等待中的切换。自动关闭会清掉原稿。保留原面板，在发送前和保存返回后核对来源，按请求传递已保存快照。
- **绑定**。`App.handleOpenWritingChatThread` 记录卡片的 Session 和 Thread，每次重新打开生成新的绑定。日历仅切换当前笔记。桌面分栏和窄屏覆盖页共用 `ChatView`、`ChatPanel` 与原发送入口。用户在分栏改选其他 Thread 或新建时没有原笔记上下文。端侧继续使用原文档协议。
- **保存和提交**。原卡片目标的普通与 MCP App 用户消息共用 `sendCoordinatedChatUserMessage`。先核对当前账户、笔记及编辑器，复制本次内容，经原持久化入口保存，复核笔记、签名及面板绑定。只把通过核对的副本交给当次 `buildClaudeChatRequest`。缺少目标、原记录保存失败、内容或绑定变化、分栏卸载时拒绝派发。仍打开的输入区沿用草稿恢复与 `chat.writingContextUnavailable`，原队列协议、普通 Chat、停止和历史读取保持原规则。

```mermaid
sequenceDiagram
  actor U as 用户
  participant C as ChatPanel
  participant A as App
  participant L as useSessionLifecycle
  participant H as ClaudeAgentChatTransport
  U->>A: 从 A 的卡片打开原对话
  A->>C: 经 ChatView 传递当次笔记准备操作
  U->>C: 输入并发送
  C->>A: 核对绑定和记录 A
  opt 当前记录匹配且可以保存
    A->>L: 保存并等待 A
    L-->>A: 保存成功或失败
  end
  alt 保存成功且笔记、内容和面板仍匹配
    A-->>C: 返回本次快照
    C->>H: 仅提交一次带 A 的消息
    H-->>C: 增量与最终回复
    C-->>U: 展示回复
  else 已换篇、保存失败或原面板失效
    A-->>C: 拒绝准备或丢弃迟到结果
    C-->>U: 仍打开时保留输入并显示原提示
    U->>A: 返回原笔记核对内容
    U->>C: 再次主动发送并重新准备
  end
```

验收覆盖 A 切 B、保存期间切换、保存失败、重新选择同一 Thread 的卡片、关闭待处理面板和回到 A。检查拒发期间的请求数为零、原稿及 B 正文完整，重试仅产生一次包含 A 的请求与回复。单独核对普通对话与端侧写作。

#### 关联卡片的名称、操作与焦点

首次测量中，320 与 390 宽度下的长名称均与绝对定位的 Chat 入口重合。320 宽度的名称占约 320 像素，按钮从约 141 像素开始。单独增加右内边距仍会限制大字换行。保留单个卡片，在文流中让标题和操作组按可用宽度换行。标题用原生按钮和 `aria-expanded`，缩略内容保留省略号，长名称可断行。打开、删除及折叠分开，触控目标保留 44 像素，图标沿原视觉大小。

`ChatWidgetUI` 将实际打开按钮和 Thread 交给 `App`。窄屏 `WritingWorkspaceSplitPane` 打开时，覆盖下方的画布标为 `inert`，焦点移到关闭入口。关闭后恢复原画布，来源按钮仍连接且属于当前记录时焦点回到按钮。桌面两个区域独立可操作。仅程序跳转、换篇或原卡片移除时沿用当前页焦点。新选卡片清理旧准备提示，账户切换关闭分栏。原生文档沿用宿主已有侧会话返回。

验收以 320、390、1440 宽度分别核对长名称、独立操作范围、键盘折叠和展开、打开及关闭、原笔记和焦点。窄屏再核对触控入口，确认不会触发删除、额外发送、创建对话或滚动页面到非预期位置。

#### 卡片内直接发送

卡片原先在保存前清空输入并修改消息数组。保存异常会留下锁定的卡片。将保存放到提交之前，复用分栏的快照校验，保留卡片原有流式回复和折叠状态。新建对话期间可编辑及折叠，发送暂时停用。成功时只向原卡合入 threadId，保留卡片标识、输入、消息和折叠状态。创建失败时可主动发送重试，保存失败时重用已创建的对话。内联发送按账户、笔记、卡片、对话和当次请求核对归属。Web 和原生写作文档采用同一入口。等待状态禁用再次发送。输入法组合期间的回车交给输入法处理。

```mermaid
sequenceDiagram
    actor U as 写作者
    participant C as ChatWidgetUI
    participant A as App
    participant V as chatWithVoiceSSE
    U->>C: 确认提问
    C->>A: 卡片和正文
    A->>A: 核对所属笔记与卡片，按需建立关联
    A->>A: savedWritingSnapshot 保存并核对
    A->>V: 原对话、提问和已确认快照
    V-->>A: 增量和完成回执
    A-->>C: 归属有效时更新原卡记录
    C-->>U: 展示回复，释放输入
```

```mermaid
sequenceDiagram
    actor U as 写作者
    participant C as ChatWidgetUI
    participant A as App
    U->>C: 提问
    C->>A: 请求保存并发送
    alt 准备失败
        A-->>C: 未提交，保留输入
        U->>C: 修改或重试
        C->>A: 重新核对和保存
    else 准备时换篇或卡片已移除
        A->>A: 终止本次提交
    else 发出后未收到完成回执
        A-->>C: 保留原文，提示核对对话
        U->>C: 打开原对话查看记录
    end
```

```mermaid
stateDiagram-v2
    [*] --> 编辑
    编辑 --> 准备: 确认发送
    准备 --> 编辑: 保存失败
    准备 --> 等待回复: 保存成功且归属一致
    等待回复 --> 编辑: 收到完成回执
    等待回复 --> 待核对: 结果未知
    待核对 --> 编辑: 用户核对后编辑
    准备 --> [*]: 原卡失效
    等待回复 --> [*]: 原卡失效，后续回执与新卡隔离
```

### 关联对话正常业务时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Calendar as CalendarPopup
  participant API as voiceApi
  participant App as App
  participant Life as useSessionLifecycle
  participant Doc as WritingDocument
  participant View as WritingView
  participant More as MoreNavigator
  participant Business as Business
  participant Web as ChatView
  participant Native as useNativeChatThread
  participant Hydrate as hydrateClaudeThreadSession
  participant HTTP as clientFetch/openResponse
  User->>Calendar: 写作页日历选择记录A
  Calendar->>API: getSession(A.id)
  API-->>Calendar: 原Session DTO
  Calendar->>App: handleLoadEntry(entry)
  App->>Life: loadPersistedEditorSession
  Life-->>App: 原id、cells、标签与心情
  Calendar-->>User: 关闭日历，显示A
  User->>App: A内ChatWidgetUI的Chat入口
  Note over User,App: 移动展开卡片的已有入口直接可点；桌面悬停或键盘聚焦时显示
  App->>App: handleOpenWritingChatThread(card.threadId)
  alt Web
    App->>Web: requestedThreadId与递增nonce
    Web->>Hydrate: 准确Thread的messages与status
    Hydrate-->>Web: 原历史及运行状态
    Web-->>User: 桌面分栏或窄屏覆盖，窄屏聚焦关闭
    opt 用户关闭网页分栏
      User->>App: 关闭分栏
      App-->>User: 恢复画布及仍在当前记录的原按钮焦点
    end
  else Native
    App->>Doc: writingDocument.onOpenThread
    Doc->>View: open-thread(documentId, threadId)
    View->>View: 固定URL、documentId与active校验
    View->>More: onOpenThread(threadId)
    More->>Business: 原onOpenThread
    Business->>Native: 侧Business的initialThreadId
    Native->>Hydrate: openThread后读取messages与status
    Hydrate-->>Native: 原历史及运行状态
    Native-->>User: 原侧会话Modal
    User->>Business: 发送当前输入
    Business->>Native: 原send或sendUserMessage
    Native->>View: prepareEditorState(signal)
    View->>Doc: 原state.contextRequest
    Doc->>App: 目标Session与requestId
    App->>Life: ensureSessionPersistedForAgent(Session)
    Life->>API: 原saveSession，按需保存
    API-->>Life: 保存成功
    App->>App: 复核当前Session与快照签名
    App-->>Doc: chat-context快照
    Doc-->>View: 匹配documentId、requestId与sessionId
    View-->>Native: 原editorState
    Native->>HTTP: 原POST /api/claude-agent，editor_state
    HTTP-->>Native: 原SSE与任务状态
    User->>Business: 关闭侧会话
    Business-->>User: 返回原写作及保留的主Chat实例
  end
  User->>Calendar: 选择B，随后选择A
  Note over Calendar,App: 每次读取目标记录；对话导航由该记录内明确点击触发
  Note over App,Native: 本图描述现有路径；设备A/B结果待验收
```

### 关联对话异常与恢复时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Calendar as CalendarPopup
  participant View as WritingView
  participant Doc as WritingDocument
  participant Business as Business
  participant Native as useNativeChatThread
  participant Hydrate as hydrateClaudeThreadSession
  participant HTTP as clientFetch
  participant Gate as SessionGate
  alt 写作记录读取失败
    User->>Calendar: 选择记录B
    Calendar->>HTTP: getSession使用原fetch
    HTTP-->>Calendar: 连接失败或非成功响应
    Calendar-->>User: 原loadError，保留当前编辑器
    User->>Calendar: 网络恢复后重新选择B
    Calendar->>HTTP: 再次getSession(B.id)
  else 已有对话读取失败
    Business->>Native: openThread(T)
    Native->>Hydrate: 原history与status
    Hydrate->>HTTP: 原GET
    HTTP-->>Hydrate: 连接失败、5xx或401
    opt 响应为401
      Native->>Gate: onSessionExpired与refreshSession
      Gate-->>User: 原会话恢复或登录入口
    end
    Hydrate-->>Native: 原读取异常
    Native-->>User: 状态待核对与重试读取
    User->>Business: 重试读取
    Business->>Native: retry
    Native->>Native: 推进epoch并关闭旧reader
    Native->>Hydrate: 同一Thread重新读取
    Hydrate-->>Native: 恢复后的历史及状态
    Native-->>User: 原对话；运行中附着原stream
  else 局部文档加载失败
    View-->>User: 原Retry
    User->>View: 点击原Retry
    View->>Doc: WebView.reload
    Doc-->>View: 新documentId的ready
    Note over View,Doc: 恢复已保存Session；旧documentId消息拒绝
  else 发送前保存失败或笔记变化
    User->>Native: 提交原输入
    Native->>View: prepareEditorState(signal)
    View->>Doc: 原state.contextRequest
    Doc-->>View: chat-context-error，原保存或身份校验失败
    View-->>Native: 拒绝本次准备
    Native-->>User: 原输入恢复与明确反馈，Agent POST为零
  end
  opt 读取期间关闭或切换Thread
    User->>Business: 关闭或选择其他对话
    Business->>Native: 卸载或openThread
    Native->>Native: mounted或epoch失配
    Native->>View: 取消准备AbortSignal
    Hydrate-->>Native: 旧请求迟到
    Native->>Native: 拒绝旧结果写入当前Thread
  end
```

### 关联对话状态转换

```mermaid
stateDiagram-v2
  [*] --> Writing: 原入口与会话恢复
  Writing --> LoadingEntry: 日历选择B
  LoadingEntry --> Writing: 读取成功并加载目标Session
  LoadingEntry --> EntryFailed: 读取失败
  EntryFailed --> LoadingEntry: 原日历重新选择
  EntryFailed --> Writing: 保留原编辑内容
  Writing --> ReadingThread: 点击已有卡片的Chat入口
  ReadingThread --> ThreadVisible: history与status成功
  ReadingThread --> ThreadUnknown: 连接失败或读取失败
  ThreadUnknown --> ReadingThread: 原重试或前台恢复
  ReadingThread --> SessionRecovery: HTTP401
  SessionRecovery --> Writing: 原会话恢复后重新选择
  ThreadVisible --> ThreadUnknown: 流中断后读取待核对
  ThreadVisible --> PreparingNote: 写作分栏或端侧关联对话发送
  PreparingNote --> ThreadVisible: 保存与身份匹配后向原Thread提交
  PreparingNote --> ContextFailed: 保存失败或笔记变化或超时
  ContextFailed --> PreparingNote: 用户核对原笔记后再次发送
  PreparingNote --> Writing: 关闭并取消准备，零Agent派发
  ThreadVisible --> Writing: 关闭原面板或Modal
  ReadingThread --> Writing: 关闭，旧回执拒绝
  note right of Writing
    选择记录不自动创建或切换Thread
    关闭侧会话释放其组件内草稿
    主Chat实例与任务沿原生命周期
  end note
```

图中状态用于描述页面反馈，生产代码沿原state与epoch执行。当前改动、回退及技术回执归[修复记录](../../exec/writing-linked-chat-fix-20261101.md)；初次诊断中的条件化后续项按原历史状态保留。图示不提高设备与真实模型验收状态。

## 写作页的并发操作

初始空稿若可输入，回填今日记录时可能替换刚输入的内容。仅等字体稳定无法保证记录身份，冻结每次切换会妨碍用户继续修改原稿。桌面、窄屏与内嵌写作仅在首次读取期间保留导航、稿纸和读取提示，待本次身份与编辑器确定记录后挂载正文、新建与工具。桌面在稿纸顶部显示读取进度。确定为今日创建的记录可在心情偏好读取期间编辑。创建时间缺失或属于其他日期时，先结合心情偏好确定当前稿。跨日创建新稿时立即开放编辑，同一篇的后续保存等待首次创建结束后再写入。后续跨篇交互按原规则保护编辑。

```mermaid
sequenceDiagram
    actor U as 用户
    participant A as App
    participant L as useSessionLifecycle
    participant V as voiceApi
    U->>A: 打开写作
    A->>L: 初始化当前账户的编辑器
    L->>V: listSessions
    opt 今日已有记录
        L->>V: getSession
        V-->>L: 返回记录与正文
        opt 记录创建日期缺失或不在今天
            L->>V: getPreferences
            V-->>L: 返回心情与时区
        end
    end
    L-->>A: 核对身份并设置当前记录或当日新稿
    A-->>U: 开放正文与写作工具
    U->>A: 编辑并保存
    A->>L: 保存本篇内容
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant A as App
    participant L as useSessionLifecycle
    U->>A: 首读期间请求定位
    A->>A: 保留定位请求和返回入口
    alt 切换账户
        L-->>A: 忽略前一编辑器的结果
        A-->>U: 显示新账户的读取状态
    else 首读失败
        L-->>A: 沿用独立新稿
        U->>A: 重新加载页面或重开应用
    else 当前记录就绪
        L-->>A: 结束初始化
        A->>A: 核对目标并执行仍有效的定位
        A-->>U: 到达目标，失败时保留当前稿
    end
    opt 打开旧稿后选择今日心情
        A->>L: 核对原稿并保存未提交编辑
        alt 保存成功且原稿未变
            L-->>A: 返回原编号
            A->>L: 创建当日新稿并应用所选心情
        else 保存失败或输入变化
            A-->>U: 保留原稿并提示，允许重新选择
        end
    end
```

```mermaid
stateDiagram-v2
    [*] --> 等待首篇
    等待首篇 --> 可编辑: 当前记录已确认或独立新稿就绪
    可编辑 --> 核对旧稿: 跨日选择心情
    核对旧稿 --> 可编辑: 保存成功后进入今日新稿
    核对旧稿 --> 可编辑: 保存失败或内容变化时留在原稿
    可编辑 --> 等待跳转: 选择另一篇
    等待跳转 --> 可编辑: 目标就绪或继续修改原稿
    可编辑 --> 等待首篇: 切换账户
    等待跳转 --> 等待首篇: 切换账户
```

跨篇定位遇到正在创建且未修改的空稿时，复用已发出的创建请求，允许直接读取目标记录。账户、编辑器、编号、内容及输入法状态在读取前后均须匹配。已编辑稿仍需先保存，迟到的创建结果不得切回旧稿、标记新记录已保存或改写其心情。

验收覆盖延迟读取期间无可写占位正文和提交，读取完成后按原编号编辑、保存、重开，字体替换时保留长文和选区。内嵌写作另核对初始定位、迟到读取和合成输入。

**背景与问题**　工具、外部链接与日历均可指定日记。读取期间用户可能已打开另一篇、继续输入或选择心情。中文输入法的候选文字在确认前仍留在输入框中。

**目标与边界**　保留原日记编号、输入和原保存入口。使用原日记读取、保存、心情偏好和写作事件接口。沿用原生日记与网页的授权方式。分栏、窄屏标题栏和安全区布局保持原职责。

**概念与规则**　首次读取时以已核对的日记记录编号作为保存目标。跨篇跳转须等待初始化完成，保持同一账户和原稿，切换或再次选择使旧请求失效。仅比较正文无法识别输入法候选，故合成中暂缓正文替换和焦点移动，提示从原入口重试。工具事件与超时回读使用同一判断，用户继续编辑时保留当前内容。日期已变化时，选心情沿用新建当日日记的步骤，在新建返回后核对当前账户、日记与最后一次选择。已换篇时保留新日记的心情。

[正常与异常时序、写作目标状态图](ui-guidelines-interaction.md#焦点与异步切换)与本稿的写作关联对话流程共同适用。桌面、窄屏和内嵌写作分别核对输入法选字期间到达的读取、同篇工具回读、跨日选择后换篇、保存失败和重新打开。
