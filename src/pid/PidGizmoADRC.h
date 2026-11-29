/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors (built on madflight)

Anti-Gust Linear Active Disturbance Rejection Controller (LADRC + LESO) Gizmo
Implements madflight's PidGizmo interface with per-axis 2nd-order discrete-time
Linear Extended State Observer (LESO) for real-time external wind-gust torque
estimation and feedforward cancellation.

Parameter mapping (reuses madflight cfg.pid_* slots for zero EEPROM/MAVLink breakage):
  pid_kp0/1/2   : Controller bandwidth wc [rad/s]        (default: 22 / roll / 14)
  pid_ki0/1/2   : LESO observer bandwidth wo [rad/s]     (default: 75 / roll / 48)
  pid_kd0/1/2   : Optional gyro D-damping gain (BF unit) (default: 8  / roll / 0)
  pid_ka0/1/2   : Control effectiveness b0 [deg/s^2/u]   (default: 18000 / roll / 9000)
  pid_kb0/1/2   : Disturbance cancellation gain k_ff     (default: 1.0, 0 disables ESO FF)
  pid_i_limit   : Max ESO disturbance effort [% output]  (default: 35%)
  pid_angl_mult : Outer-loop Angle-to-Rate gain          (default: 5.0)
  pid_filt0_*   : D-damping low-pass filter              (default: PT1 @ 35 Hz)

Telemetry state mapping in PidStatePID_s:
  p   : proportional rate control effort
  i   : ESO disturbance feedforward cancellation effort (-k_ff * z2 / b0)
  d   : filtered gyro derivative damping effort
  a   : LESO estimated rate z1 [deg/s]
  b   : LESO estimated total disturbance acceleration z2 [deg/s^2]
  sum : total saturated control output [-0.85, +0.85]
===========================================================================================*/

#pragma once

#include "pid.h"
#include "LadrcCore.h"
#include "../cfg/cfg.h"
#include "../tbx/tbx.h"

class PidGizmoADRC : public PidGizmo {
public:
  PidGizmoADRC() { setup(); }
  const char* name() override { return "ADRC"; }
  void setup() override;
  void load_param() override;
  FlightMode set_flightmode(FlightMode fm) override;
  void controller() override;

private:
  FlightMode flightmode = FlightMode::mf_RATE;

  enum class Mode {
    RCL_RATE,
    RCL_ANGLE,
    RCL_PASSTHRU,
  };

  Mode mode[4] = {
    Mode::RCL_RATE,
    Mode::RCL_RATE,
    Mode::RCL_RATE,
    Mode::RCL_PASSTHRU
  };

  float param_angl_mult = 5.0f;

  struct axis_s {
    float wc = 22.0f;
    float wo = 75.0f;
    float kd = 0.0f;
    float b0 = 18000.0f;
    float kff = 1.0f;
    float rate_limit = 300.0f;
    float angle_limit = 30.0f;
    float dist_limit = 0.35f;
    MF_Filter *d_filter = nullptr;
    float gyro_prev = 0.0f;
    LadrcAxis ladrc;
  } param[4];

  float pid_freq = 1000.0f;
  float pid_dt = 0.001f;

  float *stick = nullptr;
  float *gyro = nullptr;
  float *ahrs_angle = nullptr;
  PidStatePID_s *state = nullptr;

  void resetObservers();
  void control_axis(int axis);
};
