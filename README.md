# madflight-gustlab · 抗阵风开源飞控与 Web Serial 调参台

**Anti-Gust Embedded Flight Controller (LADRC + LESO) & Zero-Install Web Serial Tuning Studio**

**Language:** **English** | [简体中文](README_CN.md)  
**Live Pure-Software Demo (Zero Hardware):** [English Studio](https://r-0xy.github.io/madflight-gustlab/web-gcs/) | [简体中文调参台](https://r-0xy.github.io/madflight-gustlab/web-gcs/index_zh.html)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Web_Simulator-5e6ad2.svg)](https://r-0xy.github.io/madflight-gustlab/web-gcs/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Targets](https://img.shields.io/badge/Targets-ESP32--S3%20%7C%20ESP32%20%7C%20STM32%20%7C%20RP2040-0ea5e9)](#quick-start)
[![Controller](https://img.shields.io/badge/Control-PID%20%2B%20LADRC%2FLESO-10b981)](#2-anti-gust-ladrc--leso-controller-pidgizmoadrc)
[![Web GCS](https://img.shields.io/badge/GCS-Web%20Serial%20EN%2F中文-f59e0b)](#1-zero-install-web-serial-gcs--tuning-studio-web-gcs)

> Built upon the open-source [qqqlab/madflight](https://github.com/qqqlab/madflight) flight controller framework (MIT License).
> See [README_CN.md](README_CN.md) for the full Chinese documentation.

---

## Preview — Bilingual Minimal Web Serial Studio (EN / 中文)

Designed with Linear / Apple Notes restraint: **zero slogans, zero clutter, two-pane layout (`Live` / `Console`)**, optimizing **UX** (calm high-contrast workspace), **DX** (zero-dependency HTML/CSS/JS), and **AX** (semantic landmarks, `data-testid` selectors, and `window.__GCS__` programmatic API).

### English ([`web-gcs/index.html`](web-gcs/index.html))
![Web Serial GCS English](docs/web_gcs_en.png)

### 简体中文 ([`web-gcs/index_zh.html`](web-gcs/index_zh.html))
![Web Serial GCS Chinese](docs/web_gcs_zh.png)

Open [`web-gcs/index.html`](web-gcs/index.html) or [`web-gcs/index_zh.html`](web-gcs/index_zh.html) directly in Chrome / Edge — **no drivers, Electron, or backend required**:
- **Hardware Mode (`Connect`)**: USB Web Serial (`115200` / `230400` / `921600`), 50 Hz `@GCS` NDJSON telemetry, live parameter apply/save, Serial Console tab, CSV export, and E-Stop.
- **Built-in 1000 Hz Simulator**: Runs immediately with zero hardware — toggle `ADRC` / `PID`, inject `1-Cosine` / `Step` / `Dryden` gusts (`G`), trigger `+15°` step test (`S`), and run `PID vs ADRC` duel (`D`).
- **Agent & Test API (`window.__GCS__`)**: `getState()`, `setLang('en'|'zh')`, `setTab('live'|'console')`, `setController('ADRC'|'BASIC')`, `injectGust()`, `runStep()`, `runDuel()`, `sendCli(cmd)`.

---

## Key Improvements Over Upstream `madflight`

### 1. Zero-Install Web Serial GCS & Structured Telemetry Protocol (`web-gcs/`, `src/cli/`)
- Added **`webgcs [hz|off]`** (`telem` alias) CLI command streaming compact `@GCS {...}` NDJSON frames (attitude RPY, filtered gyro, setpoints, P/I/D terms, LESO disturbance estimate `z2`, controller output, 4-motor outputs, armed state, flight mode, active controller, battery voltage).
- Added **`pidmode <BASIC|ADRC|EXPERIMENTAL>`** hot-switching CLI command with **disarmed-only safety interlock** (refuses switching while armed).
- Added **`step <roll|pitch|yaw|off> <amp> <ms>`** bounded bench excitation command (hard-clamped to `±20°` in `ANGLE` mode / `±80°/s` in `RATE` mode, max `3000 ms`, auto-cleared on timeout, disarm, or `q`).
- Built standalone [`web-gcs/index.html`](web-gcs/index.html) featuring:
  - 3D attitude & animated wind-gust vector canvas + live M1–M4 thrust bars;
  - Multi-channel real-time oscilloscope with CSV export;
  - Online PID & LADRC parameter sliders (`set` / `dump pid` / `save`);
  - Automated time-domain step-response evaluator ($t_r$, $M_p$, $t_s$, $e_{ss}$).

### 2. Anti-Gust LADRC + LESO Controller (`src/pid/LadrcCore.h`, `src/pid/PidGizmoADRC.*`)
- Implemented `PidGizmoADRC` (`pid_gizmo = ADRC`) adhering natively to `madflight`'s `PidGizmo` interface and `cfg.pid_*` parameter slots (zero EEPROM or MAVLink schema breakage).
- **Exact Discrete-Time Pole-Placement 2nd-Order LESO** per angular-rate axis ($\dot{\omega} = b_0 u + f(t)$):
  $$\beta = e^{-\omega_o \Delta t}, \quad l_1 = 1 - \beta^2, \quad l_2 = \frac{(1 - \beta)^2}{\Delta t}$$
  - Unconditionally Schur-stable at any loop rate (`250 Hz`–`2000 Hz`).
  - Estimates lumped aerodynamic wind-gust torque + inertia mismatch + cross-coupling $z_2 \approx f(t)$ in real time and cancels it via bounded feedforward $-k_{ff} z_2 / b_0$.
  - Built-in actuator-saturation anti-windup (feeds actual clamped $u_{prev}$ back into the LESO prediction step) and derivative-on-measurement damping (eliminates setpoint derivative kick).
- Header-only pure C++ math core [`src/pid/LadrcCore.h`](src/pid/LadrcCore.h) shared bit-for-bit between embedded firmware and native host benchmarks.

### 3. Upstream AHRS Bug Fix (`src/ahr/Madgwick/Madgwick.cpp`)
- Discovered and fixed a duplicate `deg -> rad` gyro scaling bug in `Madgwick::update6DOF()` where `AhrGizmoMadgwick` already converted `gx, gy, gz` to `rad/s`, causing 6-DOF Madgwick to under-integrate gyro rates by `57.3×` (`13.89°` RMS error reduced to **`0.86°`** RMS after the fix).

### 4. Board Profiles & Anti-Gust Example (`src/brd/`, `examples/15.AntiGustQuad/`)
- Added [`src/brd/esp32s3_micro_quad.h`](src/brd/esp32s3_micro_quad.h) (`[env:ESP32-S3-MicroQuad]`) and [`src/brd/stm32f407_lab.h`](src/brd/stm32f407_lab.h) (`[env:STM32F407]`) in [`platformio.ini`](platformio.ini).
- Added ready-to-flash [`examples/15.AntiGustQuad/`](examples/15.AntiGustQuad/) preconfigured for `ADRC`, WebGCS telemetry, and disarm/failsafe motor cutoff.

---

## Reproducible C++ Quantitative Benchmarks (`benchmarks/`)

All benchmarks compile and execute the **actual firmware C++ code** (`LadrcCore.h`, `Mahony.cpp`, `Madgwick.cpp`, `vqf.c`, `quaternion.cpp`) natively at `1000 Hz` (`make -C benchmarks all`):

### Experiment 1 — Anti-Gust Hover Rejection & Inertia Mismatch Robustness
Micro-quadrotor roll loop under sequential **Step Crosswind Gust** (`+1400 deg/s²`, `0.5–1.5 s`) and **1-Cosine Gust Pulse** (`-1600 deg/s²`, `2.2–3.4 s`) with `18 ms` motor lag and gyro noise:

| Scenario | Controller | Peak Roll Dev. [deg] | Roll RMS Error [deg] | Improvement |
| :--- | :--- | :---: | :---: | :---: |
| Nominal Plant | `BASIC PID` (BF defaults) | 2.99° | 1.06° | Baseline |
| Nominal Plant | **`LADRC + LESO` (`ADRC`)** | **1.64°** | **0.55°** | **-45.2% Peak / -48.2% RMS** |
| +35% Inertia Mismatch | `BASIC PID` (BF defaults) | 4.19° | 1.47° | Baseline |
| +35% Inertia Mismatch | **`LADRC + LESO` (`ADRC`)** | **2.29°** | **0.75°** | **-45.3% Peak / -48.8% RMS** |

![Anti-Gust Hover Rejection](benchmarks/results/gust_rejection.svg)

![LESO Disturbance Tracking](benchmarks/results/eso_tracking.svg)

### Experiment 2 — `+15°` Attitude Step Response Under Steady Crosswind Bias (`+900 deg/s²`)

| Controller | Rise Time $t_r$ (10%→90%) | Overshoot $M_p$ | Settling Time $t_s$ (±5%) | Steady-State Error $e_{ss}$ |
| :--- | :---: | :---: | :---: | :---: |
| `BASIC PID` | 446.0 ms | 0.00% | 578.0 ms | 0.003° |
| **`LADRC + LESO`** | **339.0 ms (-24.0%)** | **0.00%** | **471.0 ms (-18.5%)** | **0.000°** |

![Step Response](benchmarks/results/step_response.svg)

### Experiment 3 — AHRS Estimator Comparison Under 120 Hz Rotor Vibration & Gyro Bias
Dynamic `±20°` roll maneuver at `1000 Hz` with `0.8 deg/s` gyro bias and `120 Hz` motor vibration (`0.32 g` accel / `4.5 deg/s` gyro):

| AHRS Estimator (Actual Firmware C++) | Roll RMS Error [deg] | Max Peak Error [deg] | Notes |
| :--- | :---: | :---: | :--- |
| `Madgwick` (6DOF, PT1 60 Hz) — *before bugfix* | 13.892° | 21.195° | Upstream duplicate `deg->rad` bug |
| **`Madgwick` (6DOF, PT1 60 Hz) — *fixed*** | **0.859°** | **1.081°** | Lowest error after 6DOF fix |
| `Mahony_BF` (1g-gated, PT1 60 Hz) | 1.140° | 1.477° | Robust against linear acceleration |
| `Mahony` (PT1 60 Hz) | 1.142° | 1.469° | Lightweight default baseline |
| `VQF` (6D unfiltered) | 1.628° | 2.615° | Bias estimation without pre-LPF |

![AHRS Vibration Benchmark](benchmarks/results/ahrs_vibration.svg)

---

## Quick Start

### 1. Try the Web Serial GCS & Simulator (Zero Hardware)
Open [`web-gcs/index.html`](web-gcs/index.html) directly in Chrome/Edge (or serve locally via `python3 -m http.server 8080 --directory web-gcs`).

### 2. Build Firmware with PlatformIO
Create a local `src/main.cpp` (gitignored) selecting the anti-gust quadcopter example:
```bash
printf '#include "../examples/15.AntiGustQuad/main_antigust.cpp"\n' > src/main.cpp
pio run -e ESP32-S3-MicroQuad
```
Verified PlatformIO ESP32-S3 footprint (`ESP32-S3-MicroQuad` / `ESP32-S3`):
- **RAM**: `10.6%` (`34,572 B / 327,680 B`)
- **Flash**: `22.4%` (`747,539 B / 3,342,336 B`) — only `+16 B` RAM and `+6.1 KB` Flash over upstream `madflight`.

### 3. Reproduce C++ Benchmarks & SVG Plots
```bash
make -C benchmarks all
```

### 4. CLI Quick Reference (USB Serial @ 115200 baud)
```text
webgcs 50               # Start 50 Hz @GCS JSON stream for Web Serial GCS
webgcs off              # Stop telemetry stream (or press 'q')
pidmode ADRC            # Switch to LADRC+LESO controller (disarmed only)
pidmode BASIC           # Switch to BASIC PID controller (disarmed only)
set pid_kp0 24          # Live-tune ADRC wc [rad/s] (or PID Kp in BASIC)
set pid_ki0 80          # Live-tune ADRC wo [rad/s] (or PID Ki in BASIC)
set pid_ka0 18000       # Live-tune ADRC b0 [deg/s^2 per unit u]
set pid_kb0 1.0         # Live-tune ADRC disturbance rejection gain k_ff
step roll 15 1200       # Bounded bench step (+15 deg for 1200 ms; REMOVE PROPS!)
save                    # Save configuration to flash & reboot
```

---

## Safety Disclaimer

> **REMOVE PROPELLERS** or secure the airframe on a mechanical test rig before running any motor tests or `step` bench commands. This software is intended for educational and small-scale MAV research only and is NOT suitable for manned vehicles. Use at your own risk.

## Credits & License

- **Upstream Framework**: [qqqlab/madflight](https://github.com/qqqlab/madflight) — MIT License, Copyright (c) 2023–2026 madflight.com.
- **Improvements (`PidGizmoADRC`, `LadrcCore`, Web Serial GCS, CLI telemetry, benchmarks, Madgwick 6DOF fix)**: MIT License. See [`LICENSE`](LICENSE).
