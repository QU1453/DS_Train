# DS_Train · 数据结构复习（王道考研全 8 章 · C++）

一个**离线 Windows 桌面程序**，用于系统复习《数据结构》（王道考研《数据结构》全 8 章，共 **40 节**）。

- 每节课 = 知识点正文 + 3D 动画演示（难点）+ **练习题（选择题 + 写代码大题）**
- 写代码大题**用 C++ 编写**，支持 **一键编译运行判题**（内置 g++ 判题后端，含参考答案）
- 学习进度、错题本本地保存（SQLite），随开随续
- 界面**浅色调**、简洁、优雅；代码编辑器为 VS Code 风格语法高亮（C++）
- 与 `Project_All\OS_Train`（操作系统复习）是两个**完全独立**的文件夹，互不影响

> 本程序**完全离线**运行，不联网、不写 C 盘（缓存/临时/存档均落在程序所在目录的 `var\`）。

---

## 快速开始

### 方式一：直接运行打包好的程序

**双击 `Project_All` 根目录下的 `DS_Train.lnk` 即可**（最省事，无需进入子目录）。
若快捷方式失效（如移动过文件夹），可直接运行真正的 exe：`dist\DS_Train\DS_Train.exe`。
首次启动稍慢，QtWebEngine 需初始化。

> 注意：`DS_Train.exe` 是 PyInstaller onedir 布局，**必须与其同目录的 `PySide6\ ui\ lessons\ assets\` 一起**才能运行，不能单独复制 exe。
>
> 判题需要本机可用 g++：优先取环境变量 `DS_TRAIN_CXX`，其次 `CXX` / `GXX`，再按常见路径与 `PATH` 查找。若提示找不到编译器，设置 `DS_TRAIN_CXX` 指向 `g++.exe` 即可。

### 方式二：从源码运行（开发/调试）

```powershell
# 在项目根目录执行
.venv\Scripts\python.exe app\main.py
```

依赖：Python 3.13 + PySide6（含 QtWebEngine）+ 本机 g++。依赖与虚拟环境由 `tools\setup_env.ps1` 建立。

---

## 课程列表（40 节）

> 目录的唯一权威来源是 `lessons\catalog.json`；每节的正文/题目在 `lessons\<章>\<节>\`。
> **当前内容进度：40 节已全部登记，其中 29 节已写好正文与题目**
> （ch01 1.1–1.7、ch02 2.1–2.6、ch03 3.1–3.5、ch04 4.1–4.3、ch05 5.1–5.7、ch06 6.1），其余章节点开为占位。
> `lessons\ch02` 下另有 22 个来自 OS 项目的旧节目录（2.1.1–2.4.5），**不在本目录树中显示**，属历史遗留。

| 序号 | 节 | 标题 | 标签 |
| --- | --- | --- | --- |
| 1 | 1.1 | 数据结构的基本概念 | 概念 · 高频 |
| 2 | 1.2 | 算法和算法评价 | 计算 · 高频 · 代码 |
| 3 | 2.1 | 线性表的定义和基本操作 | 概念 |
| 4 | 2.2 | 顺序表的定义与实现 | 高频 · 代码 |
| 5 | 2.3 | 顺序表的插入与删除 | 计算 · 高频 · 动画 · 代码 |
| 6 | 2.4 | 单链表的定义与基本操作 | 高频 · 动画 · 代码 |
| 7 | 2.5 | 双链表、循环链表与静态链表 | 概念 · 代码 |
| 8 | 2.6 | 顺序表与链表的比较 | 概念 · 高频 · 真题 |
| 9 | 3.1 | 栈的定义与实现 | 概念 · 高频 · 代码 |
| 10 | 3.2 | 队列的定义与实现 | 高频 · 动画 · 代码 |
| 11 | 3.3 | 栈和队列的应用 | 高频 · 代码 · 真题 |
| 12 | 3.4 | 数组与特殊矩阵的压缩存储 | 计算 · 高频 · 动画 |
| 13 | 3.5 | 本章小结与真题精讲 | 真题 · 高频 |
| 14 | 4.1 | 串的定义和基本操作 | 概念 |
| 15 | 4.2 | 朴素模式匹配算法 | 高频 · 代码 |
| 16 | 4.3 | KMP 算法与 next 数组 | 计算 · 高频 · 动画 · 代码 |
| 17 | 5.1 | 树的基本概念 | 概念 · 高频 |
| 18 | 5.2 | 二叉树的概念与性质 | 计算 · 高频 |
| 19 | 5.3 | 二叉树的存储结构 | 概念 · 代码 |
| 20 | 5.4 | 二叉树的遍历与线索二叉树 | 高频 · 动画 · 代码 · 真题 |
| 21 | 5.5 | 树、森林与二叉树的转换 | 计算 · 高频 |
| 22 | 5.6 | 二叉排序树与平衡二叉树 | 计算 · 高频 · 动画 · 代码 |
| 23 | 5.7 | 哈夫曼树与哈夫曼编码 | 计算 · 高频 · 动画 · 代码 |
| 24 | 6.1 | 图的基本概念 | 概念 · 高频 |
| 25 | 6.2 | 图的存储结构及基本操作 | 概念 · 代码 |
| 26 | 6.3 | 图的遍历（BFS / DFS） | 高频 · 动画 · 代码 |
| 27 | 6.4 | 最小生成树（Prim / Kruskal） | 计算 · 高频 · 动画 · 代码 |
| 28 | 6.5 | 最短路径（Dijkstra / Floyd） | 计算 · 高频 · 动画 · 代码 |
| 29 | 6.6 | 拓扑排序与关键路径 | 计算 · 高频 · 动画 · 代码 |
| 30 | 7.1 | 查找的基本概念 | 概念 |
| 31 | 7.2 | 顺序查找与折半查找 | 计算 · 高频 · 动画 · 代码 |
| 32 | 7.3 | 分块查找与树型查找 | 计算 · 高频 · 真题 |
| 33 | 7.4 | B 树与 B+ 树 | 计算 · 高频 · 动画 |
| 34 | 7.5 | 散列表 | 计算 · 高频 · 动画 · 代码 |
| 35 | 8.1 | 排序的基本概念 | 概念 |
| 36 | 8.2 | 插入排序（直接插入 / 折半 / 希尔） | 计算 · 高频 · 动画 · 代码 |
| 37 | 8.3 | 交换排序（冒泡 / 快速） | 计算 · 高频 · 动画 · 代码 · 真题 |
| 38 | 8.4 | 选择排序（简单选择 / 堆排序） | 计算 · 高频 · 动画 · 代码 |
| 39 | 8.5 | 归并排序与基数排序 | 计算 · 高频 · 代码 |
| 40 | 8.6 | 内部排序比较与外部排序 | 计算 · 高频 · 真题 |

### 已配套的判题题目（C++，共 14 道）

| 章 | 题目 id |
| --- | --- |
| 第 2 章 | `linear-list-adt` · `seq-list-min-delete` · `seq-list-insert-delete` · `linked-list-basics` · `double-linked-list` · `sorted-list-merge` |
| 第 3 章 | `circular-queue-ops` · `postfix-eval` · `two-stacks-queue` · `symmetric-matrix-compress` |
| 第 4 章 | `bf-match` · `remove-chars` · `kmp-next` |
| 第 5 章 | `stack-valid-pop-seq` |

> `app\judge\problems\` 下另有 13 道来自 OS 项目的 Python 遗留题（`pc-bounded-buffer`、`banker-algorithm` 等），
> 本目录树中不引用，按用户要求「操作系统的复习程序全部保留」暂不删除。

---

## 作用图

**① 整体架构**

```mermaid
flowchart TB
    subgraph SH["Python 外壳 · app/"]
        M["main.py<br/>入口（--judge 走 CLI）"]
        BO["bootstrap.py<br/>临时/缓存/profile 重定向到 var/"]
        W["window.py<br/>QWebEngineView 主窗口"]
        SV["local_server.py<br/>127.0.0.1 回环静态服务"]
        BG["bridge.py<br/>QWebChannel 桥"]
        CL["content_loader.py<br/>读 lessons/"]
        PG["progress.py<br/>SQLite 存档"]
        JL["judge/launcher.py<br/>拉起判题子进程"]
    end

    subgraph FE["前端 · ui/（离线单页）"]
        A["app.js 总装/路由"]
        N["nav.js 目录树"]
        L["lesson.js 讲义"]
        Q["quiz.js 选择题"]
        E["editor.js 代码大题"]
        WB["wrongbook.js 错题本"]
        S3["scenes/*.js<br/>three.js 3D"]
        S2["scenes2d/*.js<br/>二维动画"]
        AH["animhtml/*.js<br/>HTML 动画"]
        JP["judge_panel.js<br/>运行/结果面板"]
    end

    subgraph DT["内容 · lessons/"]
        CAT["catalog.json<br/>40 节目录（唯一权威）"]
        SUB["ch0x/x.y/<br/>lesson.json + content.html + quiz.json"]
    end

    subgraph JD["判题后端 · app/judge/"]
        R["runner.py<br/>判题 CLI"]
        H["harness.py<br/>编译/运行/采集/评分"]
        SB["sandbox.py<br/>Windows Job Object"]
        IV["invariants.py<br/>并发不变量"]
        PB["problems/*<br/>spec.json + reference"]
    end

    M --> BO --> W
    W --> SV --> A
    W <-->|QWebChannel| BG
    BG --> CL --> CAT
    CL --> SUB
    BG --> PG
    BG --> JL

    A --> N
    A --> L --> S3
    L --> S2
    L --> AH
    A --> Q --> SUB
    A --> E --> JP
    A --> WB

    JP --> JL --> R
    R --> H
    R --> SB
    R --> IV
    R --> PB
    PG --> DB[("var/progress.db")]
