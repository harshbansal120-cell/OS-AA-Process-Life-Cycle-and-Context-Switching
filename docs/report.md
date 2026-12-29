# Project Report: Process Life Cycle and Context Switching

**EEM727 Operating Systems · Topic 13 · Problem Statement 13**

## Purpose

This Virtual Lab teaches how an operating system tracks processes through New, Ready, Running, Blocked and Terminated states. Learners configure CPU bursts, I/O requests, I/O wait times and a Round Robin time quantum, then observe state transitions, queue order, saved context and CPU work one step at a time.

## Learning design

The portal includes Introduction, Objective, List of experiments, Target Audience, Learning Alignment and browser-local Feedback pages. The experiment then includes a short theory section, five-question self-check pretest, guided procedure, interactive simulation and five-question posttest. The pretest checks program/process distinction, Ready versus Running, scheduler role, I/O waits and saved execution context. Lessons introduce the five-state model, dispatch, preemption, process control blocks and blocking. The posttest applies these taught concepts. Every submitted answer receives an explanation beside its question.

The simulation’s default workload contains three processes. P1 blocks for I/O after two of four CPU ticks; P2 needs three CPU ticks; P3 needs two. The quantum is two ticks. The learner may edit the workload and add or remove processes.

## Architecture

The application uses static HTML, CSS and JavaScript ES modules. `index.html` provides the Virtual Labs shell and navigation. `src/app.js` renders each learning page, validates inputs, handles navigation and maps user actions to state-machine operations. `src/logic.js` owns process records, the ready and blocked queues, dispatch, CPU ticks, I/O completion, preemption, termination and context-switch accounting. `src/styles.css` defines responsive layout and light/dark presentation. `tests/logic.test.js` checks the simulator. Browser local storage saves the theme preference; workload and run state are kept in the current page session.

```text
Learner controls ──> app.js ──> logic.js state transition
                         │                 │
                         └── renders <─────┘
```

## State model and assumptions

The simulator models one CPU, a New queue, FIFO ready and blocked queues, and Round Robin scheduling. Input processes start in New and are admitted to Ready in order. A process requesting I/O moves Running → Blocked. Its I/O wait decreases as clock ticks pass; completion appends it to Ready. If its quantum expires while other processes are ready, it is preempted and appended to Ready. Completion of its CPU burst moves it to Terminated. A process that finishes on the same tick as its quantum boundary terminates; it is not requeued.

The clock counts CPU ticks and CPU-idle ticks. I/O wait overlaps CPU work when another process can run. Context switches count a dispatch to a different process after another process has run. The initial dispatch from idle is excluded. The visible program counter and accumulator are illustrative educational values that demonstrate save/restore; they do not emulate a real instruction set.

## Hand-calculated test cases

The full separate verification sheet is `Hand-Calculated-Verification.md`.

| Case | Hand calculation | Expected result |
|---|---|---|
| One process, burst 3, quantum 2 | 3 CPU ticks; no competing process to trigger preemption | Clock 3; 0 switches; P1 Terminated |
| Two processes, each burst 3, quantum 2 | Run order P1(2), P2(2), P1(1), P2(1) | Clock 6; 3 switches; both Terminated |
| P1 burst 2, I/O after 1 for 2 ticks; P2 burst 3; quantum 2 | P1 blocks; P2 supplies both I/O wait ticks; P1 resumes | Clock 5; 3 switches; both Terminated; Blocked → Ready logged |

The values were checked against `createSimulation()` and `runToCompletion()` in the application logic. `npm test` runs these cases along with invalid-input and intermediate-state checks.

## Running and delivery

Requires Node.js 18 or later for tests. Run `npm test`, then serve the directory with `python -m http.server 8000` and open `http://localhost:8000`. `npx serve .` is also supported. ES modules require HTTP.

Vercel can serve the static project from its root with the included `vercel.json`. Add the active deployment URL to the submission when deployed. The ZIP contains source, assets, README, report and tests; the hand-calculation record is delivered separately.

## Limitations

This is a teaching model, not a complete production scheduler. It omits multiple CPU cores, priorities, process creation costs, memory protection, real register contents and device-specific I/O timing. Its integer ticks and context-switch count follow the written rules so learners can reproduce the cases by hand.
