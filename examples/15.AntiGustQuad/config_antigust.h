/*========================================================================================================================
                                      MADFLIGHT-GUSTLAB ANTI-GUST QUADCOPTER CONFIG
========================================================================================================================*/

#define MF_BOARD "brd/esp32s3_micro_quad.h"

const char madflight_config[] = R""(

//--- RCL --- Remote Controller Link
rcl_gizmo      CRSF
rcl_ser_bus    0
rcl_num_ch     16
rcl_deadband   0
pin_rcl_ppm   -1

// 2-pos / 6-pos flightmode switch: RATE vs ANGLE
rcl_flt0 RATE
rcl_flt1 RATE
rcl_flt2 RATE
rcl_flt3 ANGLE
rcl_flt4 ANGLE
rcl_flt5 ANGLE

//--- PID / Anti-Gust LADRC Configuration ---
// Switch between BASIC and ADRC live via CLI: 'pidmode ADRC' or 'pidmode BASIC' (when disarmed)
pid_gizmo        ADRC
pid_kp0          22.0       // Roll controller bandwidth wc [rad/s]
pid_ki0          75.0       // Roll LESO observer bandwidth wo [rad/s]
pid_kd0          8.0        // Roll gyro derivative damping
pid_ka0          18000.0    // Roll control effectiveness b0 [deg/s^2 per unit u]
pid_kb0          1.0        // Roll ESO disturbance cancellation gain k_ff
pid_kp1          -1.0       // Pitch inherits Roll
pid_ki1          -1.0
pid_kd1          -1.0
pid_ka1          -1.0
pid_kb1          -1.0
pid_kp2          14.0       // Yaw wc [rad/s]
pid_ki2          48.0       // Yaw wo [rad/s]
pid_kd2          0.0
pid_ka2          9000.0     // Yaw b0
pid_kb2          1.0
pid_i_limit      35.0       // Max ESO disturbance feedforward effort [% output]
pid_angl_mult    5.0        // Outer angle loop P gain
pid_filt0_type   PT1
pid_filt0_freq   35.0
pid_rol_angl_lim 30.0
pid_pit_angl_lim 30.0
pid_rol_rate_lim 300.0
pid_pit_rate_lim 300.0
pid_yaw_rate_lim 160.0

)""; // End of madflight_config
