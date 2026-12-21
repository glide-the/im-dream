<!-- [Sync] 2026-12-20: 补充启动层受限高度下的品牌与进度排列、纵向滚动和诊断返回。 -->
<!-- [Sync] 2026-12-20: 定义 iOS 诊断浮标与当前输入框相交时的临时避让、手动定位和清理。 -->
<!-- [Sync] 2026-12-20: 浮动入口按当前可见的诊断页与原生分享任务共同决定是否恢复。 -->
<!-- [Sync] 2026-12-20: 关于页的诊断内容按栏目可见性收起重复入口，原独立窗口继续管理自身展示。 -->
<!-- [Sync] 2026-12-20: 定义开发者页受限高度、安全区、操作反馈与采样空状态。 -->
<!-- [Sync] 2026-11-04: 角色渲染采用共享v4.2组件；保留历史呼吸图，开屏展示计时保持原规则。 -->
<!-- [Sync] 2026-11-03: 诊断浮动按钮复用启动页同源StartupArtwork深浅色SVG资源；原触摸、拖动、层级与诊断返回流程保持。 -->
<!-- [Sync] 2026-11-03: 同场景RCTAlertController窗口采用精确层级适配，原确认与系统窗口所有权保持。 -->
<!-- [Sync] 2026-11-02: 汇入同桥接诊断浮动入口、原生展示生命周期及正常/异常/状态图，原业务与验证暂停状态保持。 -->
<!-- [Sync] 2026-11-02: 展示名称沿应用名称交互稿，业务与视觉规则保持。 -->
<!-- [Sync] 2026-11-02: 登录、注册及Google原失败接入现有错误来源；原始错误限定于返回值，凭据表单和授权查询参数退出采集。 -->
<!-- [Sync] 2026-11-02: 设备构建24已覆盖安装并普通启动，模拟器与物理页面/业务验收分别记录。 -->
<!-- [Sync] 2026-11-01: 原始错误沿Next Worker、私有host状态、Python及既有NSError传递，页面直接展示和复制。 -->
<!-- [Sync] 2026-11-01: 登记普通Hermes模拟器两入口和生命周期回执，完整业务与物理设备单列。 -->
<!-- [Sync] 2026-11-01: 同步RuntimeDiagnostics、getSnapshot/subscribe及原会话观察接线，实施前正文保留历史。 -->
<!-- [Input] 本次最小异步启动需求、原Native启动与JavaScript管理器。 -->
<!-- [Output] 本次功能的页面交互、实现依据、正常/异常时序、状态与生命周期。 -->
<!-- [Pos] 移动端异步启动与开发者页正式设计；产品规则及骨架归独立PRD。 -->
<!-- [Sync] 2026-11-01: 从移动总设计拆出本次正文，迁入原四图和实现依据；新增能力未实现。 -->

<!-- [Sync] 2026-11-02: 补齐图标资源与静态启动、RN准备动画及后台/减少动态效果的生命周期图。 -->

<!-- [Sync] 2026-11-03: 原生加载占位透明铺满，每次进入展示时钟与原准备、会话并行。 -->

<!-- [Sync] 2026-11-03: 增加原控制台的单次CPU采集、线程/原命令映射、活动条带、有限采样及三类业务图。 -->
<!-- [Sync] 2026-12-20: 补齐 Android 宿主主题、启动能力未就绪与诊断摘要写入的交互合同。 -->
# 移动端异步启动与开发者页交互设计

当前应用称谓与展示范围见[名称交互设计](app-brand-interaction.md)；默认品牌为Kastention，中文应用称谓为卡片结构。

