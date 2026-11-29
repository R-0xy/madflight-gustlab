/*==========================================================================================
MIT License

Copyright (c) 2026 madflight-gustlab contributors (built on madflight)

STM32F407VET6 / STM32F407 Dev-Board Flight Control Lab Definition
- MCU: STM32F407VET6 (168 MHz Cortex-M4F, 512 KB Flash, 192 KB RAM)
- IMU: SPI1 (PA5 SCK, PA6 MISO, PA7 MOSI, PA4 CS, PB2 INT)
- Baro/Mag: I2C1 (PB6 SCL, PB7 SDA)
- RC Receiver: USART2 (PA2 TX, PA3 RX)
- GPS/Aux: USART1 (PA9 TX, PA10 RX)
- Motor Outputs: 4x PWM (PB0, PB1, PB8, PB9)
- LED: PA6/PC13 (active low)
===========================================================================================*/

#pragma once

#define MF_BOARD_NAME "STM32F407 Lab Board"
#define MF_MCU_NAME "STM32F407VEx"

const char madflight_board[] = R""(

// Serial Pins
pin_ser0_rx    PA3   // USART2 (RC)
pin_ser0_tx    PA2   // USART2
pin_ser0_inv   -1
pin_ser1_rx    PA10  // USART1 (GPS / Aux)
pin_ser1_tx    PA9   // USART1
pin_ser1_inv   -1

// SPI Pins (SPI1 for IMU)
pin_spi0_miso  PA6
pin_spi0_mosi  PA7
pin_spi0_sclk  PA5

// I2C Pins (I2C1 for Baro / Mag)
pin_i2c0_sda   PB7
pin_i2c0_scl   PB6

// Motor Outputs (TIM3/TIM4 hardware PWM)
pin_out0       PB0
pin_out1       PB1
pin_out2       PB8
pin_out3       PB9
pin_out4       -1
pin_out5       -1

// IMU & Status Pins
pin_imu_cs     PA4
pin_imu_int    PB2
pin_led        PC13
led_gizmo      LOW_IS_ON

// Busses
rcl_ser_bus    0
gps_ser_bus    1
imu_spi_bus    0
bar_i2c_bus    0
mag_i2c_bus    0

)""; // end of madflight_board
