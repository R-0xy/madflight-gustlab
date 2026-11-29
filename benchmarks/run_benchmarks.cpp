/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors

Native C++ Reproducible Benchmark Suite for madflight-gustlab
Directly links and evaluates actual firmware C++ implementations:
  1. src/pid/LadrcCore.h           (PidGizmoADRC exact discrete-time LESO + LADRC)
  2. BASIC PID baseline            (exact PidGizmoBASIC math & Betaflight scaling)
  3. src/ahr/Mahony/Mahony.cpp     (Mahony & Mahony_BF 1g-gated AHRS)
  4. src/ahr/Madgwick/Madgwick.cpp (Madgwick gradient-descent AHRS)
  5. src/ahr/vqf/vqf.c             (VQF 6D sensor fusion)
  6. src/tbx/quaternion.cpp        (madflight quaternion-to-Euler conversion)

Outputs:
  - benchmarks/results/gust_rejection.csv
  - benchmarks/results/step_response.csv
  - benchmarks/results/ahrs_vibration.csv
  - Markdown quantitative summary table printed to stdout
===========================================================================================*/

#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <random>
#include <string>
#include <vector>

#include "../src/pid/LadrcCore.h"
#include "../src/ahr/Mahony/Mahony.h"
#include "../src/ahr/Madgwick/Madgwick.h"
#include "../src/ahr/vqf/vqf.h"
#include "../src/tbx/quaternion.h"

static constexpr float kPi = 3.14159265358979323846f;
static constexpr float kDeg2Rad = kPi / 180.0f;

