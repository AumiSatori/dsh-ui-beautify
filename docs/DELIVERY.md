# 安装、兼容与交付验证

## 使用者

在 DSH 的插件页搜索 **dsh-UI美化** 或内部包名 `dsh-ui-beautify`，确认来源为 **AumiSatori/dsh-ui-beautify**。市场收录以社区目录 PR 合并和索引刷新为准，发布 GitHub Release 不等于已进入市场。

也可从本仓库最新 Release 下载 `dsh-ui-beautify.tgz`，在 DSH 插件安装入口填写其公开下载地址。Web profile 可使用：

```sh
dsh plugin --profile web add https://github.com/AumiSatori/dsh-ui-beautify/releases/latest/download/dsh-ui-beautify.tgz
```

安装包含预构建 `client.js`，不需要开发依赖、不执行安装期构建。插件管理器确认已应用即可使用，提示需要重启时再重启对应宿主；客户端更新通常 Ctrl+R 即可。展示设置在 **设置 → dsh-UI美化**。所有样式的默认选项排在前面。

本地源码链接版保留现有安装方式；不要在同一 profile 同时登记源码链接和市场包。切换安装来源时，先在插件管理器移除旧登记，再安装新来源；本机偏好与素材保留在浏览器来源中。

## 兼容范围

- 0.4.5 回归宿主：本机应用归档内 `@deepseek-ai/dsh` 为 **0.2.1-rc.5**，测试读取已安装的原生 UI 组件；0.4.4 的回归基线为 0.2.1-rc.3，0.4.0 为 0.2.1-rc.2。宿主包版本独立于桌面外壳版本。
- 声明的宿主范围：`>=0.2.1-rc.2 <0.3.0-0`；后续大版本需重新验证。Node.js 22.13+。
- 测试浏览器：Windows 上已安装的 Chrome；窄屏、暗色、减少动态效果、强制颜色及 GPU/Canvas 降级有专门用例。
- 桌面与 Web 使用同一客户端。未声称已验证所有操作系统或第三方客户端。
- 字体、用户图片/视频、SVG 与 HTML 保存在当前浏览器来源；不随账号自动跨设备同步。
- 本卡片的 Artifact 阅读器不接管其他插件接口；多个预览窗口可能重叠。需要外部脚本、相邻文件或网络请求的 HTML 请用原生入口打开。

## 0.7.0 发布验证

见 [DSH 0.3 适配与验证](RELEASE-0.7.0.md)。

## 0.6.8 发布验证

