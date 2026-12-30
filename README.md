# AryCat 分子生物学单词背记

AryCat Molecular Biology 是一款面向全英文课程的离线 Android 背词应用。星曦陪你学习 537 个专业词条，练习 58 道简答与机制题。内置 1,727 段英语合成语音，支持词卡、双向选择、拼写、听音、定义背诵和间隔复习。

**[下载 Android 安装包 · 2.0.0](https://github.com/dddyka/AryCat-English-words/releases/download/v2.0.0/AryCat-2.0.0.apk)**　·　[完整源码](https://github.com/dddyka/AryCat-English-words/releases/download/v2.0.0/AryCat-2.0.0-source.zip)　·　[独立词库](https://github.com/dddyka/AryCat-English-words/releases/download/v2.0.0/words.json)　·　[版本记录](https://github.com/dddyka/AryCat-English-words/releases)

## 2.0.0 更新

- 修复输入关键词后词库仍显示全部词条的问题。输入 PCR 时会先显示 PCR，随后列出 RT-PCR 和 qPCR。
- 支持全角输入、中文输入法、混合空格和连字符。可以用 DNA聚合酶、RT PCR 或完整英文名称查词。章节和收藏等筛选仍会生效，无结果时可切回全部词库继续搜索。
- 启动展示默认 1.6 秒。旧版的 3.2 秒随升级调整，关闭和 5 秒保持不变。可在「设置 → 颜色与显示 → 启动展示」重新选择。
- 在「设置 → GitHub 项目」打开本仓库。应用不申请联网权限，外部链接交由系统处理。

## 安装与数据

从 1.3.0 更新可直接覆盖安装。请保留旧应用和应用数据。「设置 → 词库与备份」可导出学习记录和词库。[单独查看完整词库](assets/words.json)

签名版 `AryCat-2.0.0.apk` 的 SHA-256 为 `9f90f1b13151d431ca647181bcb060dd16b79ded62f4f653ffadcf6825466a16`。

从 GitHub 下载整个仓库后，解压并在根目录运行 `python3 prepare.py`（Windows 可用 `py prepare.py`）。它会合并 `distribution/2.0.0` 下的安装包分段，核对 SHA-256，生成原签名 APK，并从中还原编译和测试所需的离线音频。已包含 `assets/voice` 的独立源码压缩包可以直接构建。

## Android 工程

Android 原生 Activity 承载离线学习界面，配套 AppWidgetProvider。包名 `com.arycat.molecular`，版本号 5，minSdk 26，targetSdk 34。本次用 API 35 的 android.jar 编译。安装包不申请权限。WebView 只读取白名单内的本地资源，沿用 1.3.0 的 `https://app.arycat.invalid/` 与 `ary.v1` 存储键，以便覆盖升级。星曦保留原有精灵图与动作。签名库与口令单独保管，未包含在工程中。

## 构建

准备 Android SDK Build Tools 35.0.0、平台 35、Python 3 和 JDK 17 或 21。将 JAVA_HOME 指向 JDK。设置以下环境变量并在本目录运行 `python build.py`。如使用 JRE 加 Eclipse ECJ，可设置 ECJ_JAR 指向 ecj-3.39.0.jar。其余环节均使用 Android SDK 的工具。

| 变量 | 内容 |
| --- | --- |
| BUILD_TOOLS | 含 aapt2、zipalign、lib/d8.jar、lib/apksigner.jar 的目录 |
| ANDROID_JAR | platforms/android-35/android.jar 文件全路径 |
| ARY_KEY | 自己的签名库文件全路径 |
| ARY_PASS | 通过受保护的环境变量传入密钥库密码 |

构建输出为 build/AryCat-2.0.0.apk。脚本包含资源编译、Java 编译、D8、对齐、签名及验证。发行证书 SHA-256 为 `355be2ec44c43e73fd9e6bdb523fd24309d070a1a32d402202bebdbbb91fcdd0`。正式更新需保持证书、包名、WebView 站点标识、词条 id 和存储键，递增 versionCode。不得将密钥或恢复文件加入源码或公开仓库。

## 文件结构

- src/Main.java 实现 WebView 白名单、文件选择及保存、系统返回与小组件入口。src/EnglishSpeech.java 负责按需启动系统离线英语引擎。src/StudyWidget.java 接收进度摘要，按当前日期计算复习量和新词缺额。
- assets/core.js 实现学习队列、复习间隔、词条合并。assets/app.js 包含学习、词库、记录与备份。assets/motion.js 实现星曦动作及手势。assets/panels.js 包含分级设置、配色、简答练习及本机草稿。assets/speech.js 管理播放、回退和系统发音规则。
- assets/words.json 是可单独导入的 UTF-8 数组。每条至少需要 en、zh。内置 537 个 id 与上一版一致。definitionZh 对应 definition，collocationZh 对应 collocation，translation 对应 example。若只更新英文定义或搭配而没有传入对应中文，会清除已失配的旧译文。音标字段仅在有可靠依据时使用。文件内不得有规范化后相同的英文。内置与自定义词条合计最多 3500 条。文件上限 4 MB。
- assets/exam.js 每项依次为主题、英文题干、要点、英文答案、中文答案。简答自评，草稿以题干为键，最多每题 2500 字符。
- assets/voice 下为预先生成的单声道 Ogg Opus 音频，全部随源码提供。使用 Kokoro v1.0 的美式英语合成音色 af_heart 和 am_michael，离线预生成时对部分专业缩写、符号、罗马数字及易误读词调整了读法。单词音频按 id 放入 f、m，定义放入 d。题干与参考答案放入 q，按题库顺序分别排列，文件名为从 1 开始的十六进制序号，左补零至 16 位。增删题目后须同步更新对应音频。加入条目、修改定义或修改发音时请同步检查内置音频。合成模型与运行库均不随 App 分发。应用运行时不需安装语音模型，用户导入的新词或主动切换到系统模式时使用手机离线 TTS。
- 学习记录保存在应用私有 WebView 存储中。JSON 备份含词库、偏好、每日记录、单词进度及简答草稿。合并时按词保留更新的练习记录，收藏取并集，按日保留作答数较大的记录，已有简答草稿优先。自定义图片、设备语音引擎和当前练习队列不跨设备传输。覆盖安装继续使用设备上的本轮队列。

## 自检

运行 `node test.js` 检查词库、复习排程、加练次数、手势方向和发音文本。安装 Python 包 playwright、numpy 和 soundfile，并准备 Chromium。设置 CHROMIUM 为可执行文件路径，或安装 Playwright 默认浏览器。运行 `python test-web.py`，检查搜索输入、启动计时、GitHub 入口，通过本机回环地址加载与 APK 相同的界面资源，模拟 Android 桥接并测试触控、音频与不同尺寸。运行 `python test-audio.py` 校验所有音频文件及解码、时长和非静音。测试脚本均在应用资源目录之外。