static inline float clampf(float v, float lo, float hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

struct PT1Filter {
  float s = 0.0f;
  float k = 1.0f;
  void init(float fs, float fc) {
    if (fc <= 0.0f || fc >= fs) k = 1.0f;
    else k = 1.0f - expf(-2.0f * kPi * fc / fs);
    s = 0.0f;
  }
  float apply(float x) {
    s += k * (x - s);
    return s;
  }
};

// Exact mirror of PidGizmoBASIC single-axis inner rate controller
struct BasicPidAxis {
  float kp = 0.032029f * 0.001f * 45.0f;
  float ki = 0.244381f * 0.001f * 80.0f;
  float kd = 0.000529f * 0.001f * 30.0f;
  float i_limit = 0.15f;
  float dt = 0.001f;
  float i_term = 0.0f;
  float err_prev = 0.0f;
  PT1Filter d_filt;

  void init(float fs, float kp_bf = 45.0f, float ki_bf = 80.0f, float kd_bf = 30.0f,
            float ilim_pct = 15.0f, float d_fc = 30.0f) {
    dt = 1.0f / fs;
    kp = 0.032029f * 0.001f * kp_bf;
    ki = 0.244381f * 0.001f * ki_bf;
    kd = 0.000529f * 0.001f * kd_bf;
    i_limit = 0.01f * ilim_pct;
    i_term = 0.0f;
    err_prev = 0.0f;
    d_filt.init(fs, d_fc);
  }

  float step(float rate_sp, float gyro_meas) {
    float err = rate_sp - gyro_meas;
    float p = kp * err;
    i_term = clampf(i_term + ki * err * dt, -i_limit, i_limit);
    float d_raw = kd * (err - err_prev) / dt;
    err_prev = err;
    float d = d_filt.apply(d_raw);
    return clampf(p + i_term + d, -0.85f, 0.85f);
  }
};

struct QuadRollPlant {
  float angle = 0.0f;   // deg
  float rate = 0.0f;    // deg/s
  float u_act = 0.0f;   // motor lag state
  float b_true = 18500.0f; // deg/s^2 per unit u
  float damp = 1.8f;       // 1/s
  float tau_motor = 0.018f; // 18 ms ESC+rotor time constant

  void step(float u_cmd, float gust_deg_s2, float dt) {
    u_act += (u_cmd - u_act) * (dt / tau_motor);
    float accel = b_true * u_act - damp * rate + gust_deg_s2;
    rate += accel * dt;
    angle += rate * dt;
  }
};

static float gust_profile_hover(float t) {
  // 0.5-1.5s: Step crosswind gust (+1400 deg/s^2, 40ms rise)
  // 2.2-3.4s: 1-Cosine negative gust pulse (-1600 deg/s^2 peak)
  if (t >= 0.5f && t <= 1.5f) {
    return 1400.0f * (1.0f - expf(-(t - 0.5f) / 0.04f));
  }
  if (t >= 2.2f && t <= 3.4f) {
    return -0.5f * 1600.0f * (1.0f - cosf(2.0f * kPi * (t - 2.2f) / 1.2f));
  }
  return 0.0f;
}

struct HoverMetrics {
  float peak_deg = 0.0f;
  float rms_deg = 0.0f;
  float eso_rmse = 0.0f;
};

static void run_gust_experiment(float inertia_scale, bool write_csv, HoverMetrics &m_pid, HoverMetrics &m_adrc) {
  const float fs = 1000.0f;
  const float dt = 1.0f / fs;
  const int N = 4000; // 4.0 seconds
  const float angl_mult = 5.0f;

  QuadRollPlant plant_pid, plant_adrc;
  plant_pid.b_true = 18500.0f / inertia_scale;
  plant_adrc.b_true = 18500.0f / inertia_scale;

  BasicPidAxis pid_ctl;
  pid_ctl.init(fs, 45.0f, 80.0f, 30.0f, 15.0f, 30.0f);

  LadrcAxis adrc_ctl;
  adrc_ctl.configure(dt, 22.0f, 75.0f, 18000.0f, 1.0f, 0.35f, 0.85f);
  PT1Filter adrc_d_filt;
  adrc_d_filt.init(fs, 35.0f);
  float adrc_kd = 0.000529f * 0.001f * 8.0f;
  float adrc_y_prev = 0.0f;

  std::mt19937 rng(42);
  std::normal_distribution<float> noise(0.0f, 0.6f);

  FILE *fp = nullptr;
  if (write_csv) {
    fp = fopen("benchmarks/results/gust_rejection.csv", "w");
    fprintf(fp, "t,gust_deg_s2,pid_roll,adrc_roll,adrc_z2,pid_u,adrc_u\n");
  }

  double pid_sq = 0.0, adrc_sq = 0.0, eso_sq = 0.0;
  float pid_pk = 0.0f, adrc_pk = 0.0f;

  for (int i = 0; i < N; i++) {
    float t = i * dt;
    float gust = gust_profile_hover(t);
    float n = noise(rng);

    // BASIC PID
    float sp_pid = clampf(angl_mult * (0.0f - plant_pid.angle), -300.0f, 300.0f);
    float u_pid = pid_ctl.step(sp_pid, plant_pid.rate + n);
    plant_pid.step(u_pid, gust, dt);

    // LADRC + LESO
    float y_adrc = plant_adrc.rate + n;
    float sp_adrc = clampf(angl_mult * (0.0f - plant_adrc.angle), -300.0f, 300.0f);
    float d_raw = -adrc_kd * (y_adrc - adrc_y_prev) / dt;
    adrc_y_prev = y_adrc;
    float d_eff = adrc_d_filt.apply(d_raw);
    auto out = adrc_ctl.step(sp_adrc, y_adrc, d_eff);
    plant_adrc.step(out.u, gust, dt);

    pid_pk = fmaxf(pid_pk, fabsf(plant_pid.angle));
    adrc_pk = fmaxf(adrc_pk, fabsf(plant_adrc.angle));
    pid_sq += (double)plant_pid.angle * plant_pid.angle;
    adrc_sq += (double)plant_adrc.angle * plant_adrc.angle;
    double derr = (double)(out.z2 - gust);
    eso_sq += derr * derr;

    if (fp && (i % 4 == 0)) {
      fprintf(fp, "%.4f,%.2f,%.4f,%.4f,%.2f,%.4f,%.4f\n",
              t, gust, plant_pid.angle, plant_adrc.angle, out.z2, u_pid, out.u);
    }
  }
  if (fp) fclose(fp);

  m_pid.peak_deg = pid_pk;
  m_pid.rms_deg = (float)sqrt(pid_sq / N);
  m_adrc.peak_deg = adrc_pk;
  m_adrc.rms_deg = (float)sqrt(adrc_sq / N);
  m_adrc.eso_rmse = (float)sqrt(eso_sq / N);
}

struct StepMetrics {
  float tr_ms = 0.0f;
  float mp_pct = 0.0f;
  float ts_ms = 0.0f;
  float ess_deg = 0.0f;
};

static StepMetrics compute_step_metrics(const std::vector<float> &ts, const std::vector<float> &ys,
                                        float t_step, float target) {
  StepMetrics m;
  float t10 = -1.0f, t90 = -1.0f, peak = -1e9f;
  size_t idx0 = 0;
  for (size_t i = 0; i < ts.size(); i++) {
    if (ts[i] >= t_step) { idx0 = i; break; }
  }
  for (size_t i = idx0; i < ts.size(); i++) {
    float t_rel = ts[i] - t_step;
    float y = ys[i];
    if (t10 < 0.0f && y >= 0.1f * target) t10 = t_rel;
    if (t90 < 0.0f && y >= 0.9f * target) t90 = t_rel;
    if (y > peak) peak = y;
  }
  m.tr_ms = (t10 >= 0.0f && t90 >= 0.0f) ? (t90 - t10) * 1000.0f : -1.0f;
  m.mp_pct = fmaxf(0.0f, (peak - target) / target * 100.0f);

  float ts_val = ts.back() - t_step;
  for (int i = (int)ts.size() - 1; i >= (int)idx0; i--) {
    if (fabsf(ys[i] - target) > 0.05f * target) {
      ts_val = (i + 1 < (int)ts.size() ? ts[i + 1] : ts[i]) - t_step;
      break;
    }
    if (i == (int)idx0) ts_val = 0.0f;
  }
  m.ts_ms = ts_val * 1000.0f;

  // Steady-state error over last 20%
  size_t tail0 = idx0 + (ts.size() - idx0) * 4 / 5;
  double sum = 0.0;
  for (size_t i = tail0; i < ys.size(); i++) sum += ys[i];
  float mean_tail = (float)(sum / (ys.size() - tail0));
  m.ess_deg = fabsf(target - mean_tail);
  return m;
}

static void run_step_experiment(StepMetrics &sm_pid, StepMetrics &sm_adrc) {
  const float fs = 1000.0f;
  const float dt = 1.0f / fs;
  const int N = 2200; // 2.2 s
  const float t_step = 0.2f;
  const float target_deg = 15.0f;
  const float crosswind_bias = 900.0f; // constant steady crosswind torque
  const float angl_mult = 5.0f;

  QuadRollPlant plant_pid, plant_adrc;
  BasicPidAxis pid_ctl;
  pid_ctl.init(fs, 45.0f, 80.0f, 30.0f, 15.0f, 30.0f);

  LadrcAxis adrc_ctl;
  adrc_ctl.configure(dt, 22.0f, 75.0f, 18000.0f, 1.0f, 0.35f, 0.85f);
  PT1Filter adrc_d_filt;
  adrc_d_filt.init(fs, 35.0f);
  float adrc_kd = 0.000529f * 0.001f * 8.0f;
  float adrc_y_prev = 0.0f;

  FILE *fp = fopen("benchmarks/results/step_response.csv", "w");
  fprintf(fp, "t,target,pid_roll,adrc_roll\n");

  std::vector<float> ts, y_pid, y_adrc;
  ts.reserve(N); y_pid.reserve(N); y_adrc.reserve(N);

  for (int i = 0; i < N; i++) {
    float t = i * dt;
    float tgt = (t >= t_step) ? target_deg : 0.0f;

    float sp_pid = clampf(angl_mult * (tgt - plant_pid.angle), -300.0f, 300.0f);
    float u_pid = pid_ctl.step(sp_pid, plant_pid.rate);
    plant_pid.step(u_pid, crosswind_bias, dt);

    float sp_adrc = clampf(angl_mult * (tgt - plant_adrc.angle), -300.0f, 300.0f);
    float d_raw = -adrc_kd * (plant_adrc.rate - adrc_y_prev) / dt;
    adrc_y_prev = plant_adrc.rate;
    float d_eff = adrc_d_filt.apply(d_raw);
    auto out = adrc_ctl.step(sp_adrc, plant_adrc.rate, d_eff);
    plant_adrc.step(out.u, crosswind_bias, dt);

    ts.push_back(t);
    y_pid.push_back(plant_pid.angle);
    y_adrc.push_back(plant_adrc.angle);
    if (i % 4 == 0) {
      fprintf(fp, "%.4f,%.2f,%.4f,%.4f\n", t, tgt, plant_pid.angle, plant_adrc.angle);
    }
  }
  fclose(fp);

  sm_pid = compute_step_metrics(ts, y_pid, t_step, target_deg);
  sm_adrc = compute_step_metrics(ts, y_adrc, t_step, target_deg);
}

struct AhrsMetrics {
  float rms_deg = 0.0f;
  float max_deg = 0.0f;
};

static void quat_mult(const float q1[4], const float q2[4], float out[4]) {
  out[0] = q1[0]*q2[0] - q1[1]*q2[1] - q1[2]*q2[2] - q1[3]*q2[3];
  out[1] = q1[0]*q2[1] + q1[1]*q2[0] + q1[2]*q2[3] - q1[3]*q2[2];
  out[2] = q1[0]*q2[2] - q1[1]*q2[3] + q1[2]*q2[0] + q1[3]*q2[1];
  out[3] = q1[0]*q2[3] + q1[1]*q2[2] - q1[2]*q2[1] + q1[3]*q2[0];
}

static void run_ahrs_benchmark(AhrsMetrics &m_mah, AhrsMetrics &m_mah_bf,
                               AhrsMetrics &m_madg, AhrsMetrics &m_vqf) {
  const float fs = 1000.0f;
  const float dt = 1.0f / fs;
  const int N = 6000; // 6.0 s

  Mahony mah, mah_bf;
  mah_bf.config_alen2_min = 0.81f;
  mah_bf.config_alen2_max = 1.21f;
  Madgwick madg;
  initVqf(dt, dt, dt);

  PT1Filter g_lpf[3], a_lpf[3];
  for (int k = 0; k < 3; k++) {
    g_lpf[k].init(fs, 60.0f);
    a_lpf[k].init(fs, 30.0f);
  }

  std::mt19937 rng(123);
  std::normal_distribution<float> g_noise(0.0f, 0.35f);
  std::normal_distribution<float> a_noise(0.0f, 0.04f);

  FILE *fp = fopen("benchmarks/results/ahrs_vibration.csv", "w");
  fprintf(fp, "t,true_roll,mahony_err,mahony_bf_err,madgwick_err,vqf_err\n");

  double sq_mah = 0, sq_mah_bf = 0, sq_madg = 0, sq_vqf = 0;
  float pk_mah = 0, pk_mah_bf = 0, pk_madg = 0, pk_vqf = 0;

  for (int i = 0; i < N; i++) {
    float t = i * dt;
    // Ground-truth dynamic roll maneuver: +/- 20 deg at 0.5 Hz + 0.8 deg/s gyro bias + 120 Hz rotor vibration
    float true_roll = 20.0f * sinf(2.0f * kPi * 0.5f * t);
    float true_gx = 20.0f * 2.0f * kPi * 0.5f * cosf(2.0f * kPi * 0.5f * t); // deg/s

    float phi = true_roll * kDeg2Rad;
    float vib_a = 0.32f * sinf(2.0f * kPi * 120.0f * t); // strong 120 Hz motor vibration [g]
    float vib_g = 4.5f * sinf(2.0f * kPi * 120.0f * t);  // 120 Hz gyro vibration [deg/s]

    // NED accelerometer (gravity along +Z when level -> madflight convention: ax=0, ay=sin(phi), az=cos(phi))
    float ax_raw = 0.0f + vib_a * 0.4f + a_noise(rng);
    float ay_raw = sinf(phi) + vib_a + a_noise(rng);
    float az_raw = cosf(phi) + vib_a * 0.8f + a_noise(rng);

    // Gyro with 0.8 deg/s uncalibrated bias + vibration
    float gx_raw = true_gx + 0.8f + vib_g + g_noise(rng);
    float gy_raw = 0.0f + 0.3f + vib_g * 0.4f + g_noise(rng);
    float gz_raw = 0.0f - 0.2f + g_noise(rng);

    float gx_f = g_lpf[0].apply(gx_raw);
    float gy_f = g_lpf[1].apply(gy_raw);
    float gz_f = g_lpf[2].apply(gz_raw);
    float ax_f = a_lpf[0].apply(ax_raw);
    float ay_f = a_lpf[1].apply(ay_raw);
    float az_f = a_lpf[2].apply(az_raw);

    mah.update6DOF(gx_f * kDeg2Rad, gy_f * kDeg2Rad, gz_f * kDeg2Rad, ax_f, ay_f, az_f, dt);
    mah_bf.update6DOF(gx_f * kDeg2Rad, gy_f * kDeg2Rad, gz_f * kDeg2Rad, ax_f, ay_f, az_f, dt);
    madg.update6DOF(gx_f * kDeg2Rad, gy_f * kDeg2Rad, gz_f * kDeg2Rad, ax_f, ay_f, az_f, dt);

    // VQF expects unfiltered ENU inputs (matching AhrGizmoVqf.h exact transform)
    float vqf_gyr[3] = { gy_raw * kDeg2Rad, gx_raw * kDeg2Rad, -gz_raw * kDeg2Rad };
    float vqf_acc[3] = { ay_raw * 9.81f, ax_raw * 9.81f, -az_raw * 9.81f };
    updateGyr(vqf_gyr);
    updateAcc(vqf_acc);
    float q_enu[4], q_vqf[4];
    getQuat6D(q_enu);
    float q_trans[4] = { 0.0f, 0.70710678f, 0.70710678f, 0.0f };
    quat_mult(q_enu, q_trans, q_vqf);

    float q_mah[4] = { mah.q0, mah.q1, mah.q2, mah.q3 };
    float q_mbf[4] = { mah_bf.q0, mah_bf.q1, mah_bf.q2, mah_bf.q3 };
    float q_mad[4] = { madg.q0, madg.q1, madg.q2, madg.q3 };
    float e_mah[3], e_mbf[3], e_mad[3], e_vqf[3];
    quaternion_to_euler_deg(e_mah, q_mah);
    quaternion_to_euler_deg(e_mbf, q_mbf);
    quaternion_to_euler_deg(e_mad, q_mad);
    quaternion_to_euler_deg(e_vqf, q_vqf);

    float err_mah = e_mah[0] - true_roll;
    float err_mbf = e_mbf[0] - true_roll;
    float err_mad = e_mad[0] - true_roll;
    float err_vqf = e_vqf[0] - true_roll;

    // Evaluate after 0.5 s warmup
    if (i >= 500) {
      sq_mah += err_mah * err_mah;
      sq_mah_bf += err_mbf * err_mbf;
      sq_madg += err_mad * err_mad;
      sq_vqf += err_vqf * err_vqf;
      pk_mah = fmaxf(pk_mah, fabsf(err_mah));
      pk_mah_bf = fmaxf(pk_mah_bf, fabsf(err_mbf));
      pk_madg = fmaxf(pk_madg, fabsf(err_mad));
      pk_vqf = fmaxf(pk_vqf, fabsf(err_vqf));
    }

    if (i % 6 == 0) {
      fprintf(fp, "%.4f,%.3f,%.4f,%.4f,%.4f,%.4f\n",
              t, true_roll, err_mah, err_mbf, err_mad, err_vqf);
    }
  }
  fclose(fp);

  const int M = N - 500;
  m_mah = { (float)sqrt(sq_mah / M), pk_mah };
  m_mah_bf = { (float)sqrt(sq_mah_bf / M), pk_mah_bf };
  m_madg = { (float)sqrt(sq_madg / M), pk_madg };
  m_vqf = { (float)sqrt(sq_vqf / M), pk_vqf };
}

int main() {
  HoverMetrics h_pid_nom, h_adrc_nom;
  HoverMetrics h_pid_heavy, h_adrc_heavy;
  StepMetrics s_pid, s_adrc;
  AhrsMetrics a_mah, a_mbf, a_madg, a_vqf;

  run_gust_experiment(1.00f, true, h_pid_nom, h_adrc_nom);
  run_gust_experiment(1.35f, false, h_pid_heavy, h_adrc_heavy);
  run_step_experiment(s_pid, s_adrc);
  run_ahrs_benchmark(a_mah, a_mbf, a_madg, a_vqf);

  float rms_imp_nom = (1.0f - h_adrc_nom.rms_deg / h_pid_nom.rms_deg) * 100.0f;
  float pk_imp_nom = (1.0f - h_adrc_nom.peak_deg / h_pid_nom.peak_deg) * 100.0f;
  float rms_imp_hvy = (1.0f - h_adrc_heavy.rms_deg / h_pid_heavy.rms_deg) * 100.0f;
  float pk_imp_hvy = (1.0f - h_adrc_heavy.peak_deg / h_pid_heavy.peak_deg) * 100.0f;

  printf("=== EXPERIMENT 1: ANTI-GUST HOVER REJECTION (Nominal Plant) ===\n");
  printf("BASIC PID   : Peak = %6.2f deg | RMS = %5.2f deg\n", h_pid_nom.peak_deg, h_pid_nom.rms_deg);
  printf("LADRC + ESO : Peak = %6.2f deg (-%4.1f%%) | RMS = %5.2f deg (-%4.1f%%) | ESO RMSE = %.1f deg/s^2\n",
         h_adrc_nom.peak_deg, pk_imp_nom, h_adrc_nom.rms_deg, rms_imp_nom, h_adrc_nom.eso_rmse);

  printf("\n=== EXPERIMENT 1B: ROBUSTNESS UNDER +35%% INERTIA/PAYLOAD MISMATCH ===\n");
  printf("BASIC PID   : Peak = %6.2f deg | RMS = %5.2f deg\n", h_pid_heavy.peak_deg, h_pid_heavy.rms_deg);
  printf("LADRC + ESO : Peak = %6.2f deg (-%4.1f%%) | RMS = %5.2f deg (-%4.1f%%)\n",
         h_adrc_heavy.peak_deg, pk_imp_hvy, h_adrc_heavy.rms_deg, rms_imp_hvy);

  printf("\n=== EXPERIMENT 2: +15 DEG STEP RESPONSE UNDER STEADY CROSSWIND ===\n");
  printf("BASIC PID   : tr = %5.1f ms | Mp = %5.2f %% | ts(5%%) = %6.1f ms | ess = %.3f deg\n",
         s_pid.tr_ms, s_pid.mp_pct, s_pid.ts_ms, s_pid.ess_deg);
  printf("LADRC + ESO : tr = %5.1f ms | Mp = %5.2f %% | ts(5%%) = %6.1f ms | ess = %.3f deg\n",
         s_adrc.tr_ms, s_adrc.mp_pct, s_adrc.ts_ms, s_adrc.ess_deg);

  printf("\n=== EXPERIMENT 3: AHRS BENCHMARK (120 Hz VIBRATION + GYRO BIAS) ===\n");
  printf("Mahony (PT1 60Hz)    : Roll RMS = %.3f deg | Max = %.3f deg\n", a_mah.rms_deg, a_mah.max_deg);
  printf("Mahony_BF (1g+PT1)   : Roll RMS = %.3f deg | Max = %.3f deg\n", a_mbf.rms_deg, a_mbf.max_deg);
  printf("Madgwick (PT1 60Hz)  : Roll RMS = %.3f deg | Max = %.3f deg\n", a_madg.rms_deg, a_madg.max_deg);
  printf("VQF (6D unfiltered)  : Roll RMS = %.3f deg | Max = %.3f deg\n", a_vqf.rms_deg, a_vqf.max_deg);

  return 0;
}