```

**② 一次学习的闭环**

```mermaid
flowchart LR
    P1["打开程序<br/>bootstrap 备好 var/"] --> P2["目录树选节"]
    P2 --> P3["正文 + 3D/二维动画"]
    P3 --> P4["选择题<br/>即时判对错"]
    P4 --> P5["写代码大题<br/>CodeMirror 编辑"]
    P5 --> P6["运行判题<br/>g++ 编译 + 沙箱执行"]
    P6 --> P7{"通过?"}
    P7 -->|"是"| P8["记完成 + 分数"]
    P7 -->|"否"| P9["看失败用例/参考答案<br/>进错题本"]
    P9 --> P5
    P8 --> P10[("progress.db")]
    P9 --> P10
```

---

## 主要功能

| 功能 | 说明 |
| --- | --- |
| 课程浏览 | 左侧目录树，按章/节导航，标签（概念/计算/高频/代码/动画/真题）着色区分 |
| 知识点正文 | 语义化 HTML，公式、表格、代码块、重点色块，浅色主题 |
| 3D 动画 | 难点场景（顺序表 `seq-list`、链表 `linked-list` 等），基于 three.js r169 离线渲染；未实现的场景自动降级为文字提示，不影响阅读与做题 |
| 选择题 | 逐题作答、即时对错反馈、解析 |
| 写代码大题 | CodeMirror 编辑器（**C++ 语法高亮**）+ **运行判题**，给出通过率与失败原因；附参考答案 |
| 进度保存 | 完成状态、得分、错题写入本地 `var\progress.db`，重启自动恢复 |
| 错题本 | 汇总做错的选择题与未通过的代码题，便于二轮复习 |

---

## 目录结构

```
DS_Train/
├─ app/                     # Python 桌面外壳
│  ├─ main.py               # 入口：`--judge` 走判题 CLI，否则启动 GUI
│  ├─ bootstrap.py          # 路径解析 + 把 临时/缓存/profile 重定向到 var/（避免写 C 盘）
│  ├─ window.py             # 主窗口（QWebEngineView + QWebChannel）
│  ├─ bridge.py             # JS <-> Python 桥
│  ├─ local_server.py       # 127.0.0.1 回环静态服务器（供 WebEngine 加载 ui/）
│  ├─ content_loader.py     # 读取 lessons/ 与 catalog.json
│  ├─ progress.py           # SQLite 存档（var/progress.db）
│  └─ judge/                # 判题后端（C++）
│     ├─ runner.py          # 判题 CLI（--judge --problem … --solution …）
│     ├─ harness.py         # g++ 编译、用例喂入、结果比对与评分
│     ├─ sandbox.py         # Windows Job Object（内存/超时限制）
│     ├─ invariants.py      # 并发题不变量检查
│     ├─ launcher.py        # GUI 侧拉起判题子进程
│     └─ problems/          # 判题题目（spec.json + reference.cpp）
├─ ui/                      # 前端（离线）
│  ├─ index.html            # 单页应用入口
│  ├─ css/                  # theme.css / codemirror-theme.css
│  ├─ js/                   # app.js、nav/lesson/quiz/editor/judge_panel/wrongbook…
│  │  ├─ scenes/            # 3D 动画场景（three.js，按需加载）
│  │  ├─ scenes2d/          # 二维动画场景（SVG/Canvas）
│  │  └─ animhtml/          # HTML/CSS 动画（KMP、哈夫曼等专题）
│  └─ vendor/               # 离线依赖：CodeMirror 5、three.js r169、qwebchannel.js
├─ lessons/                 # 课程内容
│  ├─ catalog.json          # 40 节目录（唯一权威来源）
│  ├─ ch01 … ch05/          # 各章节目录
│  └─ ch06/                 # 第 6 章（目前仅 6.1 有正文）
│                           # 每节：lesson.json + content.html + quiz.json
├─ assets/fonts/            # JetBrains Mono（woff2，离线字体）
├─ build/                   # 打包
│  ├─ ds_train.spec         # PyInstaller 规格（onedir + 扁平布局）
│  ├─ build.ps1             # 一键构建脚本
│  └─ _shim/                # 构建期 DLL 预加载 shim（仅构建用，不进产物）
├─ tools/                   # 环境准备脚本
├─ var/                     # 运行时数据（progress.db / 临时 / WebEngine 缓存）——程序自动生成
├─ dist/DS_Train/           # 打包产物（DS_Train.exe 及依赖）
├─ modify.md                # 唯一的修改记录（倒序，新条目在最上方）
├─ 重要问题修复.md          # 重要缺陷归档（现象 / 根因 / 改法 / 时间）
└─ README.md
```

> 上层 `Project_All\DS_Train.lnk` 是**启动快捷方式**（指向 `dist\DS_Train\DS_Train.exe`），放在最上层方便直接双击。

---

## 打包（构建 exe）

前置：已用 `tools\setup_env.ps1` 建好 `.venv` 并安装依赖。

在**项目根目录**执行：

```powershell
powershell -ExecutionPolicy Bypass -File build\build.ps1
```

脚本行为（遵循「零 C 盘写入 / 只保留一份版本」原则）：

1. 把 `TMP/TEMP/TMPDIR` 指向 `build\_tmp`，把 `PYINSTALLER_CONFIG_DIR` 指向 `build\_pyi_cache`（都在 D 盘，不写 C 盘）；
2. **先清理残留进程**（`DS_Train` / `QtWebEngineProcess`），避免覆盖旧产物失败；
3. 删除旧的 `dist\` 与 `build\_work\`（**不保留旧版本副本**，直接原地覆盖）；
4. 运行 PyInstaller（`build\ds_train.spec`，onedir 扁平布局）；
5. 校验关键产物（`DS_Train.exe`、`QtWebEngineProcess.exe`、`en-US.pak`、`lessons/catalog.json`、`ui/index.html`、字体、判题题目），失败返回码 2。

产物：`dist\DS_Train\DS_Train.exe`（目录总大小约 512.5 MB；可执行文件位于该目录根层）。

### 关键设计说明

- **onedir + `contents_directory="."`**：让冻结后 `app_root() == resource_root() == exe 所在目录`，
  与开发期目录结构完全一致，`ui/ lessons/ assets/ app/judge/problems/` 按原相对路径命中。
- **`console=False`（窗口化）**：GUI 无黑框；判题子进程复用同一 exe，其 stdout 由父进程管道传入，
  `app/judge/runner.py::_ensure_std_streams()` 会把继承来的句柄重新绑定回 `sys.stdout`。
- **ICU DLL 裁剪**：产物**不带任何 `icu*.dll`**。本机 PATH 上的 Anaconda 带 ICU 73，会被 PyInstaller
  误收；而 PySide6 6.11 的 `Qt6Core.dll` 依赖 ICU 72（由 Windows System32 提供）。
- **禁用 Qt 着色器磁盘缓存**：设置 `QT_DISABLE_SHADER_DISK_CACHE` / `QSG_RHI_DISABLE_SHADER_DISK_CACHE`，
  避免 Quick/RHI 把着色器缓存写到 C 盘。

---

## 判题命令行（可选）

冻结的 exe 同时是判题引擎，可脱离 GUI 单独调用：

```powershell
dist\DS_Train\DS_Train.exe --judge `
  --problem dist\DS_Train\app\judge\problems\linear-list-adt\spec.json `
  --solution path\to\your_solution.cpp
