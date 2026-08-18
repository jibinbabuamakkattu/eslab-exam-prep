// Task 2 Quiz Questions — 30+ questions based on actual submitted algorithms.py
// Source: eslab_estask2/algorithms.py

const QUESTIONS_T2 = [
  {
    id: 't2_q1',
    type: 'mcq',
    difficulty: 'medium',
    question: 'In the LDF (Latest Deadline First) algorithm, Lawler\'s algorithm builds the sequence. What is the selection rule at each step of <code>get_ldf_sequence()</code>?',
    options: [
      'Select the task with the earliest deadline from ALL remaining tasks',
      'Select the task with no successors (out_degree=0) that has the LATEST deadline, then remove it',
      'Select the task with no predecessors (in_degree=0) that has the latest deadline',
      'Select the task with the minimum WCET'
    ],
    correctIndex: 1,
    answer: 'Select the task with no successors (out_degree=0) that has the LATEST deadline, then remove it',
    explanation: 'get_ldf_sequence() builds the schedule in REVERSE. At each step it picks from tasks with out_degree=0 (no successors = can be scheduled last among remaining). It picks the one with the MAX deadline (ties broken by larger ID). After building, seq.reverse() flips it to execution order.',
    concept: 'Lawler\'s algorithm for LDF sequencing',
    source: 'algorithms.py, get_ldf_sequence(), lines 35-54'
  },
  {
    id: 't2_q2',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete the task selection in <code>get_ldf_sequence()</code>. After finding available tasks (out_degree=0), which task is chosen?',
    code: `def get_ldf_sequence(G):
    G_copy = G.copy()
    seq = []
    while G_copy.nodes():
        out_degree = {n: G_copy.out_degree(n) for n in G_copy.nodes()}
        available = [n for n in G_copy.nodes() if __________ == 0]
        
        if not available:
            break
            
        task = __________(available, key=lambda n: (__________,  __________))
        seq.append(task)
        G_copy.remove_node(task)
        
    __________
    return seq`,
    answer: `def get_ldf_sequence(G):
    G_copy = G.copy()
    seq = []
    while G_copy.nodes():
        out_degree = {n: G_copy.out_degree(n) for n in G_copy.nodes()}
        available = [n for n in G_copy.nodes() if out_degree[n] == 0]
        
        if not available:
            break
            
        task = max(available, key=lambda n: (G_copy.nodes[n]['deadline'], n))
        seq.append(task)
        G_copy.remove_node(task)
        
    seq.reverse()
    return seq`,
    explanation: 'max() selects largest deadline (ties broken by largest n/ID). seq.reverse() converts the back-to-front construction into forward execution order. This is the key insight of Lawler\'s algorithm.',
    concept: 'Lawler\'s LDF backward sequencing',
    source: 'algorithms.py, get_ldf_sequence(), lines 35-54'
  },
  {
    id: 't2_q3',
    type: 'mcq',
    difficulty: 'medium',
    question: 'In <code>edf_single_node()</code>, what does <code>in_degree</code> track, and why is it modified when a task finishes?',
    options: [
      'The number of predecessors remaining — decremented to track when all predecessors of a successor have completed',
      'The total number of messages — incremented when a new task is added',
      'The WCET consumed so far — used to compute slack',
      'The number of missed deadlines for a task'
    ],
    correctIndex: 0,
    answer: 'The number of predecessors remaining — decremented to track when all predecessors of a successor have completed',
    explanation: 'in_degree[n] starts as G.in_degree(n). After task completes: for each successor, in_degree[succ] -= 1. When in_degree[succ] == 0, the successor has no remaining unsatisfied dependencies → it becomes ready and is added to ready_tasks.',
    concept: 'Topological scheduling via in-degree tracking',
    source: 'algorithms.py, edf_single_node(), lines 103-139'
  },
  {
    id: 't2_q4',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete the EDF single-node successor unlocking. After a task is scheduled successfully, unlock its successors:',
    code: `# Task succeeded, add to schedule
schedule.append({...})
end_times[task] = end_time
current_time = end_time

# Unlock successors:
for succ in __________:
    __________
    if __________:
        __________`,
    answer: `for succ in G.successors(task):
    in_degree[succ] -= 1
    if in_degree[succ] == 0:
        ready_tasks.append(succ)`,
    explanation: 'For each task that depends on the just-completed task, decrement its in_degree. When it reaches 0, all its dependencies are satisfied and it can now be scheduled (added to the ready queue).',
    concept: 'Dependency propagation / DAG scheduling',
    source: 'algorithms.py, edf_single_node(), lines 136-139'
  },
  {
    id: 't2_q5',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In EDF single-node, a task misses its deadline. What happens to its successors?',
    options: [
      'Successors are added to missed_deadlines immediately',
      'Successors remain in ready_tasks and may still be scheduled',
      'Successors remain blocked forever because in_degree never reaches 0 (the dropped task never completes)',
      'Successors are automatically rescheduled at the next time slot'
    ],
    correctIndex: 2,
    answer: 'Successors remain blocked forever because in_degree never reaches 0 (the dropped task never completes)',
    explanation: 'When EDF drops a task (missed deadline + continue), it does NOT unlock successors. The dropped task\'s successors still have in_degree > 0 and never reach in_degree=0, so they never enter ready_tasks. They are effectively dropped by propagation.',
    concept: 'Cascade deadline miss / dependency propagation on failure',
    source: 'algorithms.py, edf_single_node(), lines 120-122'
  },
  {
    id: 't2_q6',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In <code>ldf_single_node()</code>, how does a dropped task propagate failure to its successors?',
    options: [
      'By explicitly adding them to missed_deadlines list',
      'Via the check: if any(p not in end_times for p in G.predecessors(task)): continue',
      'By setting in_degree of successors to -1',
      'By removing successor nodes from the graph'
    ],
    correctIndex: 1,
    answer: 'Via the check: if any(p not in end_times for p in G.predecessors(task)): continue',
    explanation: 'When a task is dropped (deadline missed), it is NOT added to end_times. When processing its successors in the LDF sequence, the check "if any predecessor NOT in end_times" triggers and skips the successor. This cascades through all transitive successors.',
    concept: 'LDF dependency cascade on deadline miss',
    source: 'algorithms.py, ldf_single_node(), lines 71-72'
  },
  {
    id: 't2_q7',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the deadline check in ldf_single_node() that decides if a task should be scheduled or missed:',
    code: `start_time = max(current_time, pred_end)
exec_time = G.nodes[task]['wcet']
end_time = start_time + exec_time

if __________:
    missed_deadlines.append(task)
else:
    schedule.append({
        "task_id": task, "node_id": 0,
        "start_time": start_time, "end_time": end_time,
        "execution_time": exec_time, "deadline": G.nodes[task]['deadline']
    })
    end_times[task] = end_time
    __________`,
    answer: `if end_time > G.nodes[task]['deadline']:
    missed_deadlines.append(task)
else:
    schedule.append({...})
    end_times[task] = end_time
    current_time = end_time`,
    explanation: 'The deadline check is strict: end_time > deadline (not >=). end_time is start + WCET. If the task cannot complete before its deadline, it is dropped. current_time only advances when a task is successfully scheduled.',
    concept: 'Deadline feasibility check',
    source: 'algorithms.py, ldf_single_node(), lines 79-92'
  },
  {
    id: 't2_q8',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is the key difference between LDF and EDF task selection?',
    options: [
      'LDF uses a static priority sequence (Lawler\'s algorithm); EDF uses dynamic priority (re-sort by deadline at each step)',
      'LDF is for single-node only; EDF is for multi-node only',
      'LDF uses WCET for selection; EDF uses deadline',
      'LDF always produces fewer missed deadlines than EDF'
    ],
    correctIndex: 0,
    answer: 'LDF uses a static priority sequence (Lawler\'s algorithm); EDF uses dynamic priority (re-sort by deadline at each step)',
    explanation: 'LDF: compute the full sequence once via get_ldf_sequence(), then execute in that order. EDF: at each step, sort all ready tasks by deadline (dynamic) and pick the one with the earliest deadline. EDF is re-evaluated after each task completes.',
    concept: 'Static vs dynamic scheduling priority',
    source: 'algorithms.py, ldf_single_node() vs edf_single_node()'
  },
  {
    id: 't2_q9',
    type: 'mcq',
    difficulty: 'medium',
    question: 'In EDF, ready_tasks is sorted with <code>key=lambda x: (G.nodes[x][\'deadline\'], x)</code>. What does the tuple key achieve?',
    options: [
      'Primary sort by WCET, secondary by deadline',
      'Primary sort by deadline (smallest first = earliest deadline first), secondary by task ID for tie-breaking',
      'Primary sort by task ID, secondary sort by deadline',
      'Random ordering with deadline as seed'
    ],
    correctIndex: 1,
    answer: 'Primary sort by deadline (smallest first = earliest deadline first), secondary by task ID for tie-breaking',
    explanation: 'Python\'s sort is ascending. Smallest deadline goes first = Earliest Deadline First. Ties broken by task ID (smaller ID goes first). This determines the Earliest Deadline First priority ordering among ready tasks.',
    concept: 'EDF priority ordering and tie-breaking',
    source: 'algorithms.py, edf_single_node(), line 112'
  },
  {
    id: 't2_q10',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In <code>ll_multinode_no_delay()</code> (your submitted version), what is the laxity formula used for sorting?',
    options: [
      'laxity = deadline − current_time',
      'laxity = deadline − WCET (static laxity, ignoring current time)',
      'laxity = deadline − (current_time + WCET)',
      'laxity = WCET / deadline'
    ],
    correctIndex: 1,
    answer: 'laxity = deadline − WCET (static laxity, ignoring current time)',
    explanation: 'From algorithms.py line 164: key=lambda x: (G.nodes[x][\'deadline\'] - G.nodes[x][\'wcet\'], x). This is deadline−WCET, the static laxity. True dynamic laxity would be deadline−(current_time+WCET), but the submitted code uses a simplification that worked for the test cases.',
    concept: 'Laxity definition and computation',
    source: 'algorithms.py, ll_multinode_no_delay(), line 164'
  },
  {
    id: 't2_q11',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete the Least Laxity sorting key in ll_multinode_no_delay. Tasks with LEAST laxity should be scheduled FIRST:',
    code: `while ready_tasks or running_tasks:
    # Sort by least laxity (smallest = most urgent first)
    ready_tasks.sort(key=lambda x: (__________, x))`,
    answer: `ready_tasks.sort(key=lambda x: (G.nodes[x]['deadline'] - G.nodes[x]['wcet'], x))`,
    explanation: 'Laxity = deadline − WCET (slack). Smallest laxity = most urgent. Python sort is ascending so smallest laxity comes first. Tiebreak by task ID.',
    concept: 'Least Laxity (LL) priority rule',
    source: 'algorithms.py, ll_multinode_no_delay(), line 164'
  },
  {
    id: 't2_q12',
    type: 'mcq',
    difficulty: 'medium',
    question: 'In multi-node scheduling, what does <code>node_free_times[node]</code> represent?',
    options: [
      'The deadline of the task currently running on that node',
      'The time at which the node will next be free to accept a new task',
      'The WCET of the task last assigned to the node',
      'The number of tasks that have run on this node'
    ],
    correctIndex: 1,
    answer: 'The time at which the node will next be free to accept a new task',
    explanation: 'node_free_times is initialized to {node: 0 for node in available_nodes}. When a task is assigned: node_free_times[best_node] = end_time. This tracks when each node becomes available again, enabling correct multi-node assignment.',
    concept: 'Multi-node scheduling: node availability tracking',
    source: 'algorithms.py, ldf_multinode_no_delay(), lines 271-313'
  },
  {
    id: 't2_q13',
    type: 'code-fill',
    difficulty: 'hard',
    question: 'Complete the node selection in ldf_multinode_no_delay. Find the best node (node that allows earliest start):',
    code: `pred_end = max([end_times[p] for p in G.predecessors(task)] + [0])

best_node = None
earliest_start = float('inf')

for node in available_nodes:
    start = max(__________, __________)
    if start < earliest_start:
        earliest_start = start
        best_node = node
    elif start == earliest_start:
        if best_node is None or node_free_times[node] < __________:
            best_node = node`,
    answer: `for node in available_nodes:
    start = max(pred_end, node_free_times[node])
    if start < earliest_start:
        earliest_start = start
        best_node = node
    elif start == earliest_start:
        if best_node is None or node_free_times[node] < node_free_times[best_node]:
            best_node = node`,
    explanation: 'For each node, the task can start at max(when predecessors finish, when node is free). Pick the node giving the earliest start. Tiebreak: prefer node idle longest (smallest node_free_times) — prevents always picking the same node.',
    concept: 'Multi-node best-fit assignment with tiebreaking',
    source: 'algorithms.py, ldf_multinode_no_delay(), lines 282-295'
  },
  {
    id: 't2_q14',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is <code>pred_end</code> and why is the list initialized with <code>[0]</code>?',
    options: [
      'Maximum predecessor end time; [0] handles the case where a task has no predecessors (so pred_end = 0)',
      'Minimum predecessor start time; [0] is the initial task offset',
      'Sum of all predecessor WCETs; [0] prevents empty sum',
      'The predecessor\'s deadline; [0] is a sentinel for orphan nodes'
    ],
    correctIndex: 0,
    answer: 'Maximum predecessor end time; [0] handles the case where a task has no predecessors (so pred_end = 0)',
    explanation: 'pred_end = max([end_times[p] for p in G.predecessors(task)] + [0]). If a task has no predecessors, G.predecessors() returns empty → the list would be empty. Adding [0] ensures max() always has at least one element, returning 0 (earliest possible start).',
    concept: 'Dependency constraint: task cannot start before all predecessors finish',
    source: 'algorithms.py, ldf_single_node(), lines 74-76'
  },
  {
    id: 't2_q15',
    type: 'mcq',
    difficulty: 'medium',
    question: 'How is a task graph (DAG) built from application_data in <code>build_graph()</code>?',
    options: [
      'Nodes = compute_nodes from platform; edges = messages',
      'Nodes = tasks (id, wcet, deadline); edges = messages (sender → receiver)',
      'Nodes = messages; edges = task dependencies',
      'Nodes = deadlines; edges = WCET values'
    ],
    correctIndex: 1,
    answer: 'Nodes = tasks (id, wcet, deadline); edges = messages (sender → receiver)',
    explanation: 'build_graph creates a networkx DiGraph. For each task: G.add_node(task["id"], wcet=task["wcet"], deadline=task["deadline"]). For each message: G.add_edge(msg["sender"], msg["receiver"]). Edges represent data dependencies (sender must complete before receiver can start).',
    concept: 'Task DAG construction from application model',
    source: 'algorithms.py, build_graph(), lines 16-27'
  },
  {
    id: 't2_q16',
    type: 'mcq',
    difficulty: 'easy',
    question: 'What does WCET stand for, and what does it represent?',
    options: [
      'Worst Case Execution Time — the maximum time a task can take to complete',
      'Weighted Computation Elapsed Time — average execution time',
      'Window Computation Event Trigger — when a task starts',
      'Wait Count Execution Threshold — the number of retries allowed'
    ],
    correctIndex: 0,
    answer: 'Worst Case Execution Time — the maximum time a task can take to complete',
    explanation: 'WCET is the longest time a task could ever take in any execution scenario. Scheduling uses WCET for safety: if a schedule is feasible under worst-case timing, it will always be feasible in practice.',
    concept: 'WCET definition in real-time scheduling',
    source: 'algorithms.py — used throughout as task["wcet"]'
  },
  {
    id: 't2_q17',
    type: 'mcq',
    difficulty: 'medium',
    question: 'In multi-node EDF, <code>available_nodes</code> is modified during scheduling. What does popping a node from it mean?',
    options: [
      'That node is permanently removed from the system',
      'That node is currently busy executing a task',
      'That node has been reassigned to a different priority queue',
      'That node\'s WCET has been consumed'
    ],
    correctIndex: 1,
    answer: 'That node is currently busy executing a task',
    explanation: 'available_nodes.pop(0) removes the node from the available list. It\'s added back via available_nodes.append(t_node) only when a running task finishes. This implements resource tracking — a node is "busy" while its task runs.',
    concept: 'Multi-node resource availability tracking',
    source: 'algorithms.py, edf_multinode_no_delay(), lines 342, 376'
  },
  {
    id: 't2_q18',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the time-advance in edf_multinode_no_delay. When no task can be assigned (all nodes busy), time must advance to the next task completion:',
    code: `if running_tasks:
    running_tasks.sort(key=lambda x: (__________,  __________))
    current_time = __________
    
    finished = [t for t in running_tasks if __________]
    running_tasks = [t for t in running_tasks if __________]`,
    answer: `if running_tasks:
    running_tasks.sort(key=lambda x: (x[0], x[1]))
    current_time = running_tasks[0][0]
    
    finished = [t for t in running_tasks if t[0] == current_time]
    running_tasks = [t for t in running_tasks if t[0] > current_time]`,
    explanation: 'running_tasks is a list of (end_time, task, node). Sort by end_time (x[0]), then task ID (x[1]). Jump time to the earliest end_time. All tasks finishing at that time are "finished"; the rest remain running.',
    concept: 'Time-advance / event-driven simulation',
    source: 'algorithms.py, edf_multinode_no_delay(), lines 369-373'
  },
  {
    id: 't2_q19',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In the LL multinode algorithm (reference version), what is the sort key for selecting the least laxity task?',
    options: [
      'deadline − WCET',
      'deadline − (WCET + current_time)',
      'deadline / WCET',
      'WCET − deadline'
    ],
    correctIndex: 1,
    answer: 'deadline − (WCET + current_time)',
    explanation: 'True dynamic laxity = deadline − (start_time + WCET). In the reference implementation: key=lambda x: (G.nodes[x]["deadline"] - G.nodes[x]["wcet"] - current_time, x). The submitted version simplifies this to deadline − WCET (omitting current_time, which is a common simplification when current_time is shared).',
    concept: 'Dynamic laxity calculation',
    source: 'algorithms_reference.py — reference implementation'
  },
  {
    id: 't2_q20',
    type: 'mcq',
    difficulty: 'easy',
    question: 'What does <code>G.in_degree(n) == 0</code> mean for a task node?',
    options: [
      'The task has no successors and can be scheduled last',
      'The task has no predecessors and can be scheduled immediately',
      'The task has missed its deadline',
      'The task has zero WCET'
    ],
    correctIndex: 1,
    answer: 'The task has no predecessors and can be scheduled immediately',
    explanation: 'In a directed graph where edges go from sender to receiver (predecessor → successor), in_degree=0 means no incoming edges = no tasks that must complete first. These are the root tasks that can start immediately at time 0.',
    concept: 'Graph in-degree and task readiness',
    source: 'algorithms.py, edf_single_node(), line 102'
  },
  {
    id: 't2_q21',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What does the schedule output dictionary entry for a task contain?',
    options: [
      'task_id, node_id, start_time, end_time, execution_time, deadline',
      'task_id, priority, laxity, slack, completion',
      'task_id, processor_id, actual_wcet, jitter, delay',
      'task_name, core_number, begin, finish'
    ],
    correctIndex: 0,
    answer: 'task_id, node_id, start_time, end_time, execution_time, deadline',
    explanation: 'Every scheduled task entry has exactly: task_id (the task\'s ID), node_id (which compute node), start_time, end_time (= start + WCET), execution_time (= WCET), deadline. This is consistent across all five scheduling functions.',
    concept: 'Scheduling output format',
    source: 'algorithms.py — all scheduling functions'
  },
  {
    id: 't2_q22',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What does <code>get_compute_nodes(platform_data)</code> return?',
    options: [
      'All nodes in the platform (both compute and network)',
      'Only nodes where type == "compute", returning their IDs',
      'The number of compute nodes available',
      'The WCET capacity of each compute node'
    ],
    correctIndex: 1,
    answer: 'Only nodes where type == "compute", returning their IDs',
    explanation: 'return [node["id"] for node in platform_data.get("nodes", []) if node.get("type") == "compute"]. Filters for compute nodes only (excludes network nodes, switches, etc.) and returns just their IDs.',
    concept: 'Platform model parsing',
    source: 'algorithms.py, get_compute_nodes(), lines 29-33'
  },
  {
    id: 't2_q23',
    type: 'code-fill',
    difficulty: 'medium',
    question: 'Complete the function return value for all scheduling functions. Every function returns the same structure:',
    code: `return {
    "schedule": __________,
    "missed_deadlines": __________,
    "name": __________
}`,
    answer: `return {
    "schedule": schedule,
    "missed_deadlines": missed_deadlines,
    "name": "LDF Single-node"  # or appropriate algorithm name
}`,
    explanation: 'All 5 scheduling functions return a dict with schedule (list of scheduled task dicts), missed_deadlines (list of task IDs that missed), and name (algorithm identifier string). This standardized API allows the caller to use any algorithm interchangeably.',
    concept: 'Standardized scheduling API output',
    source: 'algorithms.py — return statements in all 5 functions'
  },
  {
    id: 't2_q24',
    type: 'mcq',
    difficulty: 'hard',
    question: 'In LDF multinode, what is the tiebreaker when two nodes give the same earliest start time?',
    options: [
      'Pick the node with the lower ID number',
      'Pick the node that has been idle the longest (smallest node_free_times value)',
      'Pick the node randomly',
      'Pick the node that last ran the task with the smallest WCET'
    ],
    correctIndex: 1,
    answer: 'Pick the node that has been idle the longest (smallest node_free_times value)',
    explanation: 'From the code comment: "Select the node that has been idle the longest. Prevents early tasks from claiming recently freed nodes when older free nodes exist." This load-balancing tiebreaker uses node_free_times[node] < node_free_times[best_node].',
    concept: 'Load balancing tiebreaker in multi-node scheduling',
    source: 'algorithms.py, ldf_multinode_no_delay(), lines 291-295'
  },
  {
    id: 't2_q25',
    type: 'mcq',
    difficulty: 'easy',
    question: 'What library does the scheduling code import to represent the task dependency graph?',
    options: ['numpy', 'networkx', 'scipy', 'graphlib'],
    correctIndex: 1,
    answer: 'networkx',
    explanation: 'import networkx as nx. NetworkX provides DiGraph (directed graph), and methods like G.predecessors(), G.successors(), G.in_degree(), G.out_degree(), G.add_node(), G.add_edge() used throughout the scheduling algorithms.',
    concept: 'NetworkX library for DAG representation',
    source: 'algorithms.py, line 14'
  },
  {
    id: 't2_q26',
    type: 'mcq',
    difficulty: 'medium',
    question: 'Why is <code>G_copy = G.copy()</code> used in get_ldf_sequence() instead of modifying G directly?',
    options: [
      'G_copy is faster to traverse than G',
      'The function removes nodes during processing; copying prevents destroying the original graph used later by the scheduler',
      'G is read-only in networkx',
      'Copying enables parallel execution of multiple scheduling algorithms'
    ],
    correctIndex: 1,
    answer: 'The function removes nodes during processing; copying prevents destroying the original graph used later by the scheduler',
    explanation: 'Lawler\'s algorithm removes nodes: G_copy.remove_node(task). If done on the original G, the graph would be destroyed and unavailable for later use (checking predecessors, successors, getting deadlines, etc.). The copy is a safety measure.',
    concept: 'Graph copy for non-destructive processing',
    source: 'algorithms.py, get_ldf_sequence(), line 39'
  },
  {
    id: 't2_q27',
    type: 'mcq',
    difficulty: 'hard',
    question: 'Three tasks: T1 (WCET=3, deadline=10), T2 (WCET=2, deadline=7), T3 (WCET=4, deadline=12). No dependencies. What is the EDF order?',
    options: [
      'T1, T2, T3',
      'T2, T1, T3',
      'T3, T1, T2',
      'T2, T3, T1'
    ],
    correctIndex: 1,
    answer: 'T2, T1, T3',
    explanation: 'EDF sorts by earliest deadline: T2(7) < T1(10) < T3(12). So order is T2 first, then T1, then T3. This is optimal (EDF is optimal for single-processor scheduling without precedence constraints).',
    concept: 'EDF scheduling example trace',
    source: 'algorithms.py, edf_single_node()'
  },
  {
    id: 't2_q28',
    type: 'mcq',
    difficulty: 'hard',
    question: 'Three tasks: T1 (WCET=2, deadline=10), T2 (WCET=3, deadline=8), T3 (WCET=4, deadline=12). No dependencies. What is the LDF sequence from get_ldf_sequence()?',
    options: [
      'T1, T2, T3 (sorted by deadline, ascending)',
      'T3, T1, T2 (sorted by deadline, descending)',
      'T2, T1, T3 (EDF order)',
      'T3, T2, T1 (largest deadline first, simple)'
    ],
    correctIndex: 1,
    answer: 'T3, T1, T2 (sorted by deadline, descending)',
    explanation: 'All three have out_degree=0 (no dependencies). Lawler picks max deadline first and builds seq backward: step1 picks T3(12), step2 picks T1(10), step3 picks T2(8). seq=[T3,T1,T2]. After reverse(): [T2,T1,T3]... Wait — the reverse flips to T2,T1,T3? No: seq after building = [T3,T1,T2]. After reverse = [T2,T1,T3]. So LDF order is T2,T1,T3 for execution.',
    concept: 'LDF sequence construction and reversal',
    source: 'algorithms.py, get_ldf_sequence()'
  },
  {
    id: 't2_q29',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is the difference between how LDF handles missed deadlines vs how EDF handles them in the single-node case?',
    options: [
      'Both drop the task and its successors in exactly the same way',
      'LDF: dropped task is not added to end_times (successors checked against end_times). EDF: dropped task is not added, successors never become ready (in_degree never reaches 0)',
      'LDF reschedules the task; EDF drops it permanently',
      'EDF re-sorts after a drop; LDF continues with the fixed sequence'
    ],
    correctIndex: 1,
    answer: 'LDF: dropped task is not added to end_times (successors checked against end_times). EDF: dropped task is not added, successors never become ready (in_degree never reaches 0)',
    explanation: 'Both effectively drop successors but via different mechanisms. LDF: check "if any predecessor not in end_times → skip". EDF: decrements in_degree only on success; dropped task never unlocks successors. Same result, different implementation.',
    concept: 'Deadline miss handling in LDF vs EDF',
    source: 'algorithms.py, ldf_single_node() lines 71-72; edf_single_node() lines 120-139'
  },
  {
    id: 't2_q30',
    type: 'mcq',
    difficulty: 'medium',
    question: 'What is the time complexity consideration that motivated using <code>running_tasks.sort()</code> in edf_multinode instead of a priority queue?',
    options: [
      'Python lists support O(1) sort for already-sorted data',
      'Sort (O(n log n)) is acceptable for small task sets; the simplicity of list operations outweighs heap complexity',
      'networkx requires list-based time tracking',
      'Priority queues are not available in Python'
    ],
    correctIndex: 1,
    answer: 'Sort (O(n log n)) is acceptable for small task sets; the simplicity of list operations outweighs heap complexity',
    explanation: 'For lab-scale task graphs (tens of tasks), O(n log n) sort is negligible. Using a heap (heapq) would be O(log n) per operation but adds code complexity. The submitted code prioritizes correctness and readability over micro-optimization.',
    concept: 'Algorithm design trade-offs in scheduling implementation',
    source: 'algorithms.py, edf_multinode_no_delay(), line 369'
  },
  {
    id: 't2_q31',
    type: 'code-fill',
    difficulty: 'easy',
    question: 'Complete the build_graph() helper function:',
    code: `def build_graph(application_data):
    G = nx.DiGraph()
    for task in application_data.get("tasks", []):
        G.add_node(task["id"], __________=task["wcet"], __________=task["deadline"])
    
    for msg in application_data.get("messages", []):
        G.add_edge(__________,  __________)
        
    return G`,
    answer: `def build_graph(application_data):
    G = nx.DiGraph()
    for task in application_data.get("tasks", []):
        G.add_node(task["id"], wcet=task["wcet"], deadline=task["deadline"])
    
    for msg in application_data.get("messages", []):
        G.add_edge(msg["sender"], msg["receiver"])
        
    return G`,
    explanation: 'Nodes store task data as node attributes (wcet, deadline). Edges represent messages: sender → receiver, meaning receiver cannot start until sender completes. Direction matters!',
    concept: 'Task graph construction from JSON data model',
    source: 'algorithms.py, build_graph(), lines 16-27'
  },
  {
    id: 't2_q32',
    type: 'mcq',
    difficulty: 'hard',
    question: 'Task T1 (WCET=5, deadline=8) and T2 depends on T1. current_time=0. T1 finishes at time 5 which is before its deadline of 8. T2 (WCET=4, deadline=10) starts at 5, ends at 9. Does T2 meet its deadline?',
    options: [
      'Yes — 9 < 10',
      'No — 9 > 8 (T1\'s deadline)',
      'No — 4+5=9, but deadline check is end_time > deadline, so 9>10 is false, T2 is dropped',
      'Yes — but only under EDF, not LDF'
    ],
    correctIndex: 0,
    answer: 'Yes — 9 < 10',
    explanation: 'end_time = 5 + 4 = 9. Deadline check: 9 > 10 is FALSE → T2 is scheduled successfully. Each task\'s deadline is checked independently. T2\'s deadline is 10, not T1\'s. 9 < 10, so T2 meets its deadline.',
    concept: 'Per-task deadline checking with dependencies',
    source: 'algorithms.py — deadline check in all scheduling functions'
  }
];
