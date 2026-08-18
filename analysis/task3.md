# Task 3 Deep Technical Analysis — Distributed Fan Control System

## 1. System Overview
Task 3 implements a distributed embedded feedback control loop deployed across multiple Raspberry Pi compute nodes communicating over ZeroMQ (ZMQ) message queue middleware with JSON serialization.

### Nodes & Responsibilities
- **RPi 2 (`control_service`)**: Executes discrete PID controller calculations, receives angle error over ZMQ, sends PWM command to fan service.
- **RPi 3 (`fan_service`)**: Interfaces with physical Pico microcontroller over serial USB (`/dev/ttyACM0`), reads raw flap angle, calculates error ($e = \text{target} - \text{actual}$), commands fan PWM ($0 - 1000$).
- **RPi 4 (`control_service_1`) & RPi 5 (`fan_service_1`)**: Duplicate second independent feedback control loop.

---

## 2. Distributed Control Sequence

```
[Fan Hardware / Pico]
       │ (Serial UART / USB)
       ▼
[FanService (RPi 3)] ── readFlapAngle()
       │
       ▼ error = target_angle - current_angle
       │ (ZMQ sender_port: "angle_sample")
       ▼
[ControlService (RPi 2)] ── receiveError()
       │
       ▼ output = PID(error)
       │ (ZMQ sender_port: "pwm_cmd")
       ▼
[FanService (RPi 3)] ── receivePWM()
       │
       ▼ writeFanPWM((int)pwm_value)
       ▼
[Fan Hardware / Motor]
```

---

## 3. Implementation Details

### 3.1 ControlService Discretized PID
```cpp
void ControlService::update_params(double kp_, double ki_, double kd_) {
    this->kp = kp_; this->ki = ki_; this->kd = kd_;
    b0 = kp * a0 + ki * Ts * a0 + kd * N;
    b1 = (kp * a1) - ki * Ts - 2 * kd * N;
    b2 = kp + kd * N;

    ke0 = (b0 / a0); ke1 = (b1 / a0); ke2 = (b2 / a0);
    ku1 = (a1 / a0); ku2 = (a2 / a0);
}

double ControlService::output(double error) {
    e2 = e1; e1 = e0; e0 = error;
    u2 = u1; u1 = u0;
    u0 = e0 * ke0 + e1 * ke1 + e2 * ke2 - u1 * ku1 - u2 * ku2;

    if (u0 > this->UMAX) u0 = UMAX;
    else if (u0 < UMIN) u0 = UMIN;
    return u0;
}
```
*Key Differences from Task 1*:
- $U_{\max} = 1000, U_{\min} = 0$ (unidirectional DC motor).
- Uses pre-divided `ke` and `ku` coefficients for runtime arithmetic efficiency.

### 3.2 Robust Message Queue Reception
```cpp
SocketQueueReceiveContext receive_context;
receive_context.task_id = "fan_service";
receive_context.port = "angle_sample";
receive_context.queue = "receiver_sample";
receive_context.timeout_s = 0.5;

nlohmann::json angle_msg = socket_queue.receive(receive_context);
if (angle_msg.is_null() || angle_msg["type"] == "Empty" || !angle_msg.contains("data")) {
    return 0.0; // Fail-safe default
}
return angle_msg["data"]["angle"];
```
