/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors (built on madflight)
===========================================================================================*/

#include "PidGizmoADRC.h"
#include "../rcl/rcl.h"
#include "../ahr/ahr.h"
#include "../veh/veh.h"
#include "../cfg/cfg.h"
#include "Arduino.h" // constrain

void PidGizmoADRC::load_param() {
  float dist_limit = 0.01f * ifneg(cfg.pid_i_limit, 35.0f);
  param_angl_mult  = ifneg(cfg.pid_angl_mult, 5.0f);

  // Roll axis (0)
  param[0].wc          = ifneg(cfg.pid_kp0, 22.0f);
  param[0].wo          = ifneg(cfg.pid_ki0, 75.0f);
  param[0].kd          = 0.000529f * 0.001f * ifneg(cfg.pid_kd0, 8.0f);
  param[0].b0          = ifneg(cfg.pid_ka0, 18000.0f);
  param[0].kff         = ifneg(cfg.pid_kb0, 1.0f);
  param[0].rate_limit  = ifneg(cfg.pid_rol_rate_lim, 300.0f);
  param[0].angle_limit = ifneg(cfg.pid_rol_angl_lim, 30.0f);
  param[0].dist_limit  = dist_limit;

  // Pitch axis (1): -1 inherits roll parameter
  param[1].wc          = (cfg.pid_kp1 < 0          ? param[0].wc          : cfg.pid_kp1);
  param[1].wo          = (cfg.pid_ki1 < 0          ? param[0].wo          : cfg.pid_ki1);
  param[1].kd          = (cfg.pid_kd1 < 0          ? param[0].kd          : 0.000529f * 0.001f * cfg.pid_kd1);
  param[1].b0          = (cfg.pid_ka1 < 0          ? param[0].b0          : cfg.pid_ka1);
  param[1].kff         = (cfg.pid_kb1 < 0          ? param[0].kff         : cfg.pid_kb1);
  param[1].rate_limit  = (cfg.pid_pit_rate_lim < 0 ? param[0].rate_limit  : cfg.pid_pit_rate_lim);
  param[1].angle_limit = (cfg.pid_pit_angl_lim < 0 ? param[0].angle_limit : cfg.pid_pit_angl_lim);
  param[1].dist_limit  = dist_limit;

  // Yaw axis (2)
  param[2].wc          = ifneg(cfg.pid_kp2, 14.0f);
  param[2].wo          = ifneg(cfg.pid_ki2, 48.0f);
  param[2].kd          = 0.000529f * 0.001f * ifneg(cfg.pid_kd2, 0.0f);
  param[2].b0          = ifneg(cfg.pid_ka2, 9000.0f);
  param[2].kff         = ifneg(cfg.pid_kb2, 1.0f);
  param[2].rate_limit  = ifneg(cfg.pid_yaw_rate_lim, 160.0f);
  param[2].angle_limit = -1.0f;
  param[2].dist_limit  = dist_limit;

  // D-damping filter
  if(cfg.pid_filt0_freq < 0) {
    cfg.pid_filt0_type = MF_FilterType::mf_PT1;
    cfg.pid_filt0_freq = 35.0f;
    cfg.pid_filt0_q    = -1.0f;
  }

  for(int axis = 0; axis < 3; axis++) {
    MF_Filter::setup(param[axis].d_filter, cfg.pid_filt0_type, pid_freq, cfg.pid_filt0_freq, cfg.pid_filt0_q);
    param[axis].ladrc.configure(pid_dt, param[axis].wc, param[axis].wo, param[axis].b0,
                                param[axis].kff, param[axis].dist_limit, 0.85f);
  }
}

void PidGizmoADRC::setup() {
  if(veh.mav_type == VEH_TYPE_PLANE) {
    set_flightmode(FlightMode::mf_PLANE_MANUAL);
  }else{
    set_flightmode(FlightMode::mf_RATE);
  }
  stick = &rcl.roll;
  gyro = &ahr.gx;
  ahrs_angle = &ahr.roll;
  state = (PidStatePID_s*) &pid.roll;
  pid_freq = imu.getSampleRate();
  if(pid_freq < 50.0f) pid_freq = 1000.0f;
  pid_dt = 1.0f / pid_freq;
  load_param();
  resetObservers();
}

