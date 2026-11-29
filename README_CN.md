# madflight-gustlab

**抗阵风嵌入式飞控（LADRC + 离散 LESO）与免安装 Web Serial 网页调参工作台**

**Language:** [English](README.md) | **简体中文**  
**在线纯软预览（零硬件即开即玩）：** [简体中文调参台](https://r-0xy.github.io/madflight-gustlab/web-gcs/index_zh.html) | [English Studio](https://r-0xy.github.io/madflight-gustlab/web-gcs/)

[![在线预览](https://img.shields.io/badge/在线预览-1000Hz_纯软仿真-5e6ad2.svg)](https://r-0xy.github.io/madflight-gustlab/web-gcs/index_zh.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Targets](https://img.shields.io/badge/Targets-ESP32--S3%20%7C%20ESP32%20%7C%20STM32%20%7C%20RP2040-0ea5e9)](#快速开始)
[![Controller](https://img.shields.io/badge/Control-PID%20%2B%20LADRC%2FLESO-10b981)](#二抗阵风-ladrc--leso-控制器srcpid)
[![Web GCS](https://img.shields.io/badge/GCS-Web%20Serial%20中英双语-f59e0b)](#一免安装-web-serial-中英双语地面站web-gcs-srccli)

> 基于开源嵌入式飞控框架 [qqqlab/madflight](https://github.com/qqqlab/madflight)（MIT 协议）复刻与深度改进，面向微型四旋翼与教学科研场景，提供**高颜值中英双语 Web Serial 免安装地面站**、**离散时间扩张状态观测器抗阵风控制器（LADRC/LESO）**、**多平台板级适配**与**可复现原生 C++ 量化基准测试**。

---

## 界面预览 — 极简中英双语 Web Serial 调参台

以 Linear / Apple Notes 的克制美学重构：**砍掉标语、提示语与次要标签**，采用极简两栏布局（顶栏 `实时 / 终端` 分页 + 右侧 4 参数检查器），同时兼顾 **UX**（直观干净）、**DX**（零依赖纯静态 HTML/CSS/JS）与 **AX**（语义化 `data-testid` 标记与 `window.__GCS__` 编程接口）。

### 简体中文（[`web-gcs/index_zh.html`](web-gcs/index_zh.html)）
![Web Serial GCS 简体中文版](docs/web_gcs_zh.png)

### English（[`web-gcs/index.html`](web-gcs/index.html)）
![Web Serial GCS English](docs/web_gcs_en.png)

用 Chrome / Edge 直接打开 [`web-gcs/index_zh.html`](web-gcs/index_zh.html) 或 [`web-gcs/index.html`](web-gcs/index.html)，**零驱动、零 Electron、零后端依赖**，顶栏支持一键切换 `EN / 中文`：
- **真机模式（`连接串口`）**：Web Serial 直连飞控（`115200` / `230400` / `921600`），自动接收 50 Hz `@GCS` NDJSON 遥测、在线应用/保存参数，并在 `终端` 分页提供完整 CLI、CSV 导出与急停。
- **内置 1000 Hz 物理仿真**：无硬件即可体验——切换 `ADRC` / `PID`，注入 `1-余弦 / 阶跃 / Dryden` 阵风（快捷键 `G`）、触发 `+15°` 阶跃测评（`S`）及 `PID / ADRC 对比`（`D`）。
- **智能体与自动化接口（`window.__GCS__`）**：暴露 `getState()`、`setLang('en'|'zh')`、`setTab('live'|'console')`、`setController('ADRC'|'BASIC')`、`injectGust()`、`runStep()`、`runDuel()`、`sendCli(cmd)`。

---

## 相比上游 `madflight` 的核心改进

### 一、免安装 Web Serial 中英双语地面站（`web-gcs/`, `src/cli/`）
- 在固件 CLI（[`src/cli/cli.cpp`](src/cli/cli.cpp)）中新增三条工程指令：
  - **`webgcs [hz|off]`**（别名 `telem`）：以 `1–100 Hz` 输出紧凑的 `@GCS {...}` NDJSON 遥测帧（姿态角 RPY、滤波角速率、设定值、P/I/D 分量、LESO 扰动观测值 `z2`、总输出、四路电机占空比、解锁状态、飞行模式、当前控制器、电池电压）。
  - **`pidmode <BASIC|ADRC|EXPERIMENTAL>`**：带**上锁互锁保护**的控制器热切换指令（解锁状态下强制拒绝切换，确保安全）。
  - **`step <roll|pitch|yaw|off> <amp> <ms>`**：带安全硬限幅的台架阶跃激励指令（角度模式限制 `±20°`、角速率模式限制 `±80°/s`，最长 `3000 ms`，超时、上锁或输入 `q` 时自动清零）。
- 打造独立静态前端（[`web-gcs/index_zh.html`](web-gcs/index_zh.html) / [`web-gcs/index.html`](web-gcs/index.html) + [`styles.css`](web-gcs/styles.css) + [`app.js`](web-gcs/app.js)）：
  - **HiDPI 航电三维姿态视口**：实时呈现四旋翼滚转/俯仰/偏航、人工地平线刻度、四路旋翼转速与推力矢量，以及动态阵风流线箭头；
  - **多通道实时示波器**：胶囊式通道开关、平滑自动量程与一键 CSV 数据导出；
  - **在线 PID / ADRC 调参面板**：精密滑块、一键预设与 `set` / `dump pid` / `save` 串口指令下发；
  - **阶跃响应自动测评与阵风对决**：自动计算上升时间 $t_r$、超调量 $M_p$、调节时间 $t_s$、稳态误差 $e_{ss}$ 与抗扰改善百分比。

### 二、抗阵风 LADRC + LESO 控制器（`src/pid/`）
- 实现原生 `PidGizmoADRC`（`pid_gizmo = ADRC`），完全遵循 `madflight` 的 `PidGizmo` 接口并复用现有 `cfg.pid_*` 参数槽，**零 EEPROM / MAVLink 协议破坏**。
- **精确离散极点配置二阶线性扩张状态观测器（LESO）**：针对每轴角速率模型 $\dot{\omega} = b_0 u + f(t)$，配置离散双极点：
  $$\beta = e^{-\omega_o \Delta t}, \quad l_1 = 1 - \beta^2, \quad l_2 = \frac{(1 - \beta)^2}{\Delta t}$$
  - 在任意控制频率（`250 Hz`–`2000 Hz`）下无条件舒尔稳定；
  - 实时估计外部阵风气动力矩、转动惯量失配与通道耦合组成的“总扰动” $z_2 \approx f(t)$，并通过限幅前馈 $-k_{ff} z_2 / b_0$ 主动抵消；
  - 将饱和后的真实输出 $u_{prev}$ 回馈至 LESO 预测步，天然具备**执行器饱和抗积分饱和（Anti-Windup）**特性，并采用测量值微分阻尼消除阶跃微分冲击。
- 纯 C++ 零依赖核心 [`src/pid/LadrcCore.h`](src/pid/LadrcCore.h) 同时被嵌入式固件与主机端基准测试逐位复用。

### 三、修复上游 AHRS 6DOF 陀螺仪重复缩放 Bug（`src/ahr/Madgwick/Madgwick.cpp`）
- 在直接链接真实固件源码进行 AHRS 基准测试时，定位并修复了上游 `Madgwick::update6DOF()` 对已由 `AhrGizmoMadgwick` 转为 `rad/s` 的角速率重复乘以 `0.0174533f` 的缺陷——修复后在 120 Hz 电机振动场景下滚转 RMS 误差由 **13.89°** 骤降至 **0.86°**。

### 四、板级配置与抗风四旋翼例程（`src/brd/`, `examples/15.AntiGustQuad/`）
- 新增通用微型四旋翼板卡配置 [`src/brd/esp32s3_micro_quad.h`](src/brd/esp32s3_micro_quad.h)（`[env:ESP32-S3-MicroQuad]`）与 STM32F407 实验板配置 [`src/brd/stm32f407_lab.h`](src/brd/stm32f407_lab.h)（`[env:STM32F407]`）。
- 新增开箱即用的抗风四旋翼例程 [`examples/15.AntiGustQuad/`](examples/15.AntiGustQuad/)（默认启用 `ADRC`、WebGCS 遥测与失控急停保护）。

---

## 可复现 C++ 量化对比实验（`benchmarks/`）

所有实验直接编译并运行固件真实 C++ 代码（`LadrcCore.h`、`Mahony.cpp`、`Madgwick.cpp`、`vqf.c`、`quaternion.cpp`），执行 `make -C benchmarks all` 即可一键复现：

### 实验一：阵风悬停抗扰与 +35% 惯量失配鲁棒性（1000 Hz 闭环）
在同一次 4.0 s 悬停中依次施加**阶跃侧风阵风**（`+1400 deg/s²`，`0.5–1.5 s`）与 **1-余弦阵风脉冲**（`-1600 deg/s²`，`2.2–3.4 s`），含 `18 ms` 电机一阶滞后与陀螺仪噪声：

| 测试工况 | 控制器 | 峰值横滚偏差 [deg] | 横滚 RMS 误差 [deg] | 相对改善 |
| :--- | :--- | :---: | :---: | :---: |
| 标称惯量模型 | `BASIC PID`（默认参数） | 2.99° | 1.06° | 基线 |
| 标称惯量模型 | **`LADRC + LESO` (`ADRC`)** | **1.64°** | **0.55°** | **峰值 -45.2% / RMS -48.2%** |
| +35% 负载惯量失配 | `BASIC PID`（默认参数） | 4.19° | 1.47° | 基线 |
| +35% 负载惯量失配 | **`LADRC + LESO` (`ADRC`)** | **2.29°** | **0.75°** | **峰值 -45.3% / RMS -48.8%** |

![阵风悬停抗扰对比](benchmarks/results/gust_rejection.svg)

![LESO 扰动跟踪精度](benchmarks/results/eso_tracking.svg)

### 实验二：恒定侧风偏置（`+900 deg/s²`）下的 `+15°` 姿态阶跃响应

| 控制器 | 上升时间 $t_r$ (10%→90%) | 超调量 $M_p$ | 调节时间 $t_s$ (±5%) | 稳态误差 $e_{ss}$ |
| :--- | :---: | :---: | :---: | :---: |
| `BASIC PID` | 446.0 ms | 0.00% | 578.0 ms | 0.003° |
| **`LADRC + LESO`** | **339.0 ms (-24.0%)** | **0.00%** | **471.0 ms (-18.5%)** | **0.000°** |

![阶跃响应对比](benchmarks/results/step_response.svg)

### 实验三：120 Hz 旋翼振动与陀螺零偏下的 AHRS 姿态解算对比

| AHRS 解算器（真实固件 C++ 源码） | 横滚 RMS 误差 [deg] | 最大峰值误差 [deg] | 说明 |
| :--- | :---: | :---: | :--- |
| `Madgwick`（6DOF, PT1 60 Hz）— *修复前* | 13.892° | 21.195° | 上游重复 `deg→rad` 缩放 Bug |
| **`Madgwick`（6DOF, PT1 60 Hz）— *已修复*** | **0.859°** | **1.081°** | 修复 6DOF Bug 后精度最优 |
| `Mahony_BF`（1g 门控 + PT1 60 Hz） | 1.140° | 1.477° | 对线加速度干扰更稳健 |
| `Mahony`（PT1 60 Hz） | 1.142° | 1.469° | 轻量级默认方案 |
| `VQF`（6D 无前置滤波） | 1.628° | 2.615° | 内置零偏估计，无需前置低通 |

![AHRS 振动基准对比](benchmarks/results/ahrs_vibration.svg)

---

## 快速开始

### 1. 打开网页地面站（零硬件即可仿真体验）
直接用桌面端 Chrome / Edge 打开 [`web-gcs/index_zh.html`](web-gcs/index_zh.html)（或运行 `python3 -m http.server 8080 --directory web-gcs` 后访问 `http://127.0.0.1:8080/index_zh.html`）。

### 2. 使用 PlatformIO 编译固件
在仓库根目录创建本地 `src/main.cpp`（已加入 `.gitignore`）指向抗风四旋翼例程：
```bash
printf '#include "../examples/15.AntiGustQuad/main_antigust.cpp"\n' > src/main.cpp
pio run -e ESP32-S3-MicroQuad
```
实测 ESP32-S3 资源占用：
- **RAM**：`10.6%`（`34,572 B / 327,680 B`）
- **Flash**：`22.4%`（`747,539 B / 3,342,336 B`）—— 相比上游原版仅增加 `+16 B` RAM 与 `+6.1 KB` Flash。

### 3. 一键复现 C++ 基准与矢量图表
```bash
make -C benchmarks all
```

### 4. 串口 CLI 常用指令（115200 baud）
```text
webgcs 50               # 开启 50 Hz @GCS JSON 遥测流供网页地面站实时绘图
webgcs off              # 关闭遥测流（或直接按 'q'）
pidmode ADRC            # 切换至 LADRC+LESO 抗风控制器（仅限上锁状态）
pidmode BASIC           # 切换回 BASIC PID 控制器（仅限上锁状态）
set pid_kp0 24          # 实时调整 ADRC 带宽 wc [rad/s]（BASIC 下为 Kp）
set pid_ki0 80          # 实时调整 LESO 观测带宽 wo [rad/s]（BASIC 下为 Ki）
set pid_ka0 18000       # 实时调整控制增益 b0 [deg/s^2 / unit u]
set pid_kb0 1.0         # 实时调整扰动前馈补偿系数 k_ff（设为 0 可关闭前馈做 A/B 对比）
step roll 15 1200       # 触发安全限幅阶跃激励（+15° 持续 1200 ms；测试前务必拆桨！）
save                    # 保存参数至 Flash 并重启
```

---

## 安全声明与开源协议

> **安全提示**：进行任何带电机输出或 `step` 台架实验前，**务必拆下螺旋桨**或将机架可靠固定于测试限位架上。本项目仅用于教学与小型无人机科研实验，严禁用于载人飞行器。

- **上游框架**：[qqqlab/madflight](https://github.com/qqqlab/madflight) — MIT License, Copyright (c) 2023–2026 madflight.com.
- **本项目新增与改进部分**：MIT License，详见 [`LICENSE`](LICENSE)。