本次任务的交互正文集中在本文：[页面与操作](#页面与操作)、[实现依据与最小改动](#实现依据与最小改动)、[正常启动](#正常启动与页面加载时序当前源码)、[失败恢复](#失败与恢复时序当前源码)、[状态转换](#运行实例与页面状态转换当前源码)和[生命周期](#实例与监测生命周期)。[独立PRD](../../prd/mobile-app/mobile-startup.md)包含两页骨架。本文对应本轮源码实现；隔离技术验证、打包采用和真实设备验收分别记录。

## 背景与问题

Python已由`EmbeddedDreamBackend`在后台启动。用户需要前端在准备期间可见、开发者页可进入，以及最少的就绪和失败反馈。本文的实现依据说明现有调用链；[独立PRD](../../prd/mobile-app/mobile-startup.md)定义启动页与开发者页骨架。下文新增状态展示和入口已接入源码，程序验证范围见专项评审。

## 目标与边界

复用原后台启动和共享Promise。前端渲染原`ScreenFrame/SessionGate`，开发者页直接读取JS管理器中的启动结果。正常登录、首次业务导航、输入与发送继续原就绪和权限条件。Python内部初始化、业务接口、任务、依赖和运行参数保持原合同。

## 概念与规则

- `SessionGate`的effect发起一次`ensureStarted()`，组件直接返回原准备视图；就绪后读取原`/auth/session`，按原结果显示登录或`Business`。准备期间允许进入开发者页。
- `BackendRuntimeManager`在原Promise上保存启动中、就绪、失败、开始/结束和最后更新时间。重复调用共享原结果；页面通过管理器的`getSnapshot()/subscribe()`读取和观察变化，离页解除观察。总耗时采用单调时钟计算，原更新时间随真实启动结果记录；Native桥方法保持，错误详情沿既有返回对象传递。
- 只读开发者页复用“更多 → 设置 → 关于”入口，准备及错误视图打开同一页。页面保留原底层实例，返回时显示当前结果；输入和附件按原页面规则保留。
- 显示启动结果、总耗时、更新时间和原始错误。Python/Node/Next的单独阶段没有现成结果时显示未观测；不增加分阶段记录。本地就绪与原会话读取结果分行显示；`SessionGate`通过`recordSessionRead()`记录已有读取结果，公网连接显示未单独观测，不新增探测。
- 手动刷新重读管理器状态，原请求记录保留其原时间；刷新不启动运行库或网络探测。复制通过现有`InkRuntime.copyText`输出状态与相同错误原文，成功/失败在原位置反馈。`formatRuntimeError()`保留Error的message、stack、cause及Native返回的code、userInfo、nativeStackIOS；路径和参数按原错误保留。
- 前后台复用AppState：后台暂停页面观察，返回前台读取当前状态；原会话刷新继续合并。暂停仅描述页面观察。进程重开创建新的内存状态，原保存内容由现有业务恢复。
- 启动失败显示原错误及重开应用说明；启动在途继续等待原Promise。会话、配置和历史失败各自沿原读取重试；保留既有成功数据、输入及Thread，自动业务重发为零。Android沿当前`CAPABILITY_UNAVAILABLE`显示能力未就绪。

### 页面与操作

| 页面 | 入口与操作 | 反馈与返回 |
| --- | --- | --- |
| 启动页 | 原`SessionGate`准备视图；effect异步发起启动；可打开开发者页 | 准备中、会话检查或原错误；就绪后继续原登录或业务流程 |
| `RuntimeDiagnostics.native.tsx` | 启动视图与原`AboutView`进入同一只读页；刷新、复制 | 读取原JavaScript启动结果；原位置成功/失败提示；返回保留底层实例 |

两页产品骨架直接位于[独立PRD](../../prd/mobile-app/mobile-startup.md#页面设计)。原登录弹窗由现有`presentLogin`处理，开发者页不改登录提交或关闭次序。

### 启动页在受限高度下的布局

**背景与问题**　`StartupScreen` 原先按窗口中线定位品牌，按底边定位状态与入口。React Native Web 隔离组件在 568 × 216 时测得字标下沿为 140.08 像素，状态文字上沿为 137 像素，两个文字区域已经相交。高度降至 152 像素时，两行文字重叠。以上尺寸用于复现，不作为布局断点。

**目标与边界**　依据[应用规范](../../prd/Kastention-App-UI-Guidelines-v3.1.pdf)第 5、6、8、15、16 页和[启动页骨架](../../prd/mobile-app/mobile-startup.md#启动页)，保留字号、触控范围和 v4.2 角色比例。单独缩小角色无法覆盖多行文字与系统字号变化。采用同一纵向布局，让品牌与页脚各自占据内容所需的高度。调整限于应用内开屏，系统启动资源、屏保、后台启动与登录流程保持原规则。

**概念与规则**

1. `SessionGate` 继续覆盖并保留底层页面。开屏背景铺满窗口，内部滚动区使用平台提供的安全区域，避免重复叠加系统边距。
2. `StartupScreen` 沿用窗口尺寸计算角色大小。角色和字标在可伸展的品牌区中排列，下方依次为状态和开发者入口。高度充足时由品牌区吸收余量，维持品牌中部偏上、操作靠下的关系。高度不足时按内容自然增高，整页可纵滚，按钮保留至少 44 点触控高度。
3. 窗口转向、文字重排和滚动仅更新布局。`useStartupPresentation` 沿原前台可见时间计时。打开开发者页时暂停累计，返回后按启动和会话的最新结果恢复。

#### 正常显示与操作

```mermaid
sequenceDiagram
    actor U as 用户
    participant G as SessionGate
    participant S as StartupScreen
    participant D as RuntimeDiagnostics
    G->>S: 显示准备状态或登录检查状态
    S-->>U: 安全区内显示品牌、状态和入口
    U->>S: 横屏或放大系统文字
    S->>S: 重新排列品牌与页脚
    opt 内容高于可用区域
        U->>S: 纵向滚到开发者入口
    end
    U->>S: 点按开发者控制页
    S->>G: onDiagnostics
    G->>D: 暂停开屏可见计时并显示诊断
    D-->>U: 当前启动结果
```

#### 返回与恢复

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as RuntimeDiagnostics
    participant G as SessionGate
    participant S as StartupScreen
    U->>D: 返回
    D->>G: onBack
    opt 可见时间不足或准备仍在进行
        G->>S: 恢复开屏并显示当前进度
        S-->>U: 保留开发者入口
    end
    Note over G,S: 可见时间满足且取得结果后结束开屏
    alt 启动失败
        G-->>U: 原错误和重开说明
    else 会话读取失败
        G-->>U: 原读取错误和重试入口
    else 准备成功
        G-->>U: 按会话结果恢复业务页或登录入口
    end
```

布局切换沿用[展示状态转换](#展示状态转换)和[运行实例与页面状态转换](#运行实例与页面状态转换当前源码)。组件验收核对字标、状态和入口的实际矩形，开屏期间进入诊断再返回，确认仅初始化一次。iOS 与 Android 分别核对系统栏、底部手势区、读屏和文字缩放，浏览器组件记录仅覆盖布局与交互逻辑。

### 开发者页布局与采样反馈

#### 背景与问题

最大辅助字号下，返回和页名并排挤压，页名有字超出屏幕。横屏或按钮换行后，固定首尾挤占日志阅读区。缺少采样能力时，空图仍提示等待连续计数。线程名称沿用图线颜色时，部分浅色图例难读。

#### 目标与边界

按[应用规范](../../prd/Kastention-App-UI-Guidelines-v3.1.pdf)第 6 至 8、15 至 16 页和[开发者页骨架](../../prd/mobile-app/mobile-startup.md#开发者页)，保留系统文字缩放和完整原文。固定首尾方便阅读时直接操作，全页滚动方便矮屏阅读。高度充足时采用原固定操作区，剩余空间不足时将标题和操作并入原滚动区，返回持续固定。沿用单一 `RuntimeDiagnostics`、原订阅与 `NativeBackView`，启动、身份、采样预算、错误内容和摘要格式保持原合同。

#### 概念与规则

- `SessionGate` 的绝对覆盖层独立使用安全区。`AboutView` 沿用业务页安全区和底栏，iOS 独立诊断窗口沿用宿主约束。各入口仅处理一次安全区。
- 依据页面实际高度、操作换行和系统文字缩放预留阅读与反馈空间。常规页头标题在返回右侧换行。受限时标题移至正文首部，刷新与复制移至同一个 `ScrollView` 末尾。文字按宽度换行，长日志可选择。反馈沿用按钮下方的实时提示，反馈文本变化不切换布局或主动滚动。
- `RuntimePerformanceCharts` 按 `status` 和现有样本判断。无采样能力且无历史时只保留区标题、禁用的暂停按钮与原因。采样中等待连续样本，失败和暂停保留已有历史。趋势线和色标共享系列颜色，线程名称和编号使用主文字色。

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as RuntimeDiagnostics
  participant Manager as BackendRuntimeManager
  participant Clipboard as InkRuntime
  User->>Page: 从启动页、关于或浮动入口打开
  Page->>Manager: 读取快照并观察前台状态
  Manager-->>Page: 启动、采样和错误原文
  Page-->>User: 固定返回，按可用空间安排正文和操作
  User->>Page: 阅读日志并刷新
  Page->>Manager: getSnapshot()
  Manager-->>Page: 现有结果
  Page-->>User: 原位提示状态已刷新
  User->>Page: 复制诊断摘要
  Page->>Clipboard: copyText(当前摘要)
  Clipboard-->>Page: 写入成功
  Page-->>User: 原位提示诊断摘要已复制
  User->>Page: 返回
  Page->>Manager: 解除本页观察
  Page-->>User: 回到原页面或原弹窗
```

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as RuntimeDiagnostics
  participant Chart as RuntimePerformanceCharts
  participant Clipboard as InkRuntime
  Page->>Chart: 传入采样状态和已有样本
  alt 采样能力不可用且无历史
    Chart-->>User: 说明原因，禁用暂停
  else 读取失败且有历史
    Chart-->>User: 显示读取失败和原图时间
    Page->>Chart: 后续成功样本建立新基线
    Chart-->>User: 连续计数后恢复趋势，保留断点
  end
  User->>Page: 复制诊断摘要
  Page->>Clipboard: copyText(当前摘要)
  Clipboard-->>Page: 写入失败
  Page-->>User: 提示复制失败，保留日志和位置
  User->>Page: 再次点按复制
  Page->>Clipboard: copyText(本次摘要)
  Clipboard-->>Page: 写入成功
  Page-->>User: 原位更新反馈
```

```mermaid
stateDiagram-v2
  [*] --> Measure
  Measure --> Fixed: 阅读空间充足
  Measure --> Scroll: 剩余高度不足
  Fixed --> Scroll: 可用高度降低或文字放大后空间不足
  Scroll --> Fixed: 可用空间恢复
  Fixed --> Fixed: 刷新或复制结果
  Scroll --> Scroll: 刷新或复制结果
  Fixed --> [*]: 返回原入口
  Scroll --> [*]: 返回原入口
```

| 检查入口与条件 | 可观察结果 |
| --- | --- |
| 启动错误、普通字号、长日志 | 操作固定，复制失败重试保留原文和位置，每次点按至多一次写入，无额外启动或会话请求 |
| 关于及独立窗口、窄屏大字与矮横屏、明暗外观 | 标题完整、返回常驻、末尾操作与反馈可达，切换布局保留原观察，退出后回到原入口 |
| 无采样能力、首次采样、失败后恢复、前后台切换 | 空状态与采样能力一致，恢复后保留历史和断点，图例名称和编号使用正文色 |

### Android 宿主与诊断复制

[Android 宿主](../../../frontend/android/app/src/main/java/com/inkmemory/mobile/MainActivity.kt)通过 `ReactActivity` 继承 `AppCompatActivity`。原系统 Material 主题缺少 AppCompat 窗口属性。[应用主题](../../../frontend/android/app/src/main/res/values/styles.xml)沿用 `Theme.InkMemory` 标识，父主题采用已有依赖提供的 `Theme.AppCompat.DayNight.NoActionBar`，匹配系统明暗模式，保留原系统栏配置和单个应用页头。系统栏图标对比度、首帧颜色与底部操作可达性按明暗两种模式分别检查。

[开发者控制页](../../../frontend/src/components/RuntimeDiagnostics.native.tsx)支持长按选择单项错误，操作区按钮负责复制完整摘要。原 Android 宿主缺少该按钮调用的 `copyText`。在 [InkRuntime](../../../frontend/android/app/src/main/java/com/inkmemory/mobile/InkRuntimePackage.kt) 补齐共享方法，复用原按钮和反馈位置。诊断、对话、工具、插件、图表、写作和链接分享沿用各自原有的文本来源与触发条件。启动失败时只开放原诊断路径，业务入口仍由启动结果和会话控制。

#### 复制正常时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Gate as SessionGate
  participant Manager as BackendRuntimeManager
  participant Host as InkRuntime
  participant Page as RuntimeDiagnostics
  participant Clipboard as ClipboardManager
  Gate->>Manager: ensureStarted()
  Manager->>Host: ensureStarted()
  Host-->>Manager: CAPABILITY_UNAVAILABLE
  Manager-->>Gate: 保留失败快照，停止会话读取流程
  User->>Gate: 打开开发者控制页
  Gate->>Page: 展示已有启动结果
  User->>Page: 复制诊断摘要
  Page->>Host: copyText(formatRuntimeDiagnostics(snapshot))
  Host->>Clipboard: setPrimaryClip 原文，Android 13 起标记敏感内容
  Clipboard-->>Host: 写入调用完成
  Host-->>Page: Promise 完成
  Page-->>User: 诊断摘要已复制
```

#### 失败与恢复时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as RuntimeDiagnostics
  participant Host as InkRuntime
  participant Gate as SessionGate
  User->>Page: 复制诊断摘要
  Page->>Host: copyText 当前摘要
  Host-->>Page: 剪贴板服务不可用或写入异常，拒绝 Promise
  Page-->>User: 复制失败，请重试。保留当前快照和阅读位置
  opt 用户再次点击
    User->>Page: 复制诊断摘要
    Page->>Host: copyText 点击时的摘要
    Host-->>Page: 本次写入结果
    Page-->>User: 原位置显示本次结果
  end
  User->>Page: 点击返回或触发系统返回
  Page->>Gate: 关闭诊断视图并释放观察
  Gate-->>User: 原启动失败提示
```

#### 复制状态与验收

```mermaid
stateDiagram-v2
  [*] --> Ready: 查看启动失败结果
  Ready --> Writing: 前台点击复制
  Writing --> Writing: 忽略重复点击
  Writing --> Copied: 写入完成
  Writing --> Failed: 写入失败
  Failed --> Writing: 用户重试
  Copied --> Writing: 用户再次复制
  Ready --> [*]: 返回
  Writing --> [*]: 返回后忽略迟到提示
  Copied --> [*]: 返回
  Failed --> [*]: 返回
```

暂停观察或快照处于 `idle` 时禁用复制。写入只传入原文，Android 13 及更高版本在剪贴板描述中设置 `ClipDescription.EXTRA_IS_SENSITIVE`。复制操作不读取剪贴板，不在日志或网络中附带复制文本，不申请额外权限。按[启动需求](../../prd/mobile-app/mobile-startup.md#android-启动与诊断摘要)检查显式写入次数、拒绝后手动重试、后台恢复和两种返回路径。全程保持原 `CAPABILITY_UNAVAILABLE`，会话读取、登录和自动重启次数均为零。

### v4.2一体化角色（现行）

`StartupScreen.native.tsx`与`IdleScreenSaver.native.tsx`共用`StartupArtwork.native.tsx`。开屏传入默认`happy`模式，屏保传入`clock`及当日已知心情；脸型直接承载表盘。iOS通过`InkKastentionClock`绘制原七条路径、十二时位、三针、三条发丝和数字时间，Core Animation执行预设关键帧。可见且前台时仅保留一个整秒Timer；隐藏、后台及卸载释放计时，减少动态效果时直接定位指针并取消形变。具体关键帧与共享结构归[屏保技术设计](mobile-background-execution-technical.md)及用户[v4.2规范](../../prd/Kastention-时钟交互规范-v4.2.md)。

最低1000ms展示仍由`useStartupPresentation`累计；展示时长与角色动效分别持有生命周期。下方旧呼吸参数及相关图示保留为历史记录，其渲染规则由本节替代。诊断按钮和系统加载占位继续使用原同源静态资源；业务页面、导航、认证和底层草稿保持原入口。

### 2026-11-02 图标与启动插画

本节保留首轮位图实现与三张历史交互图。现行渲染以[v4.2一体化角色](#v42一体化角色现行)为准；透明布局沿下方矢量章节，第一张AppIcon继续沿本节资源。

`Assets.xcassets/AppIcon.appiconset`使用第一张用户参考图重建的1024×1024 RGB PNG。工程Debug与Release均指定`AppIcon`，Asset Catalog加入应用Resources阶段。第二张1254×1254图片保留原始字节，分别供Asset Catalog和Metro打包；来源及摘要见[实施记录](../../exec/mobile-app-branding-20261102.md)。

`Info.plist`通过`UILaunchStoryboardName=LaunchScreen`选择静态启动画面。`InkMemoryApp.ReactNativeAppView`将同一Storyboard作为`RCTRootView.loadingView`，填充当前主题背景，首个RN内容到达时按原生命周期移除。系统启动背景采用既有浅色/系统深色背景值；应用偏好在宿主加载后按原主题生效。

`SessionGate`仅在未持有会话且`loading`期间挂载`StartupArtwork.native.tsx`。组件使用原图、`Animated.loop`和Native driver在1至1.035倍之间呼吸，每方向1200ms，动画工作项设置`isInteraction=false`。这些参数定义视觉节奏。就绪、失败和会话结果仍由原管理器与会话读取决定。

组件挂载时默认静态展示，读取`AccessibilityInfo.isReduceMotionEnabled`并监听后续变更；偏好读取失败保持静态。只有可见、前台且减少动态效果关闭时播放。打开开发者页传入`visible=false`；后台和减少动态效果变更均停止并复位。组件卸载时停止动画并解除全部监听。插画不接收触控，退出无障碍阅读顺序；状态文本和原按钮保持可用。RN图片尺寸180×180，短视口允许收缩并通过contain完整显示。

当前交付为源码及技术验证；完整包体、设备冷启动和系统桌面图标的实际采用见实施记录。Apple资源合同参考[图标配置](https://developer.apple.com/documentation/xcode/configuring-your-app-icon)与[启动屏幕](https://developer.apple.com/documentation/xcode/specifying-your-apps-launch-screen)，查阅：2026-11-02。

#### 正常展示时序

```mermaid
sequenceDiagram
    actor User as 用户
    participant OS as iOS
    participant Host as ReactNativeAppView
    participant Gate as SessionGate
    participant Art as StartupArtwork
    participant Runtime as BackendRuntimeManager
    User->>OS: 打开应用
    OS-->>User: LaunchScreen静态插画
    OS->>Host: 创建应用视图
    Host-->>User: RCTRootView.loadingView沿用静态插画
    Host->>Gate: RN首个内容
    Gate->>Runtime: ensureStarted()
    Gate->>Art: loading期间挂载
    Art-->>User: 前台且允许动态效果时呼吸
    Runtime-->>Gate: 原就绪结果
    Gate->>Gate: 原loadBrowserSession()
    Gate->>Art: 读取结束后卸载
    Gate-->>User: 原登录或业务页面
```

#### 异常与恢复时序

```mermaid
sequenceDiagram
    actor User as 用户
    participant Gate as SessionGate
    participant Art as StartupArtwork
    participant System as AppState与AccessibilityInfo
    participant Runtime as BackendRuntimeManager
    User->>Gate: 打开开发者控制页
    Gate->>Art: visible=false
    Art->>Art: stop并复位
    Gate-->>User: 原运行状态及错误
    User->>Gate: 返回
    Gate->>Art: 准备仍在途则visible=true
    System-->>Art: 后台或减少动态效果开启
    Art->>Art: stop并复位
    System-->>Art: 前台且减少动态效果关闭
    Art->>Art: 可见时恢复呼吸
    Runtime-->>Gate: 原启动失败
    Gate->>Art: 卸载并解除监听
    Gate-->>User: 原错误及重开说明
```

#### 插画状态转换

```mermaid
stateDiagram-v2
    [*] --> SystemStatic: 系统启动
    SystemStatic --> NativeStatic: RCTRootView加载
    NativeStatic --> Static: SessionGate准备视图
    Static --> Breathing: 可见且前台且允许动态效果
    Breathing --> Static: 后台或开发者页或减少动态效果
    Static --> Removed: loading结束
    Breathing --> Removed: loading结束
    Removed --> [*]: 原登录或业务或失败反馈
```

### 透明矢量开屏（历史渲染与保留布局）

本节保留原呼吸实现和三幅历史业务图；透明边缘与安全区布局继续采用，角色动效以[v4.2一体化角色](#v42一体化角色现行)为准。

背景与问题：用户要求第二张图转换为透明矢量，并纠正开屏布局。首轮PNG包含米色纸张，图像方框与页面背景分别显示；应用名称、加载指示与开发者操作集中在同一纵向组内。当前选定路径重绘加原主题布局，图形保留轮廓、五官及蓝白帽子。

目标与边界：`StartupScreen.native.tsx`承载原准备反馈及每次打开的最低一秒展示。`BackendRuntimeManager`、会话读取、登录、错误与恢复规则沿原入口；当前计时及覆盖条件见[每次打开的1秒开屏](#每次打开的1秒开屏与透明占位2026-11-03)。

概念与规则：`src/assets/startup-artwork.json`保存七条真实路径；`StartupArtwork.native.tsx`复用现有`react-native-svg`绘制，填充仅用于帽子与五官，角色脸部及画布透明。轮廓和五官使用`currentColor`及当前`color-text-primary`；蓝白色块保留参考图配色。`sync-startup-artwork.mjs`从同一数据生成独立`startup.svg`及iOS深浅色SVG，iOS文字色读取既有`inkColors.ts`。Asset Catalog开启`preserves-vector-representation`，系统启动画面的背景继续由`LaunchBackground`提供。

布局：页面填充现有`color-bg-app`，中部品牌区包含矢量角色及`InkLabel`字标，现有Excalifont和Xiaolai按文字分段。角色尺寸为视口高度26%、宽度44%与176中的最小值，宽高相同；字标24px、行高32，角色与字标间距12。品牌区底部内距36，使角色中心位于可用安全区中点上方40。Storyboard同样以安全区中心减40定位，尺寸采用相同约束。底部反馈区位于安全区底部8，状态13px、辅助入口12px，开发者入口触控高度44；角色、字标与底部区域独立。

准备文案为“正在准备”，会话读取文案沿原“正在检查登录状态”。系统启动与RN加载仅显示静态角色，首个RN内容显示字标及底部状态。动画继续原1至1.035呼吸、后台暂停、诊断隐藏暂停及减少动态效果规则，所有观察在组件卸载时释放。产品骨架见[启动PRD](../../prd/mobile-app/mobile-startup.md#启动页)；资源、取舍和本轮验证见[矢量纠正记录](../../exec/mobile-app-branding-20261102.md#透明矢量与布局纠正)。

#### 透明开屏正常时序

```mermaid
sequenceDiagram
    actor User as 用户
    participant Native as LaunchScreen与RCTRootView
    participant Gate as SessionGate
    participant Screen as StartupScreen
    participant Art as StartupArtwork
    participant Runtime as BackendRuntimeManager
    Native-->>User: 主背景上的静态主题矢量
    Gate->>Runtime: ensureStarted()
    Gate->>Screen: loading期间挂载
    Screen->>Art: 共享路径及当前主题文字色
    Screen-->>User: 居中品牌及独立底部反馈
    Art-->>User: 前台允许动态效果时呼吸
    Runtime-->>Gate: 原就绪结果
    Gate->>Gate: 原loadBrowserSession()
    Gate->>Screen: 会话读取完成后卸载
    Gate-->>User: 原登录或业务页面
```

#### 透明开屏异常与恢复

```mermaid
sequenceDiagram
    actor User as 用户
    participant Gate as SessionGate
    participant Screen as StartupScreen
    participant Art as StartupArtwork
    participant Runtime as BackendRuntimeManager
    User->>Screen: 点击底部开发者控制页
    Screen->>Gate: onDiagnostics()
    Gate->>Art: visible=false并暂停复位
    Gate-->>User: 原诊断状态与错误
    User->>Gate: 返回
    Gate->>Art: 准备在途时恢复visible
    Runtime-->>Gate: 原启动拒绝
    Gate->>Screen: loading结束并卸载
    Art->>Art: 释放动画及监听
    Gate-->>User: 原失败反馈与重开说明
```

#### 透明开屏状态

```mermaid
stateDiagram-v2
    [*] --> NativeStatic: 系统启动与RN加载
    NativeStatic --> Preparing: SessionGate等待原启动
    Preparing --> CheckingSession: 原启动成功
    Preparing --> Failed: 原启动拒绝
    CheckingSession --> OriginalPage: 原会话读取结束
    Failed --> [*]: 原重开应用流程
    OriginalPage --> [*]: 原登录或业务页面
    state Preparing {
        [*] --> Static
        Static --> Breathing: 可见且前台且允许动态效果
        Breathing --> Static: 后台或诊断或减少动态效果
    }
```

### 每次打开的1秒开屏与透明占位（2026-11-03）

背景与问题：用户确认首次开屏角色四周出现方框，要求每次打开App显示1秒动画。当前安装的Simulator资产包含透明SVG及Vector记录，原`RCTRootView.layoutSubviews`只对loadingView居中；Storyboard固定画布与实际宿主尺寸具有差异。本轮统一占位边界，并增加独立的展示计时。

目标与边界：原后台启动、会话读取和账户状态继续执行；开屏展示与这些请求并行。`SessionGate`保持原账户子树挂载，以绝对定位的`StartupScreen`覆盖当前内容。覆盖期间关闭底层触控和无障碍入口，展示完成恢复当前实例；业务恢复和APP-04暂停范围保持原状态。

概念与规则：`startupPresentation.ts`定义用户指定的1000ms展示。原500ms单方向呼吸常量保留历史导出，现行`StartupArtwork`采用v4.2发丝关键帧。`useStartupPresentation.native.ts`通过`performance.now()`累计前台无遮挡时间，只接收`SessionGate`原AppState观察的回调。初次挂载开始一个周期，实际进入background重置下一次1秒；inactive暂停当前剩余时间，active继续。诊断及loggingIn遮挡期间取消自有timer并保存剩余，解除遮挡后继续；卸载取消timer。系统减少动态效果保留相同展示时长，角色取消形变。

`showStartup`满足展示计时在途或原未登录准备在途时为true；最低一秒结束后，原准备仍在途则继续反馈。会话有效时原业务子树可在覆盖下挂载，原请求沿自身条件执行。完成和失败按原结果显示，额外运行库初始化、业务提交或任务重发为零。登录原生窗口内的诊断浮动入口沿原条件可达；业务开屏期间由屏内入口打开原诊断内容。

透明边缘：RN `StartupArtwork`的动画容器及Svg明确设置透明背景、borderWidth=0；原七条路径保持。Storyboard imageView设置opaque=NO。主入口使用同文件内的`StartupReactRootView`，在`super.layoutSubviews()`后将`loadingView.frame`设为`bounds`；loadingView.backgroundColor为clear、isOpaque=false，主背景由宿主所有。当前修订覆盖源码及技术合同，新包首次设备画面单列验收。

#### 每次打开正常时序（历史呼吸文案，展示计时继续采用）

```mermaid
sequenceDiagram
    actor User as 用户
    participant Native as StartupReactRootView
    participant Gate as SessionGate
    participant Timing as useStartupPresentation
    participant Page as 原账户页面
    User->>Native: 打开App
    Native-->>User: 随宿主铺满的透明加载占位
    Gate->>Timing: 初次挂载
    Timing-->>Gate: visible=true
    Gate-->>User: StartupScreen与一秒呼吸
    Gate->>Gate: 原ensureStarted与loadBrowserSession
    Gate->>Page: 会话有效时挂载原实例
    Timing-->>Gate: 可见前台累计1000ms
    Gate-->>User: 原准备结束后显示原页面
    User->>Gate: background后重新进入active
    Gate->>Timing: 原AppState回调
    Timing-->>Gate: 重置一秒并覆盖原页面
    Page->>Page: 页面与草稿保持挂载
    Timing-->>Gate: 当前可见前台累计1000ms
    Gate-->>User: 恢复当前页面
```

#### 遮挡、失败与恢复时序

```mermaid
sequenceDiagram
    actor User as 用户
    participant Gate as SessionGate
    participant Timing as useStartupPresentation
    participant Runtime as BackendRuntimeManager
    User->>Gate: 展示期间打开开发者页
    Gate->>Timing: unobscured=false
    Timing->>Timing: 暂停timer并保存剩余时长
    Runtime-->>Gate: 原准备成功或失败结果
    Gate-->>User: 原诊断状态与错误
    User->>Gate: 返回
    Gate->>Timing: 前台无遮挡
    Timing->>Timing: 继续剩余可见时长
    Timing-->>Gate: 最低展示完成
    Gate-->>User: 原业务、登录或失败反馈
```

#### 展示状态转换

```mermaid
stateDiagram-v2
    [*] --> Presenting: 冷启动
    Presenting --> Paused: 诊断或登录遮挡或inactive
    Paused --> Presenting: active且无遮挡
    Presenting --> Preparing: 1000ms完成且原准备在途
    Presenting --> OriginalPage: 1000ms完成且原准备结束
    Preparing --> OriginalPage: 原准备结束
    OriginalPage --> Presenting: background后active，重置1000ms
    Presenting --> Presenting: background后active，重置1000ms
    Paused --> Presenting: background后active，重置1000ms
    OriginalPage --> OriginalPage: 单独inactive后active
```

产品骨架和规则归[启动PRD](../../prd/mobile-app/mobile-startup.md)，定位、方案判断及本轮定向回执归[执行记录](../../exec/mobile-startup-entry-20261103.md)。原时序图保留其阶段语义。

### 实现依据与最小改动

| 对象 | 当前实现 | 本轮最小接线 |
| --- | --- | --- |
| Python启动 | [EmbeddedDreamBackend](../../../frontend/ios/InkMemory/EmbeddedDreamBackend.swift)在后台串行队列执行；[DreamPython](../../../frontend/ios/InkMemory/DreamPython.m)初始化进程内解释器 | 复用该后台路径，初始化内部顺序保持 |
| 启动调用 | [BackendRuntimeManager](../../../frontend/src/runtime/BackendRuntimeManager.ts)共享一个Promise，原生合并waiters | 同一模块保存启动中、就绪或失败结果，供页面读取 |
| 前端呈现 | [SessionGate](../../../frontend/src/platform/SessionGate.native.tsx)先渲染准备视图，effect内等待启动结果 | 准备视图与开发者页保持可操作；启动成功继续原会话读取 |
| 本地服务 | [iOS组合根](../../../backend/mobile_runtime/ios.py)依原顺序装配适配、Factory、路由、HTTP与Next | 保留原完整ready条件，业务操作按依赖开放 |
| 运行状态 | Native已有启动完成或拒绝结果 | 在原JavaScript启动管理器记录开始、结束、最后更新时间和原始错误；总耗时由单调时钟计算 |
| 开发者页 | 原设置关于入口位于已登录业务内 | 关于和准备视图复用同一只读叶页，读取原JavaScript结果。Android 宿主补齐共享的 `copyText` 方法 |
| 公网连接 | 原登录和业务请求拥有各自传输结果 | 单独显示原会话读取结果，公网标为未单独观测；刷新不发探测请求 |

启动结果中的ready继续表示原本地装配完成，账户、配置及业务请求继续原校验。JS管理器的状态随原Promise更新；刷新仅重读本地状态，错误按startup、session、config、catalog、login、registration、google来源分别保留最近一次原文与时间。读取成功保留最近错误，当前就绪及会话状态独立更新。页面离开释放观察，原运行实例继续其既有生命周期。

Python初始化失败沿原错误反馈；当前Node一次性初始化及部分绑定保留原恢复边界。开发者页不提供重启；用户重开应用沿原路径恢复。已ready后的登录或数据失败仅重读对应请求。后台切换、进程重开及任务恢复继续原规则。

### 原始错误记录

`BackendRuntimeManager.recordError()`只写当前进程内的固定来源槽位：启动Promise拒绝、`SessionGate`原会话读取失败、`useNativeChatSetup`原配置及目录读取失败，以及原登录展示、注册反馈、Google系统授权和登录文档加载失败。后续同来源失败覆盖上一条；页面离开与请求恢复保留记录，进程重开释放。已取消或离页读取的错误沿原取消规则处理。页面刷新读取该快照，无额外请求、轮询或持久化。

Next启动失败通过现有`worker.mjs`的`parentPort`发送`next_error`原文，原`console.error`继续输出。`host.cjs`保留原监听/失败判定，在原私有认证status帧的`web.error`中返回原文；仅收到错误日志时继续原运行状态。`ios_claude_transport.start_native_web()`沿原失败判定抛出`web.error`，缺少原文时使用原code；控制帧沿已有16MiB读取上限。`EmbeddedDreamBackend`与`InkRuntime`沿原NSError回传，React Native既有`userInfo`携带具体错误，原Native方法与启动线程保持。

启动状态下方直接展示错误日志，日志展示与复制使用完整原文；页面采集范围限定为上述调用返回的错误。请求权限、认证、DTO、输入、任务执行及恢复路径保持原合同。

### 正常启动与页面加载时序（当前源码）

```mermaid
sequenceDiagram
  actor U as 用户
  participant SG as App / SessionGate
  participant RM as BackendRuntimeManager
  participant ED as EmbeddedDreamBackend.shared
  participant PY as mobile_runtime.ios
  participant NX as 原Node / Next
  SG-->>U: 原准备视图及开发者入口
  SG->>RM: effect调用原ensureStarted
  RM->>ED: 原共享启动
  ED->>PY: 后台初始化
  ED->>NX: 原顺序启动和绑定
  NX-->>ED: 原本地就绪结果
  ED-->>RM: 原启动完成
  RM-->>SG: subscribe通知就绪状态
  SG->>NX: 原GET /auth/session
  NX-->>SG: 原认证结果
  SG-->>U: 原登录入口或原Business
```

### 失败与恢复时序（当前源码）

```mermaid
sequenceDiagram
  actor U as 用户
  participant SG as SessionGate
  participant RM as BackendRuntimeManager
  participant DV as RuntimeDiagnostics
  RM-->>SG: 原启动拒绝
  SG-->>U: 启动失败及开发者入口
  U->>DV: 查看状态
  DV->>RM: getSnapshot读取原启动结果
  RM-->>DV: 失败、耗时、原更新时间、错误原文
  U->>DV: 刷新或复制
  DV->>RM: 只重读当前结果
  DV-->>U: 原位置反馈
  Note over SG,DV: 运行库失败按原边界重开应用，业务读取失败沿原入口重试
```

### 运行实例与页面状态转换（当前源码）

```mermaid
stateDiagram-v2
  [*] --> 尚未启动
  尚未启动 --> 启动中: 原ensureStarted
  启动中 --> 就绪: 原启动完成
  启动中 --> 失败: 原启动拒绝
  就绪 --> 就绪: 页面及前后台切换
  失败 --> [*]: 进程结束
  就绪 --> [*]: 进程结束
```

```mermaid
stateDiagram-v2
  [*] --> 准备视图
  准备视图 --> 会话检查: 原本地ready
  准备视图 --> 本地错误: 原启动失败
  本地错误 --> 开发者页: 用户进入
  会话检查 --> 原登录或业务页: 原认证结果
  会话检查 --> 原读取错误: 原请求失败
  原读取错误 --> 会话检查: 原读取重试
  准备视图 --> 开发者页: 用户进入
  原登录或业务页 --> 开发者页: 原设置关于入口
  开发者页 --> 当前返回页面: 用户返回
```

### 实例与监测生命周期

| 对象 | 创建与持有 | 离页、后台和结束 |
| --- | --- | --- |
| App与RN | 原应用进程与Root | 前后台沿原回调，进程结束释放 |
| Python、Node、Next及HTTP | 原Native单例、后台队列及原组合根 | 页面切换保持，进程重开重新初始化 |
| 启动结果 | 原`BackendRuntimeManager`模块，共享Promise | 页面读取相同内存结果，JS重建后沿原Native所有者调用 |
| `RuntimeDiagnostics`观察 | 当前可见页面的JS观察及AppState监听 | 离页解除，后台暂停，前台重读；无常驻轮询 |
| Business与任务 | 原会话、组件、Factory及持久化服务 | 原输入保持、身份释放、Stop及恢复规则继续执行 |

该启动展示方案的设计与验证归[评审记录](../../exec/mobile-startup-design-review-20261101.md)，保留其原阶段范围；后续CPU采样按本文“CPU与任务活动采样”专项定义。[前稿](history/mobile-startup-expanded-draft-20261101.md)保留历史原文。

### 本轮接线与验证边界

`SessionGate`在原业务视图上覆盖`RuntimeDiagnostics`，准备期间、失败或会话完成时保持该页，返回后显示当前原页面。`AboutView.native`显示同一组件，关于页面及底层Business继续原所有权。两处入口均收起键盘。开发者页直接显示并复制原错误，保留Native顶层code和userInfo中的具体原因；`NSLocalizedDescription`置于错误块首行。

启动失败后，`SessionGate`保持失败反馈，前台回调不重新派发部分初始化；原会话读取失败沿原重试执行。完整业务、真实平台生命周期与实际安装采用按[专项记录](../../exec/mobile-startup-design-review-20261101.md)验收。

### 模拟器采用与剩余范围

iPhone16 Plus / iOS18.6已采用本次普通入口Hermes，准备期与关于入口、就绪/失败反馈、只读刷新、系统剪贴板、前后台及返回通过。模拟器Native和运行资源复用原0.1.0/17；物理设备构建24已完成覆盖安装与普通启动，物理页面和业务验收单列。原会话读取经一次原入口重试恢复；配置和Agent目录读取失败保留，完整业务待验收。端口暂停/恢复、源码摘要与实际界面证据归[专项记录](../../exec/mobile-startup-design-review-20261101.md#模拟器验证2026-11-01)。


## 账号错误接入（2026-11-02）

`InkAccountLogin.swift`按configuration、authorization-configuration、system-authorization、callback记录原NSError或HTTP状态；取消系统授权继续原恢复流程。`MobileHostViewController`接收本地主框架的`AuthEntry`公开失败码及options读取失败，文档加载失败保留domain、code与localizedDescription。`InkRuntime`通过`InkAccountError`通知已挂载的`SessionGate`，写入原进程内快照；开发者页读取与复制相同快照。退出页面及成功重试保留最近错误，进程重开释放。Google回调URL仅记录配置中的公开URI，授权code、state、Cookie、密码和表单正文退出采集。

```mermaid
sequenceDiagram
  actor User as 用户
  participant Entry as AuthEntry
  participant Host as MobileHostViewController
  participant Runtime as InkRuntime
  participant Gate as SessionGate
  participant Manager as BackendRuntimeManager
  participant Page as RuntimeDiagnostics
  User->>Entry: 进入注册或Google登录
  Entry-->>Host: inkHostState公开认证失败或options错误
  Host-->>Runtime: hostStateDidChange.authError
  Runtime-->>Gate: InkAccountError
  Gate->>Manager: recordError固定来源
  User->>Page: 关闭登录页并进入开发者控制页
  Page->>Manager: getSnapshot及subscribe
  Manager-->>Page: 最近一次原文、来源、时间
  User->>Page: 刷新或复制
  Page->>Manager: 读取同一快照
  Note over Page,Manager: 原请求与凭据提交保持零重放
```

页面、页面状态、刷新行为与既有图保持一致。此修订增加观测来源，启动实例、认证状态机、权限和业务接口保持原所有权；真机接线与完整Google身份验证分别登记。

## 登录后开发者入口与App弹窗（2026-11-02）

### 背景与问题

原SessionGate内联入口随正常业务children显示而退出可见区域，关于页入口需额外导航。App原生Modal拥有独立展示层，业务根View的zIndex无法覆盖全部自有弹窗。发现及范围归[APP-05](../../exec/app-experience-diagnostics-overlay-20261102.md)。

### 目标与边界

使用同一UIWindowScene内的单个非key展示窗口，保持原业务窗口。逐弹窗复制入口会产生多处接线；另建诊断运行库会分离状态来源。当前选择由原InkRuntime持有展示实例，诊断叶子复用原RCTBridge与BackendRuntimeManager。

### 概念与规则

SessionGate依据原已登录或loggingIn状态、当前诊断页可见性及主题调用configureDiagnosticsOverlay，原账户刷新、beforeRelease、children和注销接口保持。折叠窗口只命中按钮；打开时在原bridge按需挂载InkRuntimeDiagnostics叶子，继续使用RuntimeDiagnostics的原快照、日志、刷新、复制与前后台观察。

浮动入口使用启动页的透明角色图形。`StartupArtwork.native.tsx`读取`src/assets/startup-artwork.json`；现有`sync-startup-artwork.mjs`从同一数据生成iOS `StartupArtwork.imageset`深浅色SVG，系统启动页和诊断按钮共用该资源集。按钮通过原生UIImage加载资源并保留原始蓝白填充及主题线稿色，在原44点按钮内等比完整展示。诊断入口保持静态，启动页与屏保的v4.2动效由共享StartupArtwork组件所有。原无障碍名称、可见性、点击、拖动、窗口层级、安全区和业务返回流程保持。

诊断展示期间临时隐藏原窗口的无障碍元素，返回恢复原属性、释放诊断根及其订阅。原窗口保持key身份，业务页面及弹窗保持实例。场景断开、桥接失效、登出、会话丢失和SessionGate卸载释放或撤销该展示层；场景恢复只采用最近展示配置。新增展示不初始化第二个后端，不创建日志服务，不新增认证接口。

### 浮动入口正常时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Gate as SessionGate
  participant Runtime as InkRuntime
  participant Overlay as NativeDiagnosticsOverlay
  participant Business as 原业务页面或Modal
  participant Page as RuntimeDiagnosticsWindow
  participant Manager as BackendRuntimeManager
  Gate->>Runtime: configureDiagnosticsOverlay 原session或loggingIn及主题
  Runtime->>Overlay: 绑定原场景与原RCTBridge并显示按钮
  User->>Business: 栏目切换、输入、打开App自有Modal
  Note over Business,Overlay: 按钮矩形以外触摸继续交给原窗口
  User->>Overlay: 点击浮动按钮
  Overlay->>Business: endEditing及保存原无障碍属性
  Overlay->>Page: 同桥接挂载InkRuntimeDiagnostics叶子
  Page->>Manager: getSnapshot及subscribe
  Manager-->>Page: 原启动结果与错误日志
  User->>Page: 刷新或复制
  Page->>Manager: 读取原快照
  Page->>Runtime: 原copyText（复制动作）
  Runtime-->>Page: 原位置复制结果
  User->>Page: 返回
  Page->>Runtime: dismissRuntimeDiagnostics
  Runtime->>Overlay: close
  Overlay->>Page: 卸载叶子并释放观察
  Overlay->>Business: 恢复原无障碍属性和原页面可操作状态
```

### 展示失败与恢复

```mermaid
sequenceDiagram
  actor User as 用户
  participant Gate as SessionGate
  participant Runtime as InkRuntime
  participant Scene as UIWindowScene
  participant Overlay as NativeDiagnosticsOverlay
  participant Page as RuntimeDiagnostics
  participant Manager as BackendRuntimeManager
  Gate->>Runtime: configureDiagnosticsOverlay enabled
  alt 场景暂未处于前台或缺少key窗口
    Runtime->>Runtime: 保存本次配置
    Scene-->>Runtime: didActivateNotification
    Runtime->>Overlay: 使用原桥接应用已保存配置
  else 场景就绪
    Runtime->>Overlay: 显示浮动按钮
  end
  User->>Overlay: 打开诊断
  Overlay->>Page: 挂载原诊断叶子
  Page->>Manager: 读取原失败记录
  User->>Page: 复制
  Page->>Runtime: copyText
  Runtime-->>Page: 复制失败
  Page-->>User: 复制失败，请重试
  User->>Page: 再次复制
  Page->>Runtime: copyText 相同快照
  Runtime-->>Page: 复制成功
  Scene-->>Page: 原AppState进入后台
  Page->>Manager: 暂停观察
  Scene-->>Page: 原AppState回到前台
  Page->>Manager: 重读并恢复观察
  alt 原会话丢失或原登录取消
    Gate->>Runtime: configureDiagnosticsOverlay disabled
    Runtime->>Overlay: 关闭诊断并隐藏按钮
    Overlay->>Page: 卸载并恢复原窗口无障碍属性
  else 用户返回
    User->>Page: 返回原页面或弹窗
    Page->>Runtime: dismissRuntimeDiagnostics
    Runtime->>Overlay: close并保留原页面实例
  end
```

### 展示状态

```mermaid
stateDiagram-v2
  [*] --> Hidden: 准备或未登录，原内联入口保留
  Hidden --> WaitingScene: 登录页打开或原会话有效
  WaitingScene --> Floating: 原场景激活且原key窗口存在
  Floating --> Diagnostics: 点击按钮并收起键盘
  Diagnostics --> Floating: 返回并卸载诊断叶子
  Diagnostics --> Diagnostics: 刷新或复制；原位置反馈
  Floating --> Hidden: 原会话丢失或登录取消
  Diagnostics --> Hidden: 原会话丢失或登录取消
  Floating --> Released: 场景断开或桥接invalidate
  Diagnostics --> Released: 场景断开或桥接invalidate
  Released --> WaitingScene: 原桥接保留且新场景激活
  Released --> [*]: 桥接释放
```

AppState后台暂停与前台重读沿RuntimeDiagnostics原生命周期执行，展示状态与原业务任务状态分别维护。

### 关于页内的开发者入口

**背景与问题**　从关于进入开发者控制页后，登录后的浮动按钮仍可再次打开同一内容。系统最大辅助字号下，浮动按钮遮住标题中的“控”。因为按钮可以拖动，给标题预留固定右边距仍会遮盖其他位置的内容。

**目标与边界**　[开发者页](../../prd/mobile-app/mobile-startup.md#开发者页)可见期间收起重复入口，保留原窗口、按钮位置、诊断数据和业务现场。独立窗口自身使用 `setEnabled(false)` 会关闭其诊断视图。登录后业务子树中的诊断页与[原生分享卡片](react-native-web-project-structure.md#ios-分享卡片与诊断浮动入口)分别申请隐藏，`SessionGate` 统一决定入口状态。启动页沿原 `diagnostics` 状态，独立 `RuntimeDiagnosticsWindow` 沿原窗口开关。

**概念与规则**　`StoryWorkspaceSettingsPage` 将当前栏目状态经 `AboutView` 的 `active` 传给 `RuntimeDiagnostics`。业务诊断页在此页处于当前栏目时申请隐藏，失活或卸载时释放自身的申请。分享卡片、长图生成或下载仍在进行时继续隐藏。全部申请释放后恢复原资格判断。`SessionGate` 根据最新会话、登录展示状态和启动诊断状态重新计算 `enabled`。主题变化沿用当前可见性。iOS 在同一场景复用原 `NativeDiagnosticsOverlay`，保留原拖动位置与安全区调整。该状态变化只影响入口展示。

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as RuntimeDiagnostics
  participant Gate as SessionGate
  participant Runtime as InkRuntime
  User->>Page: 从关于打开控制页
  Page->>Gate: 报告业务子树中的诊断页可见
  Gate->>Runtime: 隐藏浮动入口
  User->>Page: 切换栏目或返回关于
  Page->>Gate: 释放可见状态
  alt 全部业务申请已释放且原入口当前可用
    Gate->>Runtime: 恢复原入口和当前位置
  else 仍有分享申请或原入口不可用
    Gate->>Runtime: 保持隐藏
  end
  opt 切回仍保留控制页的栏目
    Page->>Gate: 再次报告可见
    Gate->>Runtime: 隐藏浮动入口
  end
```

```mermaid
stateDiagram-v2
  [*] --> Floating: 会话有效且原入口可用
  Floating --> AboutDiagnostics: 从关于进入控制页，隐藏重复入口
  AboutDiagnostics --> Floating: 切换栏目或返回且全部申请释放、原资格仍有效
  AboutDiagnostics --> Sharing: 切换栏目或返回，分享仍在进行
  Floating --> Sharing: 分享卡片打开
  Sharing --> Floating: 全部申请释放且原资格仍有效
  Sharing --> AboutDiagnostics: 分享结束时业务诊断页仍可见
  Sharing --> Hidden: 退出登录或原入口不可用
  Floating --> AboutDiagnostics: 切回控制页所在栏目
  AboutDiagnostics --> Hidden: 会话失效或退出登录
  Hidden --> Floating: 登录窗口展示或会话恢复，原入口可用
  Floating --> SeparateWindow: 点击浮动按钮
  SeparateWindow --> Floating: 原窗口返回
  SeparateWindow --> Hidden: 取消登录或会话失效
```

异常与恢复沿用上方“展示失败与恢复”时序。组件验证应覆盖切换栏目、返回关于、会话失效、主题切换、启动页和独立窗口，核对原登录流程、草稿、订阅与请求次数。模拟器另验大字标题无遮挡，返回后按钮在原可用位置。

### 输入框与浮动入口

**背景与问题**　按规范第 6、8、15、16 页核对键盘、安全区、操作恢复与触控。375 点宽模拟器的长草稿返回画面中，浮动按钮位于 `(319, 176.75, 44, 44)`，输入框位于 `(25, 152, 325, 182)`，两者重叠 31 × 44 点。键盘收起后按钮和编辑框各自调整位置，失焦的原稿仍需可读。测量值仅用于复现场景。

**目标与边界**　固定缩窄输入框会改变换行与光标位置，按草稿长度隐藏会让用户在编辑期间失去入口。采用当前可见输入框的实际窗口矩形，临时调整 iOS 原浮动按钮。保持现有登录与授权、分享及开发者页显示条件、草稿、发送和停止路径。网页与其他平台沿用原布局。

**概念与规则**

1. 已登录业务子树只报告当前可见的原生 Chat 编辑区。外层区域移动时，即使编辑框自身尺寸相同也重新测量。对话首页与已有对话共用输入框，侧边聊天显示时采用侧边输入框。布局、激活、键盘与窗口尺寸变化后重新测量。失活、离开、卸载或更换账户时撤销对应矩形。旧实例的迟到测量和清理均不得覆盖新实例。
2. `SessionGate` 沿用 `configureDiagnosticsOverlay` 传递当前矩形与原显示资格。只传窗口坐标与尺寸。缺少有效矩形时按原规则定位。分享、生成、下载、业务诊断页或启动诊断要求隐藏时继续隐藏。矩形变化不触发登录、关闭独立诊断窗口或提交业务数据。
3. `DiagnosticsOverlayController` 按当前安全区、键盘与原归一化位置计算按钮完整 44 × 44 点触控区。在同一坐标系与输入框求交，仅相交时优先向上避让，保留横向位置。上方空间不足时优先检查左右侧可用位置。仍受限时在安全范围内尽量减少相交，避免把按钮推到下方发送区。保留完整命中范围与拖动能力。
4. 临时位置只参与当前布局。用户拖动或使用读屏定位时以主动操作为准，保留原移动能力。输入框离开或恢复空间后按用户位置重新布局。键盘动画、旋转与主题变化保持同一窗口。
5. iOS 侧边聊天沿用 `NativeBackSheet` 的 `pageSheet` 和逐层返回。首次 SE 模拟器测得键盘顶边 363 点，面板顶部相对窗口下移约 40 点。长稿下发送行下缘进入键盘工具栏，右侧关闭范围与默认浮标相交 44 × 1.25 点。仅上移浮标仍会挡住右侧入口，固定键盘偏移无法适配转向，改用面板实际窗口位置修正坐标。关闭入口移到页头起始侧，保留原标签、点击和手势。实测父层和面板均暴露了附件及发送按钮。面板打开时，仅隐藏父层 KeyboardAvoidingView 子树的辅助功能入口，保留主区挂载和草稿。关闭面板时重新暴露主区。检查两层交替时的控件数量、尺寸和点击能力，读屏语音另行核对。
6. `Business` 按侧会话容器在窗口中的纵向起点设置 iOS `KeyboardAvoidingView` 的 `keyboardVerticalOffset`，内部按避让后可用高度决定紧凑间距。原主会话沿宿主避让，Android 保持原路径。父会话被覆盖时继续撤销自身测量。默认浮标按现有规则避让子编辑器。键盘收起、关闭与重新打开时按当次布局恢复。用户拖动仍优先。

验收从主对话提交、排队、转侧边聊天开始。收到子回复后输入长稿，检查编辑、关闭、浮标、附件、工具、模型及发送的完整范围；重开后核对侧稿，左缘返回再重开后核对主稿与历史。核对每次用户操作的独立执行。资源拒绝单列，已创建侧会话仅说明记录存在。


```mermaid
sequenceDiagram
    actor U as 用户
    participant C as 原生对话输入框
    participant G as SessionGate
    participant R as InkRuntime
    participant O as DiagnosticsOverlayController
    U->>C: 编辑草稿、收起键盘或返回对话
    C->>G: 当前可见编辑区的窗口矩形
    G->>R: configureDiagnosticsOverlay 同步矩形与原显示资格
    R->>O: 入口可用时按当前窗口布局
    alt 按钮触控区与输入框相交
        O->>O: 优先向上临时避让，保留用户位置
    else 没有相交
        O->>O: 沿用用户位置
    end
    opt 用户拖动或读屏定位
        U->>O: 选择新位置
        O->>O: 按原规则更新归一化位置
    end
    C->>G: 离开对话，撤销本输入框的矩形
    G->>R: 依据当前页面与资格更新浮标
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant C as 原生对话输入框
    participant G as SessionGate
    participant R as NativeDiagnosticsOverlay
    alt 切换页面后旧测量迟到
        C-->>G: 原输入框的延迟回执
        G->>G: 仅保留当前有效输入框的矩形
    else 空间不足
        R->>R: 在安全区内尽量减少遮挡，保持入口可移动
        U->>C: 收起键盘或旋转
        C->>G: 重新测量
        G->>R: 传递当前有效矩形并重新定位
    else 分享、诊断页或会话状态要求隐藏
        G->>R: 保持隐藏
        C-->>G: 更新或撤销输入框矩形
        G->>R: 仅在恢复显示资格后按当前布局定位
    end
```

```mermaid
stateDiagram-v2
    [*] --> Hidden
    Hidden --> Placing: 原显示资格满足
    state Placing <<choice>>
    Placing --> Preferred: 无有效相交或用户主动定位
    Placing --> Adjusted: 与当前编辑区相交
    Preferred --> Placing: 布局或输入框变化
    Adjusted --> Placing: 键盘、窗口或输入框变化
    Adjusted --> Preferred: 离开对话或用户主动移动
    Preferred --> Hidden: 失去显示资格
    Adjusted --> Hidden: 失去显示资格
```

**验收与证据边界**　亮色、暗色与跟随系统分别检查空稿、长稿、键盘开合、返回、侧边聊天、横竖屏和空间受限场景。空间足够时核对浮标与输入框无相交，点按原遮挡处能编辑，发送及停止仍可用。拖动、读屏定位、打开诊断再返回时核对位置和草稿。另查分享关闭、隐藏期间回显、会话失效、输入框交接与卸载。组件测试覆盖矩形与显示条件，iOS 模拟器另核真实窗口几何、点按和拖动。真机、读屏与真实账户流程单独留证。

### 评审与验收状态

新增原生展示只对应App自有Modal与安全区/键盘差异；原诊断内容和业务实例继续复用。页面骨架归[启动PRD](../../prd/mobile-app/mobile-startup.md#登录后开发者入口与app弹窗2026-11-02)。源码及隔离用例为待验证候选，用户已暂停luna-test-stage；原生类型/构建、图示、层级、触摸、无障碍及Simulator完整旅程全部待执行。评审结论为待满足明确测试前提后通过。

### 2026-11-03原生确认窗层级修订

上方暂停状态保留2026-11-02历史含义，当前APP-05验收已恢复。Simulator确认`RCTAlertController`采用独立`UIWindow`、层级为`UIWindowLevelAlert + 1`，原诊断普通窗口层级无法覆盖。`NativeDiagnosticsOverlay`仅观察同场景的窗口visible/key/hidden通知，在主队列后续回合检查根及presented控制器；精确匹配当前RN的`RCTAlertController`后调整至该App窗口层级加一。确认窗关闭后恢复普通层级。

窗口继续保持non-key，折叠仅命中按钮，展开/关闭仍保存和恢复原key窗口的辅助功能属性。其他类、其他场景和系统授权窗口沿原处理；无新增定时扫描、运行库、接口或全局窗口层级重写。场景释放移除本实例观察。

```mermaid
sequenceDiagram
  actor User as 用户
  participant Alert as RCTAlertController
  participant Scene as UIWindowScene
  participant Overlay as NativeDiagnosticsOverlay
  participant Page as RuntimeDiagnosticsWindow
  participant Runtime as InkRuntime
  User->>Alert: 原删除入口打开确认
  Alert->>Scene: 原独立窗口makeKeyAndVisible并呈现
  Scene-->>Overlay: 同场景窗口visible或key通知
  Overlay->>Overlay: 主队列后续回合updateWindowLevel
  Note over Overlay,Alert: 精确匹配RCTAlertController，诊断窗口置于原确认窗上方
  User->>Overlay: 点击诊断按钮
  Overlay->>Page: 同桥接挂载，原确认保持
  User->>Page: 返回
  Page->>Runtime: dismissRuntimeDiagnostics
  Runtime->>Overlay: close并恢复原确认的辅助功能属性
  User->>Alert: 取消原确认
  Alert->>Scene: 关闭原确认窗口
  Scene-->>Overlay: 同场景窗口hidden通知
  Overlay->>Overlay: 恢复普通窗口层级
```

验收包含普通确认中按钮可达、诊断返回仍保留原确认、取消后对象保留，以及键盘聚焦后按钮可达、诊断收起键盘和原表单无修改。实际回执归[总清单](../../exec/app-experience-fixes-20261102.md)和[XCUITest任务](../../../frontend/e2e/ios/tasks/app-experience-20261103.md)。

## CPU与任务活动采样

### 背景与问题

用户在实际使用中观察到手机发热，需要将处理器占用和同时发生的任务活动放入原开发者页。现有DREAM_STARTUP的processCpuMs来自App进程，原总耗时同时包含计算和等待。当前发现范围包括Native初始化、同进程Python、Node/Claude、命令解释执行、RN页面与原请求；各来源的CPU归因按实际线程映射定义。

### 目标与边界

复用RuntimeSnapshot、原生InkRuntime和现有开发者页，新增App CPU趋势、可测OS线程排行/趋势、原运行实例活动和系统热状态。采样只在可见前台控制台运行。任务执行、登录、权限、原线程工厂和资源策略继续原所有权，采样不发起业务请求、不读取正文、不更改任务状态。

### 发现、定义与方案评审

源码依据：DreamNode通过原NSThread在App进程启动Node；DreamASGI由Python线程与共享asyncio loop运行；DreamGuestProcess的原invocations记录代次及虚拟PID，并通过pthread执行命令；RN的固定JS线程名来自已安装RCTJSThreadManager。业务Thread ID与这些OS线程分别具有各自生命周期，当前缺少业务任务到所有执行线程的完整映射。

选定单次原生采集，由JS控制台生命周期统一低频调度。常驻监测会持续增加采样与图表工作；新增服务或数据库会增加权限、通信和持久化职责；按业务并发数拆CPU会改变计量含义。当前方案复用原invocations及requests读取活动，只在原命令入口记录实际host thread ID；额外任务注册表为零。

### 指标与来源

| 指标 | 采集与计算 | 归因范围 |
| --- | --- | --- |
| App CPU | NativeRuntimePerformance调用getrusage(RUSAGE_SELF)，累计ru_utime+ru_stime；两次计数差 / 同进程单调时钟差 ×100 | App进程用户态及内核态CPU；100%=一核，多核可超过100%。WebKit独立进程/GPU未采集。 |
| 设备核数归一 | App CPU / 同区间processorCount；核数变化时该值留空 | 核数容量归一值；退出硬件频率、温度及能耗计量。 |
| OS线程CPU | task_threads取得本进程端口，THREAD_IDENTIFIER_INFO提供稳定OS ID，THREAD_BASIC_INFO提供user_time/system_time | 同OS线程连续计数的CPU。新建、结束、读取失败及截断线程保持未归因。 |
| 组件标签 | 主线程采用主队列取得的实际ID；Node主循环及RN JS使用固定入口线程名 | 标签只覆盖对应实测线程，Node工作线程、Python共享loop及其业务任务独立CPU保持未归因。 |
| 原命令活动 | IMDreamGuestCopyActivity以trylock读取原invocations的虚拟PID、generation、host_thread_id与启动状态 | CPU只对应原命令主执行OS线程；子线程和业务Thread CPU保持未归因。该接口不返回argv、环境、路径或正文。 |
| 原请求活动 | 原NativeHTTPResponse投影已有id、固定路由类别和等待头/读取状态；原启动状态投影为初始化活动 | 用于同一时间观察活动；HTTP等待、SSE读取和业务任务的CPU保持共享或未归因。清单范围限当前本地请求和命令实例。 |
| 系统热状态 | ProcessInfo.thermalState | 原系统枚举nominal/fair/serious/critical/unknown；退出摄氏温度及发热因果判断。 |
| 采样自身开销 | 原生collect墙钟及当前采样线程的CPU计数增量，JS记录桥接往返 | 原生采样CPU/耗时和完整桥接等待分别列出；读不到线程CPU时为空。图表额外CPU仍计入App总量。 |

Apple资料核对日期2026-11-03：[getrusage iOS手册](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/getrusage.2.html)、[thread_info](https://developer.apple.com/documentation/kernel/1418630-thread_info)、[thread_basic_info_data_t](https://developer.apple.com/documentation/kernel/thread_basic_info_data_t)、[thread_identifier_info_t](https://developer.apple.com/documentation/kernel/thread_identifier_info_t)、[thermalState](https://developer.apple.com/documentation/foundation/processinfo/thermalstate-swift.property)、[系统热状态说明](https://developer.apple.com/documentation/foundation/processinfo/thermalstate-swift.enum)、[线程与工作队列](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/Multithreading/AboutThreads/AboutThreads.html)。Mach声明同时按当前iOS SDK的Darwin头核对。采集仅使用自身进程及其线程端口，不读取其他App或系统进程。

### 采样与展示流程

NativeRuntimePerformance不持有计时器；InkRuntime收到原页面的单次调用后，在主队列复制原请求活动，再用utility队列采集自身CPU/线程和原命令快照。每个取得的Mach线程端口与task_threads返回数组均释放。命令原锁暂忙时立即返回busy，保留业务执行优先。

BackendRuntimeManager通过createPerformanceMonitor将结果放入原RuntimeSnapshot。多个可见控制台叶子共享一次读取与一个间隔定时器；在途读取具有5000ms截止计时器，读取完成或页面离开时解除；原生模块合并在途限制为单次。默认读取完成后间隔2000ms，最多120点并按采样期间最近240000ms过滤；原生明细最多256个线程、64个命令和32个请求，另含原启动活动。上限属于诊断开销和桥接容量预算，范围通过明细截断提示展示。

RuntimeDiagnostics沿原AppState与明确active状态持有采样lease。设置About接收原导航的active投影，隐藏保留页面不持有有效采样。手动暂停、后台、最后可见叶子离开时清理定时器并丢弃基线；迟到回执按epoch丢弃。恢复后的首个样本只建立基线，曲线保留断点。样本只保存在当前进程有界内存，原诊断摘要复制及错误日志继续其原按钮行为。

RuntimePerformanceCharts复用原react-native-svg与主题色。App与可测线程的趋势共用CPU坐标，线程排行只排序真实区间值；命令主执行线程CPU可用时显示其趋势，活动条带只绘制实际观察到的采样点。未测量值显示未计量，读取失败保留原历史与采样时间。产品骨架归[PRD正文](../../prd/mobile-app/mobile-startup.md#cpu与任务活动观察)。

### 正常业务时序

```mermaid
sequenceDiagram
  actor User as 用户
  participant Page as RuntimeDiagnostics
  participant Manager as BackendRuntimeManager
  participant Monitor as createPerformanceMonitor
  participant Native as InkRuntime
  participant CPU as NativeRuntimePerformance
  participant Guest as DreamGuestProcess
  User->>Page: 从原入口打开控制台
  Page->>Manager: observePerformance 前台且可见
  Manager->>Monitor: acquire 可见叶子
  Monitor->>Native: readPerformanceSample
  Native->>Native: 复制原requests固定活动与实际主线程ID
  Native->>CPU: utility队列单次采集
  CPU->>CPU: getrusage与本进程thread_info
  CPU->>Guest: trylock读取原invocations
  Guest-->>CPU: 原代次、虚拟PID及宿主OS线程ID
  CPU-->>Native: 计数、热状态、活动与采样开销
  Native-->>Monitor: 原生回执
  Monitor->>Monitor: 验证计数、计算真实区间并有限保留
  Monitor-->>Manager: performance快照
  Manager-->>Page: 原subscribe通知
  Page-->>User: CPU趋势、线程排行及活动条带
  Monitor->>Monitor: 读取完成后等待原技术间隔
  User->>Page: 暂停或返回原业务
  Page->>Monitor: pause或release
  Monitor->>Monitor: 清理定时器及基线，迟到回执丢弃
  Note over User,Guest: 原任务和业务实例继续原生命周期
```

### 异常与恢复时序

```mermaid
sequenceDiagram
  participant Page as RuntimeDiagnostics
  participant Monitor as createPerformanceMonitor
  participant Native as InkRuntime
  participant CPU as NativeRuntimePerformance
  Page->>Monitor: acquire
  alt 当前平台或安装包缺少采集能力
    Monitor-->>Page: unavailable，无Native读取或定时器
  else 能力存在
    Monitor->>Native: 原单次读取
    Native->>CPU: 本进程采集
    alt App计数读取失败或回执校验失败
      Native-->>Monitor: 失败或无效回执
      Monitor-->>Page: failed，保留原图及时间，基线释放
      Monitor->>Native: 原间隔后重试
      Native-->>Monitor: 当前合法计数
      Monitor-->>Page: 首个恢复样本为基线，曲线断点
    else 在途读取超过5秒
      Monitor->>Monitor: 截止本次等待，释放基线
      Monitor-->>Page: failed，保留原图及采样时间
      Note over Native,Monitor: 原生仍限制单次在途，迟到回执丢弃
      Monitor->>Native: 原间隔后重试
      Native-->>Monitor: 当前合法计数或仍在执行错误
      Monitor-->>Page: 成功时重建基线，失败时继续明确反馈
    else 线程读取失败或原命令锁暂忙
      CPU-->>Native: App计数及明细unavailable或busy
      Native-->>Monitor: 部分观测回执
      Monitor-->>Page: App趋势继续，明细范围与未知状态分别反馈
    end
  end
  Page->>Monitor: 进入后台或页面active关闭
  Monitor->>Monitor: 清理计时器并推进epoch
  Native-->>Monitor: 迟到回执
  Monitor->>Monitor: 丢弃回执，不重建计时器
  Page->>Monitor: 原页面回到前台
  Monitor->>Native: 从新基线继续原采样
```

### 状态与实例生命周期

```mermaid
stateDiagram-v2
  [*] --> Closed: 无控制台叶子
  Closed --> Sampling: 可见前台叶子且能力可用
  Closed --> Unavailable: 原平台能力缺失
  Sampling --> Sampling: 合法计数与有限保留
  Sampling --> Failed: 原读取或回执失败
  Failed --> Sampling: 下一次读取成功并建立基线
  Sampling --> Paused: 手动暂停
  Failed --> Paused: 手动暂停
  Paused --> Sampling: 恢复且前台可见
  Sampling --> Background: 原AppState或active关闭
  Failed --> Background: 原AppState或active关闭
  Background --> Sampling: 前台且页面可见
  Sampling --> Closed: 最后叶子释放
  Paused --> Closed: 最后叶子释放
  Failed --> Closed: 最后叶子释放
  Background --> Closed: 最后叶子释放
  Unavailable --> Closed: 叶子释放
```

### 验收与开销测量

合同验证覆盖真实生产计算模块的单位/多核、计数和PID重置、并发共享归因、缺失线程、无样本/失败、有限窗口、多个观察者与迟到回执。隔离UI旅程调用原SessionGate、About和RuntimeDiagnostics，按显式技术样本核对图表、暂停/恢复、前后台和返回原输入；截图标注合成技术样本。

平台验证用实际iOS SDK检查Mach声明、C接口与原Native桥接；Simulator中的实际采样单列其进程、线程和热状态条件。采样开销取每次回执collectionWallMs、collectionCpuMs及JS往返；比较同一实例、相同空闲/既有工作窗口的采样关闭与开启记录，记录次数、分位值及CPU差异。采样线程CPU缺失时标记未计量，Mac进程数据只作为其对应技术环境结果。当前手机不执行新增模型或压测，物理发热/能耗结论依赖后续明确的物理采证。
