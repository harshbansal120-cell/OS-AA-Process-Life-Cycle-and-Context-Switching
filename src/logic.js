export const defaultProcesses = [
  { id: 'P1', name: 'Process 1', cpuBurst: 4, ioAfter: 2, ioTicks: 2 },
  { id: 'P2', name: 'Process 2', cpuBurst: 3, ioAfter: 0, ioTicks: 0 },
  { id: 'P3', name: 'Process 3', cpuBurst: 2, ioAfter: 0, ioTicks: 0 }
];

export function createSimulation(processes = defaultProcesses, quantum = 2) {
  if (!Number.isInteger(quantum) || quantum < 1) throw new RangeError('Time quantum must be a positive whole number.');
  if (!Array.isArray(processes) || processes.length < 1) throw new TypeError('Add at least one process.');
  const ids = new Set();
  for (const p of processes) {
    if (!p.id || ids.has(p.id)) throw new TypeError('Process IDs must be present and unique.');
    ids.add(p.id);
    if (!Number.isInteger(p.cpuBurst) || p.cpuBurst < 1) throw new RangeError(`${p.id}: CPU burst must be a positive whole number.`);
    if (!Number.isInteger(p.ioAfter) || p.ioAfter < 0 || p.ioAfter >= p.cpuBurst && p.ioAfter !== 0) throw new RangeError(`${p.id}: I/O point must be 0 (none) or before the final CPU tick.`);
    if (!Number.isInteger(p.ioTicks) || p.ioTicks < 0 || p.ioAfter > 0 && p.ioTicks < 1) throw new RangeError(`${p.id}: an I/O wait needs a positive whole number of ticks.`);
  }
  const table = processes.map((p, index) => ({ ...p, arrivalOrder: index, state: 'Ready', executed: 0, remaining: p.cpuBurst, quantumUsed: 0, ioDone: false, ioRemaining: 0, pc: 0, accumulator: 0, savedPc: 0, savedAccumulator: 0 }));
  for (const p of table) p.state = 'New';
  return { quantum, clock: 0, processes: table, newQueue: table.map(p => p.id), ready: [], blocked: [], running: null, lastPid: null, contextSwitches: 0, dispatches: 0, completed: false, log: [{ clock: 0, text: `Simulation initialized with Round Robin quantum ${quantum}. All processes enter New.` }] };
}

function log(state, text) { state.log.unshift({ clock: state.clock, text }); }
function get(state, id) { return state.processes.find(p => p.id === id); }
function updateIo(state) {
  for (const id of [...state.blocked]) {
    const p = get(state, id);
    p.ioRemaining -= 1;
    if (p.ioRemaining <= 0) {
      state.blocked.splice(state.blocked.indexOf(id), 1);
      p.state = 'Ready';
      state.ready.push(id);
      log(state, `${id}: I/O completed; Blocked → Ready.`);
    }
  }
}

export function stepSimulation(source) {
  const state = structuredClone(source);
  if (state.completed) return state;
  if (!state.running) {
    if (state.newQueue.length > 0) {
      const id = state.newQueue.shift();
      const p = get(state, id);
      p.state = 'Ready';
      state.ready.push(id);
      log(state, `${id}: admitted to the system; New → Ready.`);
      return state;
    }
    if (state.ready.length === 0) {
      if (state.blocked.length === 0) { state.completed = true; return state; }
      state.clock += 1;
      updateIo(state);
      log(state, 'CPU idle: one clock tick passes while blocked I/O is serviced.');
      return state;
    }
    const id = state.ready.shift();
    const p = get(state, id);
    p.pc = p.savedPc;
    p.accumulator = p.savedAccumulator;
    p.state = 'Running';
    p.quantumUsed = 0;
    state.running = id;
    state.dispatches += 1;
    if (state.lastPid && state.lastPid !== id) {
      state.contextSwitches += 1;
      log(state, `Context switch ${state.contextSwitches}: save ${state.lastPid}'s PCB and restore ${id}'s saved context.`);
    } else {
      log(state, `${id} dispatched from Ready to Running; its saved context is loaded.`);
    }
    return state;
  }

  const p = get(state, state.running);
  state.clock += 1;
  p.executed += 1;
  p.remaining -= 1;
  p.quantumUsed += 1;
  p.pc += 1;
  p.accumulator += 1;
  log(state, `${p.id} executes one CPU tick (PC ${p.pc}, ACC ${p.accumulator}); ${p.remaining} CPU tick(s) remain.`);
  updateIo(state);

  if (p.remaining === 0) {
    p.state = 'Terminated';
    p.savedPc = p.pc;
    p.savedAccumulator = p.accumulator;
    state.running = null;
    state.lastPid = p.id;
    log(state, `${p.id}: CPU burst complete; Running → Terminated.`);
  } else if (!p.ioDone && p.ioAfter > 0 && p.executed === p.ioAfter) {
    p.ioDone = true;
    p.ioRemaining = p.ioTicks;
    p.state = 'Blocked';
    p.savedPc = p.pc;
    p.savedAccumulator = p.accumulator;
    state.blocked.push(p.id);
    state.running = null;
    state.lastPid = p.id;
    log(state, `${p.id}: requests I/O; save context and move Running → Blocked for ${p.ioTicks} tick(s).`);
  } else if (p.quantumUsed >= state.quantum && state.ready.length > 0) {
    p.state = 'Ready';
    p.savedPc = p.pc;
    p.savedAccumulator = p.accumulator;
    state.ready.push(p.id);
    state.running = null;
    state.lastPid = p.id;
    log(state, `${p.id}: time quantum expired; save context and move Running → Ready.`);
  }
  state.completed = state.processes.every(x => x.state === 'Terminated');
  return state;
}

export function runToCompletion(state, limit = 1000) {
  let next = structuredClone(state);
  let guard = 0;
  while (!next.completed && guard++ < limit) next = stepSimulation(next);
  if (!next.completed) throw new Error('Simulation did not finish within the step limit.');
  return next;
}

export function validateProcesses(processes, quantum) {
  try { createSimulation(processes, Number(quantum)); return []; }
  catch (error) { return [error.message]; }
}
