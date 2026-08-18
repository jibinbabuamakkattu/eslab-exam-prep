# Task 2 Deep Technical Analysis — Real-Time Scheduling Algorithms

## 1. System Overview & Problem Formulation
Task 2 addresses hard real-time scheduling for Directed Acyclic Graphs (DAGs) of tasks with precedence constraints on single-core and multi-core platforms without communication delay.

### Input Data Models
- **Application Model**: Tasks with unique IDs, Worst-Case Execution Times (`wcet`), and hard absolute deadlines (`deadline`). Messages represent directed precedence constraints: `sender` $\to$ `receiver`.
- **Platform Model**: Processing nodes characterized by node ID and type (`compute` vs `switch`/`network`).

---

## 2. Algorithms Analyzed

### 2.1 Latest Deadline First (LDF) — Lawler's Algorithm
- **Principle**: Constructs schedule backwards from tail to root.
- **Rule**: Among all unassigned tasks with zero outgoing edges ($\text{out\_degree} = 0$), select the task with the **maximum (latest) deadline**. Remove it from the graph, prepend to sequence (or append and reverse).
- **Tie-Breaking**: Maximize Task ID.
- **Optimality**: Minimizes maximum lateness on single processor with precedence constraints.

```python
def get_ldf_sequence(G):
    G_copy = G.copy()
    seq = []
    while G_copy.nodes():
        out_degree = {n: G_copy.out_degree(n) for n in G_copy.nodes()}
        available = [n for n in G_copy.nodes() if out_degree[n] == 0]
        if not available: break
        task = max(available, key=lambda n: (G_copy.nodes[n]['deadline'], n))
        seq.append(task)
        G_copy.remove_node(task)
    seq.reverse()
    return seq
```

### 2.2 Earliest Deadline First (EDF)
- **Principle**: Dynamic priority scheduling based on task readiness.
- **Rule**: At each scheduling step, dynamically sort all ready tasks ($\text{in\_degree} = 0$) by ascending deadline.
- **Tie-Breaking**: Minimize Task ID.

```python
ready_tasks.sort(key=lambda x: (G.nodes[x]['deadline'], x))
```

### 2.3 Least Laxity (LL)
- **Principle**: Priority based on slack time before deadline miss.
- **Formula**: $\text{Laxity} = \text{Deadline} - \text{WCET}$ (static) or $\text{Deadline} - (t + \text{WCET})$ (dynamic).

```python
ready_tasks.sort(key=lambda x: (G.nodes[x]['deadline'] - G.nodes[x]['wcet'], x))
```

---

## 3. Failure & Dependency Propagation
1. **LDF**: If a task misses its deadline, it is omitted from `end_times`. Successors check:
   ```python
   if any(p not in end_times for p in G.predecessors(task)): continue
   ```
2. **EDF / LL**: When a task misses a deadline, it is discarded without unlocking downstream nodes (`in_degree[succ]` is never decremented). Consequently, dependent tasks remain permanently blocked.

---

## 4. Multi-Node Resource Assignment
- **LDF Multi-node**: Computes `start = max(pred_end, node_free_times[node])` for each compute node, assigns to earliest available node, and uses longest idle time as tie-breaker.
- **EDF / LL Multi-node**: Event-driven simulation maintaining `available_nodes` and `running_tasks = [(end_time, task, node)]`. Advances simulation clock to $t = \min(\text{end\_time})$.
