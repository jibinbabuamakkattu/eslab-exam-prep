// Task 3 Quiz Questions — 30+ questions based on actual submitted code
// Source: eslab_estask3/src/rpi2/control_service.cpp, rpi3/fan_service.cpp, etc.

const QUESTIONS_T3 = [
  {
    id: 't3_q1',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete the PID output() function in ControlService (Task 3). The variables e0, e1, e2 (current and past errors) and u0, u1, u2 (current and past outputs) are used:',
    code: `double ControlService::output(double error) {
    // Shift error history (oldest first)
    e2 = ____;
    e1 = ____;
    e0 = ____;
    
    // Shift output history
    u2 = ____;
    u1 = ____;
    
    // Compute new output using pre-computed ke/ku coefficients
    u0 = e0 * ____ + e1 * ____ + e2 * ____ - u1 * ____ - u2 * ____;
    
    if (u0 > this->UMAX) { u0 = UMAX; }
    else if (u0 < UMIN) { u0 = UMIN; }
    return u0;
}`,
    answer: `e2 = e1;
    e1 = e0;
    e0 = error;
    u2 = u1;
    u1 = u0;
    u0 = e0 * ke0 + e1 * ke1 + e2 * ke2 - u1 * ku1 - u2 * ku2;`,
    explanation: 'Same discrete PID difference equation as Task 1, but using explicit e0/e1/e2 and u0/u1/u2 variables instead of arrays. ke0 = b0/a0, ke1 = b1/a0, ke2 = b2/a0, ku1 = a1/a0, ku2 = a2/a0 — pre-divided for efficiency.',
    concept: 'Discrete PID in distributed system (same formula as Task 1)',
    source: 'rpi2/control_service.cpp, output(), lines 95-113'
  },
  {
    id: 't3_q2',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete update_params() in ControlService. Given kp_, ki_, kd_, compute the ke/ku coefficients:',
    code: `void ControlService::update_params(double kp_, double ki_, double kd_) {
    this->kp = kp_;
    this->ki = ki_;
    this->kd = kd_;

    b0 = kp * a0 + ki * Ts * a0 + kd * N;
    b1 = (kp * a1) - ki * Ts - 2 * kd * N;
    b2 = kp + kd * N;

    ke0 = ____;
    ke1 = ____;
    ke2 = ____;
    ku1 = ____;
    ku2 = ____;
}`,
    answer: `ke0 = (b0 / a0);
    ke1 = (b1 / a0);
    ke2 = (b2 / a0);
    ku1 = (a1 / a0);
    ku2 = (a2 / a0);`,
    explanation: 'ke0-ke2 and ku1-ku2 are pre-computed divisions (b0/a0, b1/a0, b2/a0, a1/a0, a2/a0). This avoids repeated division in output() called at high frequency. Same coefficients as Task 1 PID, just pre-divided.',
    concept: 'PID coefficient pre-computation for efficiency',
    source: 'rpi2/control_service.cpp, update_params(), lines 10-27'
  },
  {
    id: 't3_q3',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the receiveError() function in ControlService (rpi2). It receives the angle error from fan_service via message queue:',
    code: `double ControlService::receiveError() {
    SocketQueueReceiveContext receive_context;
    receive_context.task_id = "____";
    receive_context.port = "____";
    receive_context.queue = "receiver_sample";
    receive_context.timeout_s = 0.5;
    
    nlohmann::json angle_msg = socket_queue.receive(receive_context);
    
    if (angle_msg.is_null()) { return 0.0; }
    if (angle_msg["type"] == "Empty" || angle_msg["type"] == "Ack") { return 0.0; }
    if (!angle_msg.contains("data")) { return 0.0; }
    
    double angle_error = angle_msg["data"]["____"];
    return angle_error;
}`,
    answer: `receive_context.task_id = "fan_service";
    receive_context.port = "angle_sample";
    ...
    double angle_error = angle_msg["data"]["angle"];`,
    explanation: 'task_id identifies the SENDER (fan_service). port identifies the message type/channel (angle_sample). The JSON data key "angle" contains the angle error value sent by FanService::sendAngle().',
    concept: 'ZMQ message queue receive with context',
    source: 'rpi2/control_service.cpp, receiveError(), lines 46-78'
  },
  {
    id: 't3_q4',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete sendPWM() in ControlService. It sends the PID output (PWM value) to fan_service via message queue:',
    code: `void ControlService::sendPWM(double pwm_value) {
    SocketQueueSendContext send_context;
    send_context.queue = "sender_sample";
    send_context.sender_port = "____";
    
    nlohmann::json pwm_msg;
    pwm_msg["type"] = "____";
    pwm_msg["____"] = pwm_value;
    
    socket_queue.send(pwm_msg, send_context);
}`,
    answer: `send_context.sender_port = "pwm_cmd";
    pwm_msg["type"] = "Request";
    pwm_msg["pwm_value"] = pwm_value;`,
    explanation: 'sender_port "pwm_cmd" identifies this as a PWM command message. type "Request" signals it\'s a data request/command. pwm_value is the JSON key. FanService::receivePWM() reads pwm_msg["data"]["pwm_value"].',
    concept: 'ZMQ message queue send with JSON payload',
    source: 'rpi2/control_service.cpp, sendPWM(), lines 80-93'
  },
  {
    id: 't3_q5',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the run() method of ControlService. This is the main control loop:',
    code: `void ControlService::run() {
    // 1. Receive angle error from fan service
    double error = ___________();
    
    report_input_to_server(error);
    
    // 2. PID computation
    double output = this->___________(-error); // Note the sign!
    // Wait — looking at actual code: does it negate?
    // What does the code actually do?
    double output2 = this->___________(error);
    
    // 3. Send PWM to fan service
    ___________(_________);
    report_output_to_server(output);
}`,
    answer: `void ControlService::run() {
    double error = receiveError();
    report_input_to_server(error);
    
    double output = this->output(error); // No negation in Task 3!
    
    sendPWM(output);
    report_output_to_server(output);
}`,
    explanation: 'Important difference from Task 1: Task 3 calls this->output(error) WITHOUT negating. In Task 1, the simulator called output(-error). In Task 3, the sign convention is handled differently — the fan_service computes error = target - current, and control_service uses it directly.',
    concept: 'Control loop in distributed system (compare to Task 1 sign)',
    source: 'rpi2/control_service.cpp, run(), lines 29-44'
  },
  {
    id: 't3_q6',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the FanService::run() method (rpi3). This is the complete control loop on the fan side:',
    code: `void FanService::run() {
    // 1. Read current flap angle from hardware
    double current_angle = ___________();
    
    // 2. Compute angle error
    double error = ___________ - ___________; 
    report_output_to_server(error);
    
    // 3. Send error to control service
    ___________(error);
    
    // 4. Receive PWM command from control service
    double pwm_value = ___________();
    
    // 5. Apply PWM to fan hardware
    ___________(pwm_value);
    report_input_to_server(pwm_value);
}`,
    answer: `double current_angle = readFlapAngle();
    double error = target_angle - current_angle;
    sendAngle(error);
    double pwm_value = receivePWM();
    writeFanPWM(pwm_value);`,
    explanation: 'FanService is the "plant interface". It reads the physical angle, computes error = target - current, sends error to control, receives PWM back, and applies it to the fan motor. This is a complete closed-loop iteration.',
    concept: 'Fan service control loop and sensor/actuator interface',
    source: 'rpi3/fan_service.cpp, run(), lines 86-103'
  },
  {
    id: 't3_q7',
    type: 'mcq',
    difficulty: 'medium',
    question: 'How does FanService read the current flap angle from the fan hardware?',
    options: [
      'fan.get_fan_RPM().second',
      'fan.get_fan_raw_angle().second',
      'fan.periodic_pull(0.1)',
      'fan.continuous_read()'
    ],
    correctIndex: 1,
    answer: 'fan.get_fan_raw_angle().second',
    explanation: 'From fan_service.cpp line 76: return this->fan.get_fan_raw_angle().second. get_fan_raw_angle() returns a pair<time_point, float>. .second gets the float value (the angle). The time_point is for timestamping.',
    concept: 'Fan hardware interface — angle reading',
    source: 'rpi3/fan_service.cpp, readFlapAngle(), line 76'
  },
  {
    id: 't3_q8',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete sendAngle() in FanService — sends angle error to control_service via message queue:',
    code: `void FanService::sendAngle(double angle) {
    SocketQueueSendContext send_context;
    send_context.queue = "sender_sample";
    send_context.sender_port = "____";
    
    nlohmann::json angle_msg;
    angle_msg["type"] = "Request";
    angle_msg["____"] = angle;
    
    socket_queue.send(angle_msg, send_context);
}`,
    answer: `send_context.sender_port = "angle_sample";
    angle_msg["angle"] = angle;`,
    explanation: 'sender_port "angle_sample" matches the task_id/port that ControlService::receiveError() expects. The JSON key "angle" must match what receiveError reads: angle_msg["data"]["angle"].',
    concept: 'Message queue protocol: sender_port must match receiver port',
    source: 'rpi3/fan_service.cpp, sendAngle(), lines 56-69'
  },
  {
    id: 't3_q9',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete receivePWM() in FanService — receives PWM command from control_service:',
    code: `double FanService::receivePWM() {
    SocketQueueReceiveContext receive_context;
    receive_context.task_id = "____";
    receive_context.port = "____";
    receive_context.queue = "receiver_sample";
    receive_context.timeout_s = 0.5;
    
    nlohmann::json pwm_msg = socket_queue.receive(receive_context);
    
    if (pwm_msg.is_null()) { return 0.0; }
    if (pwm_msg["type"] == "Empty" || pwm_msg["type"] == "Ack") { return 0.0; }
    if (!pwm_msg.contains("data")) { return 0.0; }
    
    double pwm_value = pwm_msg["data"]["____"];
    return pwm_value;
}`,
    answer: `receive_context.task_id = "control_service";
    receive_context.port = "pwm_cmd";
    ...
    double pwm_value = pwm_msg["data"]["pwm_value"];`,
    explanation: 'task_id = "control_service" identifies the sender. port = "pwm_cmd" matches the sender_port set in ControlService::sendPWM(). The JSON data key "pwm_value" must match the key used when sending.',
    concept: 'Message queue receive context and JSON data extraction',
    source: 'rpi3/fan_service.cpp, receivePWM(), lines 24-53'
  },
  {
    id: 't3_q10',
    type: 'mcq',
    difficulty: 'medium',
    question: 'How does FanService apply the PWM command to the fan hardware?',
    options: [
      'fan.set_fan_PWM((int)pwm_value)',
      'fan.set_clock_drift(pwm_value)',
      'fan.periodic_pull(pwm_value)',
      'fan.set_state((uint8_t)pwm_value)'
    ],
    correctIndex: 0,
    answer: 'fan.set_fan_PWM((int)pwm_value)',
    explanation: 'From fan_service.cpp line 83: this->fan.set_fan_PWM((int)pwm_value). The double PWM value from the PID is cast to int because set_fan_PWM takes int. PWM range is 0-1000 (from fan.h: "0 will turn off the fan, 1000 is full speed").',
    concept: 'Fan PWM actuation and type conversion',
    source: 'rpi3/fan_service.cpp, writeFanPWM(), line 83'
  },
  {
    id: 't3_q11',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What are the two communication classes in communication.h, and what is the key difference?',
    options: [
      'com_socket_zmq (direct ZMQ socket) and com_socket_queue (middleware message queue with JSON validation)',
      'com_socket_zmq (send only) and com_socket_queue (receive only)',
      'com_socket_zmq (TCP) and com_socket_queue (UDP)',
      'com_socket_zmq for fan and com_socket_queue for control'
    ],
    correctIndex: 0,
    answer: 'com_socket_zmq (direct ZMQ socket) and com_socket_queue (middleware message queue with JSON validation)',
    explanation: 'com_socket_zmq: wraps a single zmq::socket_t, direct send/receive. com_socket_queue: uses a message queue middleware (via two separate ZMQ sockets: m_socket_dequeue and m_socket_enqueue), validates messages against JSON schema, and operates via queue abstraction. The control/fan services use com_socket_queue.',
    concept: 'ZMQ communication abstractions',
    source: 'communication.h, lines 30-88'
  },
  {
    id: 't3_q12',
    type: 'mcq',
    difficulty: 'easy',
    question: 'The system has rpi2 (control_service), rpi3 (fan_service), rpi4 (control_service_1), rpi5 (fan_service_1). What does this suggest about the experimental setup?',
    options: [
      'One control loop with 4 redundant backup nodes',
      'Two independent control loops, each on a separate pair of RPis',
      'One RPi does scheduling, others do computation',
      'The system was split across 4 nodes for load balancing'
    ],
    correctIndex: 1,
    answer: 'Two independent control loops, each on a separate pair of RPis',
    explanation: 'control_service (rpi2) ↔ fan_service (rpi3) = Loop 0. control_service_1 (rpi4) ↔ fan_service_1 (rpi5) = Loop 1. Both loops run the same PID algorithm independently. The messages.json confirms two separate message flows (CONTROL_0_PWM_CMD and CONTROL_1_PWM_CMD).',
    concept: 'Distributed system architecture with two control loops',
    source: 'configs/messages.json; src/rpi2-5 structure'
  },
  {
    id: 't3_q13',
    type: 'mcq',
    difficulty: 'hard',
    question: 'What happens in receiveError() if the message queue times out (no message received)?',
    options: [
      'It throws an exception',
      'It returns 0.0 (treat as no error)',
      'It returns the last known error value',
      'It blocks indefinitely until a message arrives'
    ],
    correctIndex: 1,
    answer: 'It returns 0.0 (treat as no error)',
    explanation: 'From the code: if (angle_msg.is_null()) { return 0.0; }. A timeout returns a null JSON object. Also: if (angle_msg["type"] == "Empty" || ...) { return 0.0; }. In all timeout/error cases, 0.0 error is returned — meaning "assume system is at target". This prevents uncontrolled actuation if comms fail.',
    concept: 'Timeout handling in distributed control',
    source: 'rpi2/control_service.cpp, receiveError(), lines 59-66'
  },
  {
    id: 't3_q14',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What are the UMAX and UMIN values for ControlService, and what do they limit?',
    options: [
      'UMAX=400, UMIN=−400; they limit the force on the pendulum (Task 1)',
      'UMAX=1000, UMIN=0; they limit the fan PWM output value',
      'UMAX=100, UMIN=−100; they limit the angle error input',
      'UMAX=∞, UMIN=−∞; no limits are applied'
    ],
    correctIndex: 1,
    answer: 'UMAX=1000, UMIN=0; they limit the fan PWM output value',
    explanation: 'From control_service.h: double UMAX = 1000; double UMIN = 0. The fan PWM range is 0-1000 (from fan.h documentation). UMIN=0 means the fan never runs backward. UMAX=1000 is full speed. Compare to Task 1: clamp_max=400, clamp_min=-400.',
    concept: 'Output saturation for fan control (unidirectional actuator)',
    source: 'rpi2/control_service.h, lines 54-55'
  },
  {
    id: 't3_q15',
    type: 'code-fill',
    difficulty: 'easy',
    question: 'Write the reset() function for ControlService:',
    code: `void ControlService::reset() {
    ____________________
    ke0 = 0.0;
    ke1 = 0.0;
    ke2 = 0.0;
    ku1 = 0.0;
    ku2 = 0.0;
}`,
    answer: `e2 = e1 = e0 = u2 = u1 = u0 = 0;`,
    explanation: 'All error and output state variables are zeroed in one compound assignment. Then the coefficient variables are also zeroed. This ensures the PID starts fresh with no accumulated history.',
    concept: 'Controller state reset in distributed system',
    source: 'rpi2/control_service.cpp, reset(), lines 116-125'
  },
  {
    id: 't3_q16',
    type: 'mcq',
    difficulty: 'easy',
    question: 'What are the PID parameters (N, Ts, a0, a1, a2) in Task 3 ControlService, and how do they compare to Task 1?',
    options: [
      'Different: N=10, Ts=0.01 — much slower sampling',
      'Same: N=100, Ts=0.001, a0=1.1, a1=−(2−N×Ts), a2=1',
      'Same N and Ts, but a1 formula differs slightly',
      'N and Ts are configurable at runtime via update_params'
    ],
    correctIndex: 2,
    answer: 'Same N and Ts, but a1 formula differs slightly',
    explanation: 'From control_service.h: N=100, Ts=0.001, a0=1+N×Ts=1.1. BUT: a1=−2+N×Ts=−1.9 (Task 3) vs a1=−(1+a0)=−2.1 (Task 1). This is a slight formula variation. The b coefficients and the output equation are otherwise the same conceptually.',
    concept: 'PID parameter comparison between Task 1 and Task 3',
    source: 'rpi2/control_service.h, lines 58-62'
  },
  {
    id: 't3_q17',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In FanService::init(), what is done during initialization?',
    options: [
      'Sets fan to PWM=0, checks connection, logs initialization',
      'Reads the current angle and stores as baseline',
      'Sends a heartbeat to the server',
      'Calibrates the angle sensor'
    ],
    correctIndex: 0,
    answer: 'Sets fan to PWM=0, checks connection, logs initialization',
    explanation: 'From fan_service.cpp: fan.set_fan_PWM(0) ensures fan starts stopped. fan.is_connected() checks serial port. If not connected, logs a warning but continues. fan.get_port_name() gets the port path. Initialization is non-blocking — it tolerates a temporarily unavailable fan.',
    concept: 'Hardware initialization with graceful error handling',
    source: 'rpi3/fan_service.cpp, init(), lines 3-15'
  },
  {
    id: 't3_q18',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What does SocketQueueReceiveContext.timeout_s = 0.5 mean?',
    options: [
      'The receive will wait at most 0.5 seconds for a message',
      'The message must be sent within 0.5 seconds of the epoch',
      'Messages older than 0.5 seconds are discarded',
      'The socket reconnects every 0.5 seconds'
    ],
    correctIndex: 0,
    answer: 'The receive will wait at most 0.5 seconds for a message',
    explanation: 'timeout_s = 0.5 means the receive() call will block for at most 0.5 seconds. If no message arrives in 0.5s, it returns (typically a null/empty JSON). This prevents deadlock in the control loop if the network partner is slow or down.',
    concept: 'Timeout in distributed receive operations',
    source: 'rpi2/control_service.cpp line 55; rpi3/fan_service.cpp line 33'
  },
  {
    id: 't3_q19',
    type: 'mcq',
    difficulty: 'hard',
    question: 'Looking at messages.json, what message goes from fan_service to control_service?',
    options: [
      'CONTROL_0_PWM_CMD: control_service → fan_service',
      'FAN_0_ANGLE_SAMPLE: fan_service → control_service (port: angle_sample)',
      'PARAMS_CONTROL_0: server → control_service',
      'HEARTBEAT_2: control_service → server'
    ],
    correctIndex: 1,
    answer: 'FAN_0_ANGLE_SAMPLE: fan_service → control_service (port: angle_sample)',
    explanation: 'From messages.json: msg_id "FAN_0_ANGLE_SAMPLE", sender "fan_service", sender_port "angle_sample", receiver "control_service", receiver_port "angle_sample". This confirms the angle flows fan→control. The reverse is CONTROL_0_PWM_CMD: control_service → fan_service.',
    concept: 'Message flow in distributed control system',
    source: 'configs/messages.json, lines 143-148'
  },
  {
    id: 't3_q20',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is the Fan class\'s serial communication role, and how does it differ from the com_socket_queue?',
    options: [
      'Fan uses ZMQ for network; com_socket_queue uses serial port',
      'Fan uses serial (UART/USB) to communicate with the microcontroller; com_socket_queue uses ZMQ for inter-RPi communication',
      'Fan uses Bluetooth; com_socket_queue uses Ethernet',
      'They are identical — both wrap the same communication protocol'
    ],
    correctIndex: 1,
    answer: 'Fan uses serial (UART/USB) to communicate with the microcontroller; com_socket_queue uses ZMQ for inter-RPi communication',
    explanation: 'Fan class uses PicoSerial (serial port, typically /dev/ttyACM0) to talk to the fan\'s microcontroller (Raspberry Pi Pico). com_socket_queue uses ZMQ (network/IPC) to communicate between Raspberry Pis. Two different communication layers in the same system.',
    concept: 'Two-layer communication: local serial + distributed network',
    source: 'fan.h lines 39,228; communication.h'
  },
  {
    id: 't3_q21',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete FanService::reset(). It must reset state and stop the fan:',
    code: `void FanService::reset() {
    this->target_angle = ____;
    this->fan.____(__);
}`,
    answer: `this->target_angle = 0;
    this->fan.set_fan_PWM(0);`,
    explanation: 'reset() sets target_angle back to 0 (no target) and calls set_fan_PWM(0) to stop the fan motor completely. This ensures the physical hardware is in a safe state when the control loop is stopped.',
    concept: 'Safe state reset for hardware actuator',
    source: 'rpi3/fan_service.cpp, reset(), lines 105-110'
  },
  {
    id: 't3_q22',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is the component_name used for in ControlService (com_socket_queue{component_name})?',
    options: [
      'It is the IP address of the RPi',
      'It identifies the service to the middleware message queue (used for routing messages)',
      'It is used only for logging, not for communication',
      'It sets the ZMQ socket type (PUSH/PULL etc.)'
    ],
    correctIndex: 1,
    answer: 'It identifies the service to the middleware message queue (used for routing messages)',
    explanation: 'component_name = "control_service". This is passed to com_socket_queue constructor. The middleware uses it to identify which queue to connect to. FanService sets task_id="fan_service" when receiving — this must match the sender\'s component_name.',
    concept: 'Service identity in message-queue middleware',
    source: 'rpi2/control_service.h lines 41-43; communication.h com_socket_queue'
  },
  {
    id: 't3_q23',
    type: 'mcq',
    difficulty: 'easy',
    question: 'In fan.h, what does get_fan_raw_angle() return?',
    options: [
      'A float: the raw angle value',
      'A pair<time_point, float>: timestamp and raw angle value',
      'A vector of all recent angle readings',
      'An integer PWM value corresponding to the current angle'
    ],
    correctIndex: 1,
    answer: 'A pair<time_point, float>: timestamp and raw angle value',
    explanation: 'From fan.h line 155: std::pair<std::chrono::system_clock::time_point, float> get_fan_raw_angle(). The .second member gives the float angle value. .first gives the time_point. This pattern is consistent with get_fan_RPM() and get_fan_vTime().',
    concept: 'Fan sensor reading return type',
    source: 'fan.h, line 155'
  },
  {
    id: 't3_q24',
    type: 'mcq',
    difficulty: 'medium',
    question: 'Control loop data flow in Task 3 (one loop): what is the correct sequence?',
    options: [
      'FanService reads angle → sends angle → ControlService receives → computes PID → sends PWM → FanService receives → applies to fan',
      'ControlService reads angle directly from fan → computes PID → sends PWM to FanService',
      'FanService and ControlService both run PID independently',
      'ControlService sends target → FanService runs PID locally'
    ],
    correctIndex: 0,
    answer: 'FanService reads angle → sends angle → ControlService receives → computes PID → sends PWM → FanService receives → applies to fan',
    explanation: 'Complete flow: 1) fan.get_fan_raw_angle() → 2) error = target - angle → 3) sendAngle(error) via queue → 4) ControlService::receiveError() → 5) PIDController::output(error) → 6) sendPWM(output) via queue → 7) FanService::receivePWM() → 8) fan.set_fan_PWM(int(pwm))',
    concept: 'Distributed control loop data flow',
    source: 'rpi2/control_service.cpp + rpi3/fan_service.cpp'
  },
  {
    id: 't3_q25',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In ControlService::receiveError(), what does this check do: <code>if (!angle_msg.contains("data"))</code>?',
    options: [
      'Checks if the message has a "data" field (as expected from a properly formatted queue message)',
      'Checks if the angle value is within valid range',
      'Checks if the ZMQ socket has data available',
      'Ensures the message is not corrupted'
    ],
    correctIndex: 0,
    answer: 'Checks if the message has a "data" field (as expected from a properly formatted queue message)',
    explanation: 'The middleware message queue wraps the payload in a "data" field. Checking contains("data") guards against malformed messages or unexpected message types. If "data" is missing, returning 0.0 is safer than crashing with a JSON key error.',
    concept: 'Defensive JSON parsing in distributed systems',
    source: 'rpi2/control_service.cpp, receiveError(), lines 68-71'
  },
  {
    id: 't3_q26',
    type: 'mcq',
    difficulty: 'medium',
    question: 'The Fan class has two reading modes: periodic_pull() and continuous_read(). Which did the FanService use, and how?',
    options: [
      'continuous_read() in a background thread',
      'periodic_pull() — called on a timer',
      'Neither — it calls get_fan_raw_angle() directly (blocking read per loop iteration)',
      'Both simultaneously'
    ],
    correctIndex: 2,
    answer: 'Neither — it calls get_fan_raw_angle() directly (blocking read per loop iteration)',
    explanation: 'FanService::readFlapAngle() simply calls this->fan.get_fan_raw_angle().second. This is a direct blocking call that sends a command to the fan and waits for a response (up to the configured timeout). No background thread or periodic timer was used in the submitted implementation.',
    concept: 'Synchronous vs asynchronous hardware reading patterns',
    source: 'rpi3/fan_service.cpp, readFlapAngle(), line 76'
  },
  {
    id: 't3_q27',
    type: 'mcq',
    difficulty: 'hard',
    question: 'What is the InterfaceType enum in fan.h, and what determines which mode is used?',
    options: [
      'NONE, PUSH, PULL — determines whether the fan pushes data to RPi or RPi pulls from fan',
      'NONE, PUSH, PULL — these are ZMQ socket types',
      'NONE (default), PUSH (serial transmit only), PULL (serial receive only)',
      'Hardware configuration values set at compile time'
    ],
    correctIndex: 0,
    answer: 'NONE, PUSH, PULL — determines whether the fan pushes data to RPi or RPi pulls from fan',
    explanation: 'InterfaceType::PUSH means the fan continuously streams data (continuous_read mode). PULL means the RPi requests data each time (periodic_pull or direct get_ calls). NONE = not initialized. The submitted code uses the PULL/direct access pattern.',
    concept: 'Push vs pull data acquisition interface modes',
    source: 'fan.h, lines 19-24 and line 245'
  },
  {
    id: 't3_q28',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete FanService::update_params() — updates the target angle:',
    code: `void FanService::update_params(double target) {
    ____________________
}`,
    answer: `this->target_angle = target;`,
    explanation: 'Simple setter for target_angle. This is called by the server when the operator changes the setpoint. The run() loop uses target_angle in: error = target_angle - current_angle.',
    concept: 'Runtime setpoint update in embedded control',
    source: 'rpi3/fan_service.cpp, update_params(), lines 17-22'
  },
  {
    id: 't3_q29',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What does report_output_to_server() send, and why does FanService call it with "error" while ControlService calls it with "fan_speed"?',
    options: [
      'Both send the same thing — naming is just different',
      'FanService sends the angle error (for plotting the control input). ControlService sends the PWM output (for plotting the actuator signal). Both go to the server for real-time graphing.',
      'report_output_to_server() is only a logging call with no functional effect',
      'ControlService reports to FanService; FanService reports to server'
    ],
    correctIndex: 1,
    answer: 'FanService sends the angle error (for plotting the control input). ControlService sends the PWM output (for plotting the actuator signal). Both go to the server for real-time graphing.',
    explanation: 'Both services send data to the server via sender_port = "output". FanService calls report_output_to_server(error) — this is the plant output (angle error). ControlService calls report_output_to_server(output) — this is the controller output (PWM). The server aggregates both for real-time display.',
    concept: 'Telemetry reporting in distributed control',
    source: 'rpi3/fan_service.cpp line 93; rpi2/control_service.cpp line 43'
  },
  {
    id: 't3_q30',
    type: 'mcq',
    difficulty: 'easy',
    question: 'What is the Fan PWM range, and what do the extreme values mean?',
    options: [
      '0-255 (8-bit); 0=off, 255=max',
      '0-1000; 0=off, 1000=full speed',
      '−1000 to +1000; negative=reverse, positive=forward',
      '0-100 (percentage); 0=off, 100=full'
    ],
    correctIndex: 1,
    answer: '0-1000; 0=off, 1000=full speed',
    explanation: 'From fan.h: "The PWM value should be between 0 and 1000. A value of 0 will turn off the fan, while a value of 1000 will set the fan to full speed." This explains why UMIN=0 (can\'t run backward) and UMAX=1000 in ControlService.',
    concept: 'Fan PWM range and physical limits',
    source: 'fan.h, lines 118-119'
  },
  {
    id: 't3_q31',
    type: 'mcq',
    difficulty: 'medium',
    question: 'Across Tasks 1, 2, and 3, which common concept appears in all three labs?',
    options: [
      'Circular ring buffers',
      'Discrete PID controller with difference equation',
      'ZMQ message passing',
      'NetworkX directed graphs'
    ],
    correctIndex: 1,
    answer: 'Discrete PID controller with difference equation',
    explanation: 'Task 1: PIDController::output() implements discrete PID. Task 3: ControlService::output() implements the same discrete PID. Both use b0/a0, b1/a0, b2/a0 coefficients, 2 past errors, 2 past outputs, and clamping. Task 2 is scheduling (no PID). So PID appears in T1 and T3.',
    concept: 'Cross-lab concepts: discrete PID appears in Task 1 and Task 3',
    source: 'controller.cpp (T1); rpi2/control_service.cpp (T3)'
  },
  {
    id: 't3_q32',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Write the complete control_service.cpp run() and receiveError() skeleton — what would an exam question look like?',
    code: `void ControlService::run() {
    // Receive angle error
    double error = ____();
    report_input_to_server(error);
    
    // PID
    double output = this->____(__);
    
    // Send PWM
    ____(__);
    report_output_to_server(output);
}

double ControlService::receiveError() {
    SocketQueueReceiveContext ctx;
    ctx.task_id = "____";
    ctx.port = "____";
    ctx.queue = "receiver_sample";
    ctx.timeout_s = ___;
    
    nlohmann::json msg = socket_queue.receive(ctx);
    if (msg.____()) return 0.0;
    if (!msg.contains("____")) return 0.0;
    return msg["data"]["____"];
}`,
    answer: `void ControlService::run() {
    double error = receiveError();
    report_input_to_server(error);
    double output = this->output(error);
    sendPWM(output);
    report_output_to_server(output);
}

double ControlService::receiveError() {
    SocketQueueReceiveContext ctx;
    ctx.task_id = "fan_service";
    ctx.port = "angle_sample";
    ctx.queue = "receiver_sample";
    ctx.timeout_s = 0.5;
    nlohmann::json msg = socket_queue.receive(ctx);
    if (msg.is_null()) return 0.0;
    if (!msg.contains("data")) return 0.0;
    return msg["data"]["angle"];
}`,
    explanation: 'Full reconstruction of the control loop. Key exam points: task_id matches sender component_name, port matches sender_port, timeout_s prevents deadlock, null/data checks for safety, the output() call uses error (not -error in Task 3).',
    concept: 'Full control service reconstruction from memory',
    source: 'rpi2/control_service.cpp — complete file'
  }
];
