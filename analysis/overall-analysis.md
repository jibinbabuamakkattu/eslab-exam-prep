# Embedded Systems Laboratory — Unified Synthesis & Cross-Lab Analysis
**University of Siegen | Embedded Systems Group**

## 1. Unified Curriculum Architecture
Across all three laboratory tasks, the core learning objective progresses from single-node physical simulation to algorithmic scheduling, and finally to distributed multi-node hardware realization.

```
┌────────────────────────────────────────────────────────┐
│ Task 1: Inverted Pendulum (C++ / Modeling & Control)   │
│ - Discrete PID difference equation                     │
│ - Circular buffer / delay & jitter modeling            │
└─────────────────────────┬──────────────────────────────┘
                          │ Scheduling requirements
                          ▼
┌────────────────────────────────────────────────────────┐
│ Task 2: Real-Time Scheduling (Python / Real-Time Theory│
│ - Precedence-constrained DAG scheduling (LDF, EDF, LL) │
│ - Single-node and multi-core resource allocation       │
└─────────────────────────┬──────────────────────────────┘
                          │ Distributed deployment
                          ▼
┌────────────────────────────────────────────────────────┐
│ Task 3: Distributed Fan Control (C++ / ZMQ & Hardware) │
│ - Networked feedback loop over message queues          │
│ - Hardware interfacing (Pico / Serial / PWM)           │
└────────────────────────────────────────────────────────┘
```

---

## 2. Comparative Matrix: Core Implementations

| Dimension | Task 1: Inverted Pendulum | Task 2: Scheduling DAGs | Task 3: Distributed Fan |
| :--- | :--- | :--- | :--- |
| **Language** | C++17 | Python 3 (NetworkX) | C++17 (ZMQ, JSON, Serial) |
| **Control Form** | Discrete 2nd-order PID | N/A (Offline/Online Scheduler) | Discrete 2nd-order PID |
| **Feedback Latency** | Ring buffer with uniform jitter | Task WCET & Precedence | Network queue timeout (0.5s) |
| **Saturation Bounds** | $U \in [-400, +400]$ (Force) | Hard deadlines ($t_{end} \le D$) | $U \in [0, 1000]$ (PWM) |
| **Failure Handling** | Wrap-around clamp ($[-\pi, \pi]$) | Cascade drop of successors | Safe fallback to 0.0 error |

---

## 3. Recurring Patterns & High-Yield Exam Topics

### 3.1 Discrete 2nd-order PID Difference Equation
In both Task 1 and Task 3, the discrete controller implements:
$$u[k] = \frac{b_0}{a_0}e[k] + \frac{b_1}{a_0}e[k-1] + \frac{b_2}{a_0}e[k-2] - \frac{a_1}{a_0}u[k-1] - \frac{a_2}{a_0}u[k-2]$$
- 2 error history registers ($e[k-1], e[k-2]$).
- 2 output history registers ($u[k-1], u[k-2]$).
- Shift order: Oldest register updated first before assigning newest sample.

### 3.2 Circular Buffer Modular Indexing
- Negative index protection in C++: `(index + buffer_size) % buffer_size`.
- Time step conversion: $\text{Samples} = \lfloor \frac{\text{Time in }\mu s}{10^6 \cdot \Delta t} \rfloor$.

### 3.3 Graph Topology & Real-Time Constraints
- Lawler's Algorithm: Select $\text{out\_degree}=0$ with $\max(\text{deadline})$, reverse result.
- EDF Dynamic Ready Queue: Select $\text{in\_degree}=0$ with $\min(\text{deadline})$.