FlightMode PidGizmoADRC::set_flightmode(FlightMode fm) {
  switch(fm) {
    case FlightMode::mf_RATE:
      mode[0] = Mode::RCL_RATE;
      mode[1] = Mode::RCL_RATE;
      mode[2] = Mode::RCL_RATE;
      mode[3] = Mode::RCL_PASSTHRU;
      flightmode = fm;
      break;
    case FlightMode::mf_ANGLE:
      mode[0] = Mode::RCL_ANGLE;
      mode[1] = Mode::RCL_ANGLE;
      mode[2] = Mode::RCL_RATE;
      mode[3] = Mode::RCL_PASSTHRU;
      flightmode = fm;
      break;
    case FlightMode::mf_PLANE_FBWA:
      mode[0] = Mode::RCL_ANGLE;
      mode[1] = Mode::RCL_ANGLE;
      mode[2] = Mode::RCL_PASSTHRU;
      mode[3] = Mode::RCL_PASSTHRU;
      flightmode = fm;
      break;
    case FlightMode::mf_PLANE_ROLL:
      mode[0] = Mode::RCL_ANGLE;
      mode[1] = Mode::RCL_PASSTHRU;
      mode[2] = Mode::RCL_PASSTHRU;
      mode[3] = Mode::RCL_PASSTHRU;
      flightmode = fm;
      break;
    case FlightMode::mf_PLANE_MANUAL:
      mode[0] = Mode::RCL_PASSTHRU;
      mode[1] = Mode::RCL_PASSTHRU;
      mode[2] = Mode::RCL_PASSTHRU;
      mode[3] = Mode::RCL_PASSTHRU;
      flightmode = fm;
      break;
    default:
      break;
  }
  return flightmode;
}

void PidGizmoADRC::resetObservers() {
  for(int axis = 0; axis < 3; axis++) {
    float y0 = gyro ? gyro[axis] : 0.0f;
    param[axis].ladrc.reset(y0);
    param[axis].gyro_prev = y0;
    if(state) {
      state[axis].i = 0.0f;
      state[axis].a = y0;
      state[axis].b = 0.0f;
    }
  }
}

void PidGizmoADRC::controller() {
  if(rcl.throttle == 0) {
    resetObservers();
  }

  for(int axis = 0; axis < 4; axis++) {
    switch(mode[axis]) {
      case Mode::RCL_RATE: {
        float rate_setpoint = stick[axis] * param[axis].rate_limit + pid.get_bench_step(axis, 80.0f);
        state[axis].setpoint = rate_setpoint;
        state[axis].actual = gyro[axis];
        control_axis(axis);
        break;
      }
      case Mode::RCL_ANGLE: {
        float angle_setpoint = stick[axis] * param[axis].angle_limit + pid.get_bench_step(axis, 20.0f);
        angle_setpoint = constrain(angle_setpoint, -param[axis].angle_limit, param[axis].angle_limit);
        float angle_error = angle_setpoint - ahrs_angle[axis];
        float rate_setpoint = param_angl_mult * angle_error;
        rate_setpoint = constrain(rate_setpoint, -param[axis].rate_limit, param[axis].rate_limit);
        state[axis].setpoint = rate_setpoint;
        state[axis].actual = gyro[axis];
        control_axis(axis);
        break;
      }
      case Mode::RCL_PASSTHRU: {
        state[axis].p = 0.0f;
        state[axis].i = 0.0f;
        state[axis].d = 0.0f;
        state[axis].a = 0.0f;
        state[axis].b = 0.0f;
        state[axis].sum = stick[axis];
        state[axis].setpoint = 0.0f;
        state[axis].actual = 0.0f;
        break;
      }
    }
  }
}

void PidGizmoADRC::control_axis(int axis) {
  float y = state[axis].actual;
  // Derivative-on-measurement damping avoids derivative kick on setpoint steps
  float d_raw = -param[axis].kd * (y - param[axis].gyro_prev) / pid_dt;
  float d_filt = param[axis].d_filter ? param[axis].d_filter->apply(d_raw) : d_raw;
  param[axis].gyro_prev = y;

  LadrcAxis::Output out_s = param[axis].ladrc.step(state[axis].setpoint, y, d_filt);

  state[axis].p   = out_s.u_p;
  state[axis].i   = out_s.u_dist; // ESO active disturbance rejection term
  state[axis].d   = d_filt;
  state[axis].a   = out_s.z1;     // LESO estimated angular rate [deg/s]
  state[axis].b   = out_s.z2;     // LESO estimated disturbance acceleration [deg/s^2]
  state[axis].sum = out_s.u;
}
