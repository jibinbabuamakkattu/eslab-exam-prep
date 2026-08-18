# Embedded Systems Lab Exam Preparation Website & Study System
**University of Siegen | Embedded Systems Department**

An interactive, rigorous exam study platform and code-archaeology review built directly from submitted laboratory codebases across all three lab tasks.

---

## 🌟 Features
- **Task 1: Inverted Pendulum Simulator (C++)**: Discrete-time PID difference equation, circular ring buffer indexing, delay and jitter simulation, Euler integration, and state stabilization.
- **Task 2: Real-Time Scheduling Algorithms (Python)**: Directed Acyclic Graph (DAG) scheduling using Lawler's LDF, dynamic EDF, and Least Laxity (LL) for single- and multi-core architectures.
- **Task 3: Distributed Fan Control System (C++)**: Multi-Raspberry-Pi feedback control over ZeroMQ message queues, microcontroller serial interfacing, PWM actuation, and error propagation.
- **Interactive Quiz Engine**: 96+ professor-style code-completion and conceptual exam questions with full explanations.
- **Flashcard Study Mode**: 45+ categorized active-recall flashcards with shuffle.
- **Timed Exam Mode**: Configurable test simulation with automatic grading and review.
- **10-Minute Master Revision**: High-yield equation sheets and cheat sheets for last-minute cramming.

---

## 📁 Repository Structure
```text
├── index.html               # Main landing & dashboard
├── task1.html               # Task 1 PID & Simulator interactive study module
├── task2.html               # Task 2 Scheduling algorithms interactive study module
├── task3.html               # Task 3 Distributed fan control interactive study module
├── flashcards.html          # Interactive flashcard deck
├── exam.html                # Timed mock exam simulation
├── revision.html            # 10-minute master review cheat sheet
├── assets/
│   ├── style.css            # Custom responsive CSS design system
│   ├── app.js               # Quiz & flashcard engines
│   ├── questions_t1.js      # Task 1 question bank (32 questions)
│   ├── questions_t2.js      # Task 2 question bank (32 questions)
│   └── questions_t3.js      # Task 3 question bank (32 questions)
├── analysis/
│   ├── task1.md             # In-depth technical archaeology for Task 1
│   ├── task2.md             # In-depth technical archaeology for Task 2
│   ├── task3.md             # In-depth technical archaeology for Task 3
│   └── overall-analysis.md  # Unified cross-lab synthesis & comparison
└── data/                    # Supporting datasets & models
```

---

## 🚀 Live GitHub Pages Deployment
Visit the live study portal on GitHub Pages:
**[https://jibinbabuamakkattu.github.io/eslab-exam-prep/](https://jibinbabuamakkattu.github.io/eslab-exam-prep/)**
