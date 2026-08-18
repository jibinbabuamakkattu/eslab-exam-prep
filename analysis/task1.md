# Task 1 Deep Technical Analysis — Inverted Pendulum & Discrete PID Simulator

## 1. System Overview & Architecture
Task 1 implements an **Inverted Pendulum on a Moving Cart** simulation controlled via a discrete-time Proportional-Integral-Derivative (PID) controller. The core challenge is stabilizing an unstable dynamic system while handling realistic embedded system non-idealities: sensor delay, network jitter, and signal saturation.

### Components
- `SimParams`: Holds simulation parameters (`delta_t = 0.0002s`, `simulation_time`, `ref_angle`, `delay` in $\mu s$, `jitter` in $\mu s$).
- `Cart`: Dynamic physical properties ($M=5.0\text{ kg}$, $m=0.5\text{ kg}$, $len=1.0\text{ m}$, $I = m \cdot len^2$).
- `PIDController`: Inherits from pure virtual `Controller` interface. Implements discrete 2nd-order IIR PID difference equation.
- `Simulator`: Manages ring buffer `theta[1000]`, physics integration (Euler forward), and synchronization locks.

---

## 2. Mathematical Modeling & Difference Equations

### 2.1 Continuous to Discrete PID Discretization (Tustin / Bilinear Transform)
The ideal continuous PID with first-order derivative filtering:
$$u(s) = K_p e(s) + \frac{K_i}{s} e(s) + \frac{K_d N s}{s + N} e(s)$$

Using the Bilinear / Tustin approximation ($s \approx \frac{2}{T_s}\frac{z-1}{z+1}$), we arrive at a 2nd-order discrete IIR filter:
$$u[k] = \frac{b_0}{a_0}e[k] + \frac{b_1}{a_0}e[k-1] + \frac{b_2}{a_0}e[k-2] - \frac{a_1}{a_0}u[k-1] - \frac{a_2}{a_0}u[k-2]$$

### 2.2 Pre-computed Coefficients
- $N = 100$ (Derivative filter bandwidth)
- $T_s = 0.001\text{ s}$
- $a_0 = 1 + N \cdot T_s = 1.1$
- $a_1 = -(1 + a_0) = -2.1$
- $a_2 = 1.0$

Numerators computed on parameter update:
- $b_0 = K_p \cdot a_0 + K_i \cdot T_s \cdot a_0 + K_d \cdot N$
- $b_1 = (K_p \cdot a_1) - K_i \cdot T_s - 2 \cdot K_d \cdot N$
- $b_2 = K_p + K_d \cdot N$

---

## 3. Implementation Breakdown

### 3.1 Delay & Jitter via Ring Buffer
```cpp
// 1. Convert microsecond timing to discrete samples
int delay_in_samples = int(m_params.delay / (1e6 * m_params.delta_t));
int jitter_in_samples = int(m_params.jitter / (1e6 * m_params.delta_t));
int effective_delay = delay_in_samples;

// 2. Uniform random jitter offset in [-jitter, +jitter]
if (jitter_in_samples > 0) {
    int jitter_offset = (rand() % (2 * jitter_in_samples + 1)) - jitter_in_samples;
    effective_delay += jitter_offset;
}

// 3. Safety Clamping
if (effective_delay < 0) effective_delay = 0;
if (effective_delay >= buffer_size) effective_delay = buffer_size - 1;

// 4. Circular indexing with negative wrap protection
delay_index = (i - effective_delay + buffer_size) % buffer_size;
```

### 3.2 Error & Control Action
```cpp
error = m_params.ref_angle - theta.at(delay_index);
F = m_controller->output(-error); // Note negation: restoring force
```

### 3.3 Angle Normalization
```cpp
if (std::abs(theta[j]) > M_PI) {
    theta.at(j) = theta.at(j) - (theta.at(j) / std::abs(theta.at(j))) * 2 * M_PI;
}
```

---

## 4. Key Exam Insights & Trap Points
1. **Modulo arithmetic in C++**: Negative values with `%` remain negative in C++. Adding `+ buffer_size` before modulo is crucial.
2. **Shift Register Ordering**: `previous_errors[0] = previous_errors[1]; previous_errors[1] = error;` (oldest overwritten first). Must happen **after** computing $u[k]$.
3. **Sign Convention**: The simulator passes `-error` into `output()` because the applied force on the cart must oppose the angular displacement.
4. **Saturation Limits**: Force $F$ is clamped to $[-400, +400]$ N.
