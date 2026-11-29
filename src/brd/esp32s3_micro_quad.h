/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors (built on madflight)

Generic ESP32-S3 Micro Quadcopter Board Definition
- MCU: ESP32-S3 (USB-CDC Serial for Web Serial GCS @ 115200/921600 baud)
- IMU: SPI0 (BMI270 / ICM42688 / MPU6500)
- Barometer: I2C0 (BMP280 / BMP390)
- RC Receiver: UART0 (CRSF / ELRS / SBUS)
- Motors: 4x PWM / Brushed / DShot outputs (GPIO 4, 5, 6, 7)
- Status LED: WS2812 RGB (GPIO 48)
===========================================================================================*/

#pragma once

#if !ARDUINO_ARCH_ESP32
  #error "Invalid Arduino Architecture: Select ESP32-Arduino"
#elif !CONFIG_IDF_TARGET_ESP32S3
  #error "Invalid board: Select ESP32-S3"
#endif

#define MF_BOARD_NAME "ESP32-S3 MicroQuad GustLab"
#define MF_MCU_NAME "ESP32-S3"

const char madflight_board[] = R""(

//--- IMU --- Inertial Measurement Unit (SPI0)
imu_gizmo      MPU6500  // options: NONE, BMI270, ICM42688, ICM45686, MPU6000, MPU6050, MPU6500, MPU9150, MPU9250
imu_bus_type   SPI
imu_align      CW0
imu_spi_bus    0
pin_imu_cs     10
pin_imu_int    14
imu_i2c_bus    -1
imu_i2c_adr    0

//--- BAR --- Barometer (I2C0)
bar_gizmo      BMP280
bar_i2c_adr    0x76
bar_i2c_bus    0

//--- MAG ---
mag_gizmo      NONE
mag_i2c_bus    -1

//--- BAT ---
bat_gizmo      NONE
bat_i2c_bus    -1
pin_bat_v      -1
pin_bat_i      -1

//--- LED ---
led_gizmo      RGB
pin_led        48

//--- AHR ---
ahr_gizmo      MAHONY

//--- Serial Busses ---
pin_ser0_rx    18
pin_ser0_tx    17
pin_ser1_rx    16
pin_ser1_tx    15
rcl_ser_bus    0
gps_ser_bus    1

//--- SPI Bus 0 (IMU) ---
pin_spi0_miso  12
pin_spi0_mosi  11
pin_spi0_sclk  13

//--- I2C Bus 0 (Baro / Mag) ---
pin_i2c0_sda   8
pin_i2c0_scl   9

//--- Motor Outputs (M1 RR, M2 FR, M3 RL, M4 FL) ---
pin_out0       4
pin_out1       5
pin_out2       6
pin_out3       7
pin_out4       -1
pin_out5       -1

)""; // end of madflight_board