```

输出为逐行 JSON：`start` / `case_start` / `case_result` / `case_trace` / `done`（`verdict`、`score`、
`summary`、`passed_runs`、`total_runs`）。退出码：0 通过、2 未通过、3 用法/加载错误。

- 判题方式：用 **g++** 把学生代码编译为 `solution.exe`（`-std=c++17 -O2 -static -static-libgcc -static-libstdc++`），
  再按用例喂 stdin、比对 stdout。静态链接是必须的（否则 PATH 上的同名 `libstdc++-6.dll` 会导致子进程崩溃）。
- 目前仅支持 `kind = deterministic`（给定输入 → 期望输出，逐用例比对；比对方式 `tokens` / `exact` / `unordered` / `numeric`）。
  **不支持 `kind = concurrency`**：调用会直接返回 `C++ 判题只支持确定性的 stdin/stdout 用例（kind=deterministic）。`

---

## 运行环境与「零 C 盘写入」

- 目标平台：Windows 10/11 x64。
- 程序所有**可写**状态都在自身目录下的 `var\`：
  `var\progress.db`（存档）、`var\tmp\`（临时）、`var\webengine\`（Chromium 缓存/Profile）、`var\log\`（启动日志）。
- `app\bootstrap.py` 在启动即把 `TMP/TEMP/TMPDIR`、`QTWEBENGINE_CHROMIUM_FLAGS` 的 `--disk-cache-dir`/`--user-data-dir`、
  `QWebEngineProfile` 的缓存/存储路径，以及 Qt 着色器磁盘缓存全部改到 `var\`（或禁用），因此**应用自身不向 C 盘写入**。
- 说明（最佳努力）：图形驱动（NVIDIA 等）可能自行在 `C:\ProgramData\NVIDIA Corporation\` 等位置写 GPU 缓存，
  这属驱动行为、非本应用代码所致。

---

## 变更记录

- 所有改动（含根因、验证证据、回滚方法）统一记录在 [modify.md](modify.md)，**新条目追加在最上方、序号递增**。
- 重要缺陷的「现象 / 根因 / 改法 / 时间」另见 [重要问题修复.md](重要问题修复.md)。

> 已知遗留（暂不清理，详见 `modify.md` 的「遗留 / 待办」）：`lessons\ch01` 正文为分叉残留、`lessons\ch02` 下 22 个 OS 旧节目录、
> `app\judge\problems` 下 13 个 OS 旧判题题目、`build\os_train.spec`、`DS_Train\OS_Train.lnk`。
> 按用户要求「操作系统的复习程序全部保留」，暂不删除。
