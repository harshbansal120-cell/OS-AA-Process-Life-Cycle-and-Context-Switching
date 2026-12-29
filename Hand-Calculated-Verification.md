# Hand-Calculated Verification

**Process Life Cycle and Context Switching · EEM727 Operating Systems · Topic 13**

This record is supplied separately from the source ZIP. The simulator uses one CPU, a FIFO ready queue, Round Robin scheduling and integer CPU/I/O ticks. A process becomes Blocked after its configured I/O point. Its wait decreases by one tick while CPU work or idle time advances. Completion returns it to Ready at the queue tail. A context switch is counted when a different process is dispatched after another process has run; initial dispatch from idle is excluded. An exact CPU-burst completion terminates the process without a separate quantum-expiry transition.

The CPU-tick total is the sum of all CPU bursts in these examples. Input processes are admitted from New to Ready in order; these zero-time admission steps are omitted from the tables. I/O wait overlaps with CPU execution when another process is runnable; an idle tick is counted only when no process is ready.

## Case 1 — Single process, no I/O

**Input:** P1 CPU burst = 3 ticks, no I/O; quantum = 2.

| Transition | Clock | Result |
|---|---:|---|
| Dispatch P1 | 0 | Ready → Running; initial dispatch, 0 switches |
| P1 CPU tick 1 | 1 | 2 CPU ticks remain; no other ready process |
| P1 CPU tick 2 | 2 | 1 CPU tick remains; no other ready process |
| P1 CPU tick 3 | 3 | 0 remain; Running → Terminated |

**Hand calculation:** CPU ticks = 3; context switches = 0; final state = Terminated. The quantum does not cause preemption because no other process is ready and the process finishes on its third tick.

**Application result:** clock 3, 0 process-to-process context switches, P1 Terminated.

## Case 2 — Round Robin preemption

**Input:** P1 and P2 each need 3 CPU ticks, no I/O; quantum = 2.

| Transition | Clock | Ready queue afterward | Switches |
|---|---:|---|---:|
| Dispatch P1; P1 runs 2 ticks | 2 | P2, P1 | 0 |
| Dispatch P2; P2 runs 2 ticks | 4 | P1, P2 | 1 |
| Dispatch P1; P1 runs final tick and terminates | 5 | P2 | 2 |
| Dispatch P2; P2 runs final tick and terminates | 6 | Empty | 3 |

**Hand calculation:** total CPU work = 3 + 3 = 6 ticks; context switches = 3 (P1→P2, P2→P1, P1→P2); both final states = Terminated.

**Application result:** clock 6, 3 process-to-process context switches, both processes Terminated.

## Case 3 — I/O blocking and resumption

**Input:** P1 CPU burst = 2 ticks, requests I/O after tick 1, I/O wait = 2 ticks. P2 CPU burst = 3 ticks, no I/O. Quantum = 2.

| Transition | Clock | State/queue result | Switches |
|---|---:|---|---:|
| Dispatch P1; P1 runs 1 tick and requests I/O | 1 | P1 Running → Blocked; P2 remains Ready | 0 |
| Dispatch P2; P2 runs tick 1 | 2 | P1 I/O wait falls to 1 | 1 |
| P2 runs tick 2 | 3 | P1 I/O completes and enters Ready; P2 quantum expires; ready queue P1, P2 | 1 |
| Dispatch P1; run its final CPU tick | 4 | P1 Running → Terminated | 2 |
| Dispatch P2; run its final CPU tick | 5 | P2 Running → Terminated | 3 |

**Hand calculation:** CPU work = P1’s 2 ticks + P2’s 3 ticks = 5 ticks. P1’s two I/O ticks overlap with P2’s two initial CPU ticks, so no CPU idle time is added. Context switches = 3 (P1→P2, P2→P1, P1→P2). Both final states = Terminated.

**Application result:** clock 5, 3 process-to-process context switches, P1 and P2 Terminated; the event log shows P1’s Blocked → Ready transition.

## Verification record

The three cases were entered into `createSimulation()` and run through `runToCompletion()` in `src/logic.js`. The automated suite asserts the CPU tick total, switch count, terminal states and the I/O-completion event for the matching cases. The expected values above are derived directly from the queue order and the defined transition rules.