见 [热装卸与宿主兼容验证](https://github.com/AumiSatori/dsh-ui-beautify/blob/main/docs/RELEASE-0.6.8.md)。

## 0.6.7 发布验证

新增两个本机内置预设。参见 [使用方法、性能对照与验证范围](RELEASE-0.6.7.md)。社区市场沿用固定 Release 安装地址。

## 0.6.6 发布验证

预设市场目录不再被浏览器缓存的旧镜像覆盖。详见 [发布说明](RELEASE-0.6.6.md) 与 [validation-0.6.6.json](validation-0.6.6.json)。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`，市场沿用 latest 下载地址。本版修改了本机后端路由，升级后完整退出 DSH（含托盘）再打开。

## 0.6.5 发布验证

预设市场标签筛选与 HTML 背景按键转发。详见 [发布说明](RELEASE-0.6.5.md) 与 [validation-0.6.5.json](validation-0.6.5.json)。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`，市场沿用 latest 下载地址。源码链接安装按 Ctrl+R 刷新。

## 0.6.4 发布验证

预设市场向前兼容：目录逐条容错、许可由仓库目录提供、跳过未知设置与素材、最低版本标注，并拆分兼容旧版的 `catalog.json` 与完整的 `catalog-v2.json`。详见 [发布说明](RELEASE-0.6.4.md) 与 [validation-0.6.4.json](validation-0.6.4.json)。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`，市场沿用 latest 下载地址。源码链接安装按 Ctrl+R 刷新；本版新增后端目录路由，从旧版本升级后完整退出 DSH（含托盘）再打开。

## 0.6.3 发布验证

修复不可见启动导致的开屏降级，并让预设市场接受 CC BY-NC-SA 4.0。Node 检查 172 项中 171 项通过、1 项跳过；开屏门控另在内置浏览器中用真实 bundle 与实际代码开屏验证。详见 [发布说明](RELEASE-0.6.3.md) 与 [validation-0.6.3.json](validation-0.6.3.json)。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`，市场沿用 latest 下载地址。源码链接安装按 Ctrl+R 刷新。

## 0.6.2 发布验证

整合原气泡内的会话提醒列表、原生子智能体/后台任务开合、思考文案 CSS 和图片预览过渡，并修复 DSH 0.2.2-rc.2 的输入栏延伸、玻璃侧栏底部及页头更多菜单识别。

发布范围 12 组、298 项检查通过。完整 72 组回归首次执行为 43 组通过、29 组未通过，包含尚未适配新版压缩组件的旧测试；相关范围内的失败已复验，未完成项保留在 [发布说明](RELEASE-0.6.2.md) 与 [验证记录](validation-0.6.2.json)，没有宣称全量通过。测试使用安装版原生代码、合成数据和隔离浏览器，macOS 待实机验收。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`，市场沿用 latest 下载地址。源码链接安装按 Ctrl+R 刷新。

## 0.5.3 发布验证

本版包含会话搜索、正文文件引用右键菜单、图片预览层级及 macOS 平台隔离兼容修复。检查记录与最终客户端校验值见 [validation-0.5.3.json](validation-0.5.3.json)，功能与验证边界见 [发布说明](RELEASE-0.5.3.md)。Windows 自动回归使用安装版原生组件和合成内容；macOS 分支模拟不能代替 Mac 实机验收。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 与 `SHA256SUMS.txt`。既有市场条目继续使用 latest Release 下载地址；升级后按宿主提示重载，源码链接窗口按 Ctrl+R 刷新。

## 0.4.5 发布验证

本版在 0.4.4 上增加输出行与 Artifact 的“复制文件”和“打开方式”，修复文件应用图标被图片放大误认，并增加页头文件夹与更多菜单的进出过渡。64 组自动回归全部通过，记录 768 项检查（含 118 项 Node 检查及兼容命令别名的重复执行）。发布验证记录与客户端 SHA-256 绑定，见 [validation-0.4.5.json](validation-0.4.5.json)。自动回归只读取已安装宿主组件，并使用合成内容与独立无头 Chrome；不操作真实桌面或改写用户剪贴板，资源管理器实际粘贴单独验收。

升级后须完整退出 DSH（含托盘）并重新启动一次，以载入新增的本机文件剪贴板服务；仅 Ctrl+R 不足。保留本机偏好与导入素材。Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 和 `SHA256SUMS.txt`，社区市场继续使用固定的 latest Release 下载地址。

## 0.4.4 发布验证

本版包括全局配置切页抖动与卡片裁切修复、对话页签下划线分段收放、Artifact 文本复制、思考动图格式示例下载，以及视频背景滚动、会话切换和次要文字可读性改进。62 组自动回归全部通过，记录 736 项检查（含兼容命令别名重复执行及单独输出 JSON 指标的性能组）。结果与客户端 SHA-256 绑定，详见 [validation-0.4.4.json](validation-0.4.4.json)。测试只读取已安装宿主组件，在独立无头 Chrome 中使用合成内容；真实桌面体验单独验收。

Release 提供带版本安装包、固定名 `dsh-ui-beautify.tgz` 和 `SHA256SUMS.txt`。社区市场继续使用固定的 latest Release 下载地址，无需修改版本字段；发布后核对该地址下载的包与本地安装包一致。本机源码链接指向主分支，客户端更新后 Ctrl+R 刷新。

## 0.4.3 合并发布

60 组回归全部通过，记录 710 项检查（含 96 项 Node 检查及兼容命令别名的重复执行），使用已安装的 DSH 0.2.1-rc.3 原生组件、独立无头 Chrome 和合成内容。覆盖流式渐显与跟随平滑、短对话滚动边界、配置预设与流式选项恢复、日夜开屏历史、侧栏反向动画、主题、输出与卸载清理。客户端可由源码复现，详见 [validation-0.4.3.json](validation-0.4.3.json)。真实桌面体验未在本轮操作验收。

本地源码链接继续指向本仓库；社区市场条目使用固定的 latest Release 下载地址。发版核对主分支、版本安装包、固定名安装包和本地运行客户端，包的校验值随 Release 提供。宿主提前开屏与启动反馈属于可选安装包补丁，本机全局体检提示它们尚未安装，本轮未修改宿主安装包。

## 0.4.0 整合发布

52 组回归全部通过，665 项检查输出（含纯背景兼容命令别名的重复执行），覆盖 Node、原生宿主组件、明暗/窄屏、减少动态效果、媒体与代码开屏、粒子、宽度记忆、配置转移和卸载清理。已在实际 DSH 设置页核对两级分类、单页挂载和 51 个内置动作；本机运行客户端与发布文件的 SHA-256 一致。详见 [validation-0.4.0.json](validation-0.4.0.json) 与 [功能及兼容说明](RELEASE-0.4.0.md)。

0.4.0 已合并本轮有效开发功能与全屏快捷键修复。安装包只含实际运行 WebP 动作包，不含原始 PNG、用户配置、用户素材或录制文件。

## 维护者交付流程

0.3.72 重复加载修复：**10 组、176 项针对性检查通过**，包括 64 项 Node 检查、7 项真实宿主页头场景及受影响的 8 组界面回归。旧版 0.3.71 已在相同回归中复现两份展示样式；修复版验证重复调用、改名前后两种加载顺序、禁用与接管、窄屏和草稿保留。结果见 [validation-0.3.72.json](validation-0.3.72.json)。本次为针对性回归，以下另列 0.3.71 的完整交付基线。

已在页面中的无保护旧实例需要完全退出 DSH（含托盘）后重开一次。升级不清除展示偏好或本机媒体。

0.3.71 交付回归结果：**37 组全部通过，445 项具名检查**。其中包含实际宿主组件、已安装推理滑块和外部 Artifact 预览的集成验证；GPU/Canvas 与性能检查也通过。完整无日志摘要见 [validation-0.3.71.json](https://github.com/AumiSatori/dsh-ui-beautify/blob/v0.3.71/docs/validation-0.3.71.json)。记录绑定到被验证客户端的 SHA-256，失败的旧检查已修正后复验，不以跳过代替通过。

```sh
npm ci
npm run build:lens
npm run check:lens
npm run check:release
npm run test:release
```

完整浏览器验证需要本机 Chrome。将 `DSH_ASAR` 指向本机应用归档，`DSH_CLAUDE_OUTPUT_DIR` 指向临时输出目录，`FFMPEG` 指向本机 FFmpeg；可选 `DSH_SLIDER_CLIENT` 和 `DSH_ARTIFACT_CLIENT` 指向已安装配套插件的客户端，加入真实集成检查。测试只读取宿主组件代码，界面中的内容均为合成数据。

PowerShell 中传递 `--rerun-failed` 或 `--only=...` 时使用 `npm.cmd run test:release -- ...`，避免外层脚本吞掉参数。

`test:release` 依次运行 `package.json` 中全部 `test` / `test:*`（自身除外），每项保留日志，输出 `release-verification/report.json`。`npm run test:release -- --rerun-failed` 只复验失败项并合并报告、保留之前尝试；用 `--only=test:settings,test:artifact` 可单独定位。失败不能以旧的通过结果代替。

发版必须包含带版本安装包及固定名 `dsh-ui-beautify.tgz`，并记录 SHA-256。校验工作树、远端提交和下载后的包内容后，更新或提交社区市场条目。市场提交只改本插件的一份 YAML；不要编辑生成的市场 README。

## 数据与许可

运行时没有额外包依赖，不增加遥测或远程素材请求。用户显式加载的 HTML 背景和自定义样式仍需按文档所述使用。发布包不包含 profile、认证、聊天记录、缓存、测试日志或开发用截图。

代码使用 MIT。可选鲸鱼娘素材并非 MIT，受 CC BY-NC-SA 4.0 的非商业和相同方式共享要求约束，详见根目录 THIRD_PARTY_NOTICES.md 与素材说明；市场截图使用合成内容，不包含用户会话。
