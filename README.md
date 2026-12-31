# Process Life Cycle and Context Switching Virtual Lab

**EEM727 Operating Systems · Topic 13 · Problem Statement 13**

An interactive, self-contained Virtual Lab for learning process states, Round Robin scheduling, I/O blocking, preemption and context switching. The portal includes Introduction, Objective, List of experiments, Target Audience, Learning Alignment and Feedback pages. The project uses HTML, CSS and JavaScript ES modules.

## Run locally

Requires Node.js 18 or later for the automated checks. From this directory:

```sh
npm test
python -m http.server 8000
```

Open `http://localhost:8000`. You can also use `npx serve .`. Serve the files over HTTP so the browser can load ES modules; opening `index.html` directly as a `file://` URL is not supported.

## Use the lab

1. Read Theory and complete the five-question Pretest.
2. Open Procedure and follow the linked investigation steps.
3. In Simulation, set each process’s CPU burst, optional I/O point and I/O wait, then choose a positive Round Robin quantum.
4. Use **Next guided step** to move through admission, dispatch, CPU work, I/O, preemption and termination with a short explanation at each stage. **Play simulation** animates the run; the speed slider adjusts playback, and **Finish run** completes it immediately.
5. Inspect the CPU’s illustrative program counter and accumulator, queues, per-process saved context and event log.
6. Complete the five-question Posttest. Submitted answers show explanations beside each question.

## Architecture

- `index.html` provides the shell and navigation.
- `src/app.js` renders views and connects learner actions to the simulator.
- `src/logic.js` implements the Round Robin process-state machine.
- `src/styles.css` provides responsive Virtual Labs styling, light/dark themes and animated simulator layouts.
- `tests/logic.test.js` checks scheduler arithmetic and state transitions.
- `docs/` contains report and learning records. Hand-calculated verification is supplied separately from the source ZIP.

The browser-only simulation stores theme choice locally. It models one CPU and simplified integer clock ticks. The displayed PC and accumulator show saved versus active execution state for teaching; they are illustrative register values, not machine-code emulation. Initial dispatch from idle is not counted as a process-to-process context switch.

## Assignment submission

The source archive contains this README, the project source and assets, tests and the 4–6 page report. The hand-calculation verification file is a separate deliverable. Add the active Vercel URL when deployment is complete.
