/*#########################################################################################################################

Anti-Gust Quadcopter Example (LADRC + LESO + Web Serial GCS) for madflight-gustlab

Features:
  - Default PidGizmoADRC (2nd-order discrete-time pole-placement LESO disturbance rejection)
  - Live Web Serial GCS telemetry via CLI: 'webgcs 50'
  - Hot controller switching (disarmed): 'pidmode BASIC' / 'pidmode ADRC'
  - Safe bounded bench step-response test: 'step roll 15 1200'
  - Strict disarm / failsafe watchdog cutting motor outputs immediately

MIT License - Copyright (c) 2026 madflight-gustlab contributors (built on madflight)
##########################################################################################################################*/

#include "config_antigust.h"
#include <madflight.h>

void led_Blink();
void out_KillSwitchAndFailsafe();
void out_Mixer();

const float armed_min_throttle = 0.12f;
const int motor_outputs[4] = {0, 1, 2, 3}; // M1 RR, M2 FR, M3 RL, M4 FL

void setup_motors() {
  bool success = out.setup_motors(4, motor_outputs, 400, 950, 2000);
  // For micro brushed quads (e.g. StampFly / 716 coreless):
  // bool success = out.setup_brushed(4, motor_outputs, 5000);
  out.print();
  if(!success) madflight_panic("Motor init failed.");
}

void setup() {
  madflight_setup();
  if(!imu.installed()) madflight_panic("This program needs an IMU.");
  setup_motors();
  MF_printf("AntiGustQuad ready! Open web-gcs/index.html or type 'webgcs 50' / 'help'.\n");
}

void loop() {
  delay(1000);
}

void imu_loop() {
  led_Blink();
  ahr.update();
  pid.controller();
  out_KillSwitchAndFailsafe();
  out_Mixer();
}

void led_Blink() {
  uint32_t modulus = imu.update_cnt % imu.getSampleRate();
  if(modulus == 0) led.color(out.armed() ? 0 : 0x00ff00);
  if(modulus == imu.getSampleRate() / 10) led.color(out.armed() ? 0xff0000 : 0);
}

void out_KillSwitchAndFailsafe() {
  if (!out.armed() && rcl.armed) {
    out.set_armed(true);
    MF_printf("OUT: ARMED (controller=%s)\n", pid.gizmo ? pid.gizmo->name() : "NONE");
    bbx.start();
  }
  if (out.armed() && (!rcl.armed || !rcl.connected())) {
    out.set_armed(false);
    pid.clear_bench_step();
    if(!rcl.armed) {
      MF_printf("OUT: DISARMED\n");
      bbx.stop();
    }else{
      MF_printf("OUT: DISARMED due to lost radio connection\n");
    }
  }
}

void out_Mixer() {
  float const mix[4][4] = {
    {-1, -1, -1, +1},
    {-1, +1, +1, +1},
    {+1, -1, +1, +1},
    {+1, +1, -1, +1}
  };

  float thr_in = constrain(pid.throttle.sum, 0.0f, 1.0f);
  float thr = armed_min_throttle + (1.0f - armed_min_throttle) * thr_in;
  thr = constrain(thr, armed_min_throttle, 1.0f);

  if(rcl.throttle == 0) {
    for(int i = 0; i < 4; i++) out.set_output(motor_outputs[i], thr);
  }else{
    float m0 = mix[0][0] * pid.roll.sum + mix[0][1] * pid.pitch.sum + mix[0][2] * pid.yaw.sum + mix[0][3] * thr;
    float m1 = mix[1][0] * pid.roll.sum + mix[1][1] * pid.pitch.sum + mix[1][2] * pid.yaw.sum + mix[1][3] * thr;
    float m2 = mix[2][0] * pid.roll.sum + mix[2][1] * pid.pitch.sum + mix[2][2] * pid.yaw.sum + mix[2][3] * thr;
    float m3 = mix[3][0] * pid.roll.sum + mix[3][1] * pid.pitch.sum + mix[3][2] * pid.yaw.sum + mix[3][3] * thr;
    out.set_output(motor_outputs[0], m0);
    out.set_output(motor_outputs[1], m1);
    out.set_output(motor_outputs[2], m2);
    out.set_output(motor_outputs[3], m3);
  }
}
