/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors

Linear Active Disturbance Rejection Control (LADRC) with Exact Discrete-Time
Pole-Placement Linear Extended State Observer (LESO)

Header-only pure C++ core (zero Arduino dependencies) so both embedded firmware
(PidGizmoADRC) and native host closed-loop benchmarks execute the exact same math.

Plant model per angular-rate axis:
    d(omega)/dt = b0 * u + f(t)
where:
    omega : body angular rate [deg/s]
    u     : normalized control effort [-1, 1]
    b0    : nominal control effectiveness [deg/s^2 per unit u]
    f(t)  : generalized total disturbance (wind gusts + inertia mismatch + coupling) [deg/s^2]

Discrete-time ZOH LESO with double pole at beta = exp(-wo * dt):
    z1_pred = z1 + dt * (z2 + b0 * u_prev)
    z2_pred = z2
    e       = y_meas - z1_pred
    l1      = 1 - beta^2
    l2      = (1 - beta)^2 / dt
    z1      = z1_pred + l1 * e
    z2      = clamp(z2_pred + l2 * e, -z2_max, +z2_max)

Control law:
    u_p     = wc * (setpoint - z1) / b0
    u_dist  = clamp(-kff * z2 / b0, -dist_limit, +dist_limit)
    u       = clamp(u_p + u_dist + d_damp, -out_limit, +out_limit)
    u_prev  = u   (built-in actuator-saturation anti-windup)
===========================================================================================*/

#pragma once

#include <math.h>

class LadrcAxis {
public:
  struct Output {
    float u_p = 0.0f;    // proportional rate control effort
    float u_dist = 0.0f; // ESO disturbance cancellation effort
    float u = 0.0f;      // total clamped control output
    float z1 = 0.0f;     // estimated angular rate [deg/s]
    float z2 = 0.0f;     // estimated generalized disturbance [deg/s^2]
  };

  void configure(float dt_s, float wc_rad_s, float wo_rad_s, float b0_deg_s2,
                 float kff_gain = 1.0f, float dist_lim = 0.35f, float out_lim = 0.85f) {
    dt = (dt_s > 1e-5f) ? dt_s : 0.001f;
    wc = (wc_rad_s > 0.1f) ? wc_rad_s : 20.0f;
    wo = (wo_rad_s > 1.0f) ? wo_rad_s : 65.0f;
    b0 = (b0_deg_s2 > 100.0f) ? b0_deg_s2 : 18000.0f;
    kff = clampf(kff_gain, 0.0f, 1.5f);
    dist_limit = clampf(dist_lim, 0.0f, 0.9f);
    out_limit = clampf(out_lim, 0.1f, 1.0f);

    // Exact discrete pole placement (Schur-stable for any wo > 0 and dt > 0)
    float beta = expf(-wo * dt);
    l1 = 1.0f - beta * beta;
    float one_minus_beta = 1.0f - beta;
    l2 = (one_minus_beta * one_minus_beta) / dt;
    z2_max = dist_limit * b0 * 1.5f;
  }

  void reset(float y_init = 0.0f) {
    z1 = y_init;
    z2 = 0.0f;
    u_prev = 0.0f;
  }

  Output step(float setpoint_deg_s, float y_meas_deg_s, float d_damp_effort = 0.0f) {
    // 1. Time update (ZOH prediction using true saturated previous control u_prev)
    float z1_pred = z1 + dt * (z2 + b0 * u_prev);
    float z2_pred = z2;

    // 2. Measurement update (innovation)
    float innov = y_meas_deg_s - z1_pred;
    z1 = z1_pred + l1 * innov;
    z2 = clampf(z2_pred + l2 * innov, -z2_max, z2_max);

    // 3. Feedback + active disturbance cancellation
    float u_p = (wc * (setpoint_deg_s - z1)) / b0;
    float u_dist = clampf((-kff * z2) / b0, -dist_limit, dist_limit);
    float u_tot = clampf(u_p + u_dist + d_damp_effort, -out_limit, out_limit);

    // 4. Anti-windup: feed actual saturated control back to LESO
    u_prev = u_tot;

    Output out;
    out.u_p = u_p;
    out.u_dist = u_dist;
    out.u = u_tot;
    out.z1 = z1;
    out.z2 = z2;
    return out;
  }

  float get_z1() const { return z1; }
  float get_z2() const { return z2; }
  float get_l1() const { return l1; }
  float get_l2() const { return l2; }

private:
  static inline float clampf(float v, float lo, float hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  float dt = 0.001f;
  float wc = 22.0f;
  float wo = 75.0f;
  float b0 = 18000.0f;
  float kff = 1.0f;
  float dist_limit = 0.35f;
  float out_limit = 0.85f;
  float l1 = 0.14f;
  float l2 = 5.2f;
  float z2_max = 9450.0f;

  float z1 = 0.0f;
  float z2 = 0.0f;
  float u_prev = 0.0f;
};
