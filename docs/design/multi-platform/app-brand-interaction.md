<!-- [Sync] 2026-12-19: 说明四个 GitHub 仓库的导航顺序、系统交接与逐行重试。 -->
<!-- [Sync] 2026-12-19: 关于页以三段双语正文说明项目定位，区分已整合能力与协作规划。 -->
<!-- [Sync] 2026-12-19: 在现有关于页内阅读双语开发时间线。 -->
<!-- [Sync] 2026-12-19: 关于页两端共用一份创作者与开发者署名。 -->
<!-- [Sync] 2026-11-03: Kastention产品需求目录及文件名迁移；同步文档引用，业务定义与执行行为保持。 -->
<!-- [Sync] 2026-11-03: Deck功能展示名统一为Kastention与卡片结构；原概念、接口、数据及历史定义保持。 -->
<!-- [Input] 应用名称PRD、现有i18next、SessionGate和Web/Native展示模块。 -->
<!-- [Output] 更名方案评审、展示清单、正常和异常恢复时序与实现对应。 -->
<!-- [Pos] 应用名称正式交互设计；页面骨架归app-brand PRD。 -->
<!-- [Sync] 2026-11-02: 选定共享名称常量及既有本地化资源，保持业务状态。 -->

# 应用名称交互设计

> 命名说明（2026-11-03）：Deck 功能的英文展示名称统一为 **Kastention**，中文统一为 **卡片结构**。本文保留 Deck 的原有概念定义、业务规则与技术标识；页面文字按[现行命名规则](../../prd/kastention/kastention.md#当前功能名称)显示。

## 背景与问题

当前名称由i18next资源、JSX文本、网页元信息和原生属性分别持有，部分关于标题按字母拆分。更名需要覆盖实际呈现的完整文字。现有账户及运行流程继续服务同一应用。

## 目标与边界

采用Kastention与卡片结构，覆盖[产品需求](../../prd/mobile-app/app-brand.md)列出的展示位置。图标、主题、页面、操作和恢复沿现有合同。登录背景的内嵌名称更新为Kastention，沿原水彩构图与元素，保留原图。中文文案使用原语言选择；默认字标和系统名称使用英文。更名自身无业务状态转换，继续引用[启动交互](mobile-startup-interaction.md)及原页面状态。

## 概念与规则

### 发现、定义与方案评审

| 方案 | 当前依据与影响 | 评审结果 |
| --- | --- | --- |
| 分别修改原文案 | 多个页面含相同名称，后续维护仍需逐处核对 | 原生属性与静态出版物按各自入口修改 |
| 共享名称常量，复用i18next | 现有constants目录承载共享常量；i18next持有英中资源与原回退 | 选定；增加单一纯常量模块，现有组件直接消费 |
| 内部身份迁移 | Bundle ID与回调、私有容器、签名关联；名称展示可独立更新 | 保留原身份；迁移工作量与用户目标无依赖 |

核心问题限定为应用称谓一致性。评审结论：名称拼写明确；原组件与翻译资源可直接复用；更名无账户、回调、缓存、深链接或数据库变更需求。无新增设置、交互状态或确认。历史记录和外部来源按原身份保存。未核验的词源退出正式文案。

### 展示与实现

| 位置 | 当前展示 | 选定处理与反馈 |
| --- | --- | --- |
| StartupScreen、SessionGate、Native App页头 | Ink & Memory | 使用共享英文名称，原等待、错误和登录按钮保持 |
| StoryWorkspaceSidebar、AboutView两端 | 原字标与拆分字母标题 | 完整英文名称，保留字号、字体和滚动，关于页按仓库导航清单显示链接 |
| [关于页署名](../../prd/Settings.md#45-aboutsection) | 三位成员与个人简介 | 两端从 aboutPresentation 读取同一份署名。The Team 下第一行显示 glide-the，第二行显示 Creator & Developer。署名随正文滚动，无点击动作。 |
| i18next设置、系统开发者、分享、权限文案 | Ink & Memory / I&M | 英文Kastention，中文卡片结构；原翻译键与工具参数保持 |
| AIInputDock、ChatView、通用技能来源 | Ask Ink & Memory / Ink & Memory | 默认提示与来源替换名称，输入和发送规则保持 |
| ThreadImageCard、exportThreadImage | 分享页脚与ink-memory文件前缀 | 新图片使用Kastention及kastention前缀；原内容与导出路径保持 |
| MCP回调页标题、MCP App iframe标题 | 旧品牌 | 可见标题使用Kastention；协议clientInfo.name保持原值 |
| RootLayout、seo_content | title、OG、JSON-LD、llms.txt | 更新品牌；原URL与爬取规则保持，图片沿更名后的登录背景 |
| 登录背景图 | 内嵌Ink & Memory文字 | 使用kastention-login-banner.png；登录与社交预览共用，原图保留历史 |
| iOS Info.plist、Android Manifest/分享标签 | 旧应用名 | 更新展示属性；包身份和系统资源名称保持 |
| 对外三份使用说明 | ink-dream | 正文与静态HTML同步为Kastention；草案状态和运营资料保持 |
| 现行UI规范 | v3.0及原字标示意 | 发布v3.1名称修订、SVG与源文件包；v3.0 PDF/ZIP保留历史 |

### 关于页的项目定位

原介绍只描述写作时的角色评论。网页和原生端在“About the Project”下依次呈现个人思维模式与卡片结构、解决问题时可组合的工具、工作台与多智能体协作规划。两端按应用语言读取同一份正文，第三段明确协作方式仍在设计中。文字随原页面纵向滚动，保留页首摘要、署名和时间线。更换语言后核对三段均完整显示。

### 关于页的开发时间线

四条早期版本记录无法涵盖后续交付。将项目进度的“已完成分支”整理成两端共用的静态条目，沿用原版本记录。每项区分实际完成范围与当时仍待处理的事项。原记录的整理日期仅用于追溯，发布日期依照原有版本资料。姓名和角色沿用署名区。应用包内只保存面向读者的文字及公开展示所需编号，省略私人链接、本机目录与运维配置。

网页全量展开会显著拉长设置正文，逐条折叠又增加反复操作。选用有高度上限的纵向列表，标题在滚动区上方。宽度随现有内容列，长名称自然换行。列表可通过 Tab 聚焦并显示焦点，方向键、翻页键、Home 和 End 沿用浏览器滚动。保留原滚动传递和后续仓库链接。原生沿用单层 ScrollView，避免同向手势冲突。窗口、设置侧栏、返回与诊断入口保持原布局。

### 关于页的仓库导航

单个通用链接无法区分目标。按[关于页仓库清单](../../prd/Settings.md#45-aboutsection)直接展示四个同级入口，免去二次选择。两端共用仓库名和地址，网站图标与外链箭头用于识别。仓库名作为可访问名称。整行可点，文字自然换行。键盘焦点从时间线依次进入四行，焦点始终可见。链接随关于页滚动。

原生端各行独立处理系统交接。交接失败时提示留在原行，其他行的打开结果只影响各自的状态。系统接收链接后，仓库访问权限由 GitHub 处理。

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Opening: 点按仓库
    Opening --> Ready: 系统接收链接
    Opening --> Failed: 系统拒绝打开
    Failed --> Opening: 再次点按同一仓库
```

### 正常业务时序

```mermaid
sequenceDiagram
    actor U as 用户
    participant SG as SessionGate
    participant SS as StartupScreen
    participant BM as BackendRuntimeManager
    participant APP as App
    participant AV as AboutView
    participant EXTERNAL as openExternalLink
    participant I as i18n
    U->>SG: 打开原应用
    SG->>SS: 原loading与checkingSession
    SS-->>U: Kastention、原插画与准备反馈
    SG->>BM: ensureStarted
    BM-->>SG: 原运行准备结果
    SG->>SG: 原refresh与loadBrowserSession
    alt 当前会话通过
        SG->>APP: 原用户及业务入口
        APP-->>U: 原导航与页面，新品牌字标
        U->>AV: 设置内打开关于
        AV-->>U: Kastention、项目介绍、glide-the 署名、时间线与链接
        U->>AV: 在开发时间线中向下阅读
        AV-->>U: 显示后续记录与原有四个版本，窗口尺寸保持
        U->>AV: 在 Links 选择仓库
        alt 网页
            AV-->>U: 新标签页打开所选 GitHub 地址
        else 原生
            AV->>EXTERNAL: 所选仓库地址
            EXTERNAL-->>U: 系统接收外部链接
        end
        U->>I: 通过原设置切换语言
        I-->>U: 对应语言应用称谓与原页面文案
    else 需要登录
        SG-->>U: Kastention与原登录入口
    end
```

### 异常与恢复时序

```mermaid
sequenceDiagram
    actor U as 用户
    participant SG as SessionGate
    participant BM as BackendRuntimeManager
    participant AV as AboutView
    participant EXTERNAL as openExternalLink
    U->>SG: 打开原应用
    SG->>BM: ensureStarted
    BM-->>SG: 原启动失败
    SG-->>U: Kastention、原错误与开发者入口
    U->>SG: 按原错误条件检查或重试
    SG-->>U: 原诊断或会话恢复反馈
    Note over U,SG: 名称与失败详情分开呈现，错误原文保留
    U->>AV: 从原设置打开关于
    U->>AV: 打开仓库链接
    AV->>EXTERNAL: 所选仓库的 URL
    EXTERNAL-->>AV: 打开失败
    AV-->>U: 对应仓库行提示失败，保留其余入口
    U->>AV: 再次选择原链接
    AV->>EXTERNAL: 同一仓库的 URL
    EXTERNAL-->>U: 系统打开对应仓库
```

### 布局、无障碍与兼容

Kastention按完整单词展示。原字体、页头高度和导航结构保持；发生可测量裁切时只调整对应文字容器。应用无障碍标签同步完整英文名，中文权限提示保留原翻译参数。旧存储键、原数据目录、OAuth回调和事件名继续匹配原消费者；名称修改独立于业务失败。原始错误信息和历史内容保留来源文字。

## 验收矩阵

| 工作项 | 检查 | 通过条件 |
| --- | --- | --- |
| 名称资源 | 两种语言与默认回退 | 英文/中文拼写及原翻译参数一致 |
| 可见入口 | 原生准备/失败/关于、Web侧栏/关于、分享 | 完整名称、原操作入口、无横向溢出 |
| 开发时间线 | 桌面和窄屏网页、原生关于页 | 中英文对照首条、早期记录与末条，键盘到达两端，滑动可达链接，窗口大小保持 |
| 仓库导航 | 网页、原生关于页 | 四个名称、顺序与地址逐一对应，窄屏可见全名，键盘可达，原生按行提示失败并单独重试 |
| 原生元数据 | plist/XML读取 | 展示名更新；包标识、回调及权限属性保持 |
| 公开发现 | Web元信息与llms生成 | 名称一致，原URL与索引边界保持 |
| 文档出版 | Markdown、Mermaid、PDF与ZIP | 路径可达、图可渲染、19页布局完整、历史文件保留 |
| 设备与发布 | 实际制品采用 | 本轮独立列出，源码和隔离页面结果只覆盖对应技术范围 |
