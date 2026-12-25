/**
 * ==============================================================================
 * AM-CORD AI | Fleet Coordination Overview Interactive Page Script
 * Completely isolated from index.html APP_STATE and ROS 2 live state.
 * Features:
 *   - Theme-aware animated hero warehouse preview
 *   - 5-stage interactive coordination workflow explorer
 *   - Interactive 3-scenario multi-AMR demonstration (Start/Pause/Reset/Speed)
 *     - Scenario A: Normal Fleet Operation
 *     - Scenario B: Path Conflict (Lamport Mutex narrow aisle handshake)
 *     - Scenario C: Dynamic Obstacle & Route Replanning
 *   - 10-step practical operator guide mapped to real AM-CORD AI UI controls
 * ==============================================================================
 */
(function () {
  'use strict';

  const isLightTheme = () => (window.ThemeManager ? !window.ThemeManager.isDark() : document.documentElement.getAttribute('data-theme') === 'light');

  /* ==========================================================================
     1. 5-STAGE WORKFLOW DATA
     ========================================================================== */
  const WORKFLOW_STAGES = {
    1: {
      kicker: 'STAGE 01 OF 05',
      title: 'Task Generation',
      desc: 'Warehouse orders and operator requests generate structured transportation tasks containing pickup racks, dropoff stations, dwell timers, and priority weights.',
      points: [
        'Pickup & dropoff coordinates',
        'Priority weight (1 – 100)',
        'Pickup / dropoff dwell duration',
        'Task expiration & SLA window'
      ],
      module: 'random_task_generator_node.py / UI Modal',
      note: 'In the live dashboard, operators can announce new tasks via Tasks → + Announce New Task or generate CBBA bursts.'
    },
    2: {
      kicker: 'STAGE 02 OF 05',
      title: 'Intelligent Task Allocation',
      desc: 'Instead of relying on a single central dispatcher, every AMR evaluates incoming tasks and broadcasts bids to reach unanimous agreement on task ownership.',
      points: [
        'Robot availability & busy floor',
        'Battery charge level',
        'Static grid path distance',
        'Task priority & peer quorum'
      ],
      module: 'cbba_node.py (CbbaNode)',
      note: 'Implements CBBA with unanimous pre-execution ownership commitment (UNANIMOUS_COMMIT) before any robot departs.'
    },
    3: {
      kicker: 'STAGE 03 OF 05',
      title: 'Path Planning',
      desc: 'The winning AMR calculates a rolling space-time route across the warehouse occupancy grid while respecting future cell reservations published by peer robots.',
      points: [
        '0.5 m occupancy grid navigation',
        'Rolling 12-step time horizon',
        '3-cell reservation buffer',
        'Waypoint & intent publication'
      ],
      module: 'whca_planner_node.py (WhcaPlannerNode)',
      note: 'Published trajectory intents allow neighboring robots to avoid intersecting time-space cells proactively.'
    },
    4: {
      kicker: 'STAGE 04 OF 05',
      title: 'Collision Avoidance & Coordination',
      desc: 'Three layered safeguards protect shared aisles, intersections, and close-range robot passes: Lamport mutual exclusion, reciprocal ORCA velocity obstacles, and a LiDAR Safety Supervisor.',
      points: [
        'Lamport logical-clock mutex',
        'Narrow-aisle entrance clearance',
        'Reciprocal ORCA avoidance',
        'Deterministic emergency braking'
      ],
      module: 'corridor_mutex_node.py + orca_node.py + safety_supervisor_node.py',
      note: 'A network mutex grant never overrides a physical LiDAR blockage at the aisle entrance.'
    },
    5: {
      kicker: 'STAGE 05 OF 05',
      title: 'Execution & Monitoring',
      desc: 'AMRs execute pickups, dwell countdowns, and dropoffs while publishing telemetry to a strictly passive, read-only dashboard bridge for human oversight.',
      points: [
        'Live robot poses & speeds',
        'Task lifecycle & dwell progress',
        'Battery & charging pad status',
        'Safety alerts & event logs'
      ],
      module: 'dashboard_bridge_node.py + dashboard_bridge_server.py',
      note: 'Closing the dashboard never stops the robots — confirming zero operational dependency on the UI.'
    }
  };

  function renderStageDetail(stageNum) {
    const s = WORKFLOW_STAGES[stageNum] || WORKFLOW_STAGES[1];
    const el = document.getElementById('fo-stage-detail');
    if (!el) return;
    el.innerHTML = `
      <div>
        <span class="fo-sd-kicker">${s.kicker}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <ul class="fo-sd-list">
          ${s.points.map(pt => `<li><i class="fa-solid fa-check"></i>${pt}</li>`).join('')}
        </ul>
      </div>
      <div class="fo-sd-side">
        <span class="fo-sd-meta-lbl">IMPLEMENTED MODULE</span>
        <div class="fo-sd-module">${s.module}</div>
        <span class="fo-sd-meta-lbl">HOW IT WORKS IN AM-CORD AI</span>
        <p style="margin:0;font-size:12.5px;">${s.note}</p>
      </div>
    `;
  }

  /* ==========================================================================
     2. 10-STEP OPERATOR GUIDE DATA (MAPPED TO REAL UI)
     ========================================================================== */
  const GUIDE_STEPS = [
    { where: 'URL → index.html (Dashboard Tab)', title: '1. Open the Fleet Coordination Dashboard', desc: 'Launch the dark/light command center showing the 3D Babylon.js warehouse digital twin, compact top telemetry strip, right operational intelligence panel, and bottom timeline dock.', chips: ['Dashboard', 'Live Map', 'Tasks', 'Statistics', 'Logs', 'Reports'], hl: 'Dashboard' },
    { where: 'Right Intelligence Panel → Fleet Tab', title: '2. Review the Available AMR Fleet', desc: 'Inspect all active AMRs, their status badges (IDLE, EN_ROUTE_PICKUP, EN_ROUTE_DROPOFF, CHARGING), speed, battery percentage, and estimated utilization.', chips: ['Overview', 'Fleet', 'Orders', 'Workforce', 'Yard', 'Inventory'], hl: 'Fleet' },
    { where: 'Contextual Entity Inspector (Click any AMR)', title: '3. Check Robot Availability & Health', desc: 'Click any AMR card or 3D robot mesh to highlight it and inspect exact coordinates, battery level, active task, destination, and route waypoint count.', chips: ['Focus Camera', 'Battery %', 'Speed m/s', 'LIVE / SIM Tag'], hl: 'Battery %' },
    { where: 'Tasks Tab → + Announce New Task', title: '4. Create or Receive Transportation Tasks', desc: 'Use the task modal to define pickup rack, payload SKU, dropoff station, priority weight (1–100), and pickup/dropoff dwell times, or trigger a random CBBA task burst.', chips: ['+ Announce New Task', 'Generate Random Task', 'Pickup Dwell', 'Dropoff Dwell'], hl: '+ Announce New Task' },
    { where: 'Tasks Tab → Filters & JSON Inspector', title: '5. Review Task Priorities & Destinations', desc: 'Filter tasks by dataset run, lifecycle status, or priority tier (Critical ≥80, High 60–79, Standard <60). Inspect the raw ROS 2 TaskAnnouncement JSON payload per task.', chips: ['Table / Cards', 'Priority Filter', 'JSON Schema', 'Boost Priority'], hl: 'Priority Filter' },
    { where: 'Right Panel → Orders Tab / Live Events', title: '6. Allow CBBA to Allocate Tasks', desc: 'Unassigned tasks enter CBBA_AUCTION. Robots submit cost bids and commit unanimous ownership before routing begins.', chips: ['CBBA_AUCTION', 'SUBMIT_BID', '4/4 Quorum', 'ASSIGNED'], hl: '4/4 Quorum' },
    { where: 'Central 3D Stage → Floating Layer Toolbar', title: '7. Monitor Assigned Routes & Movement', desc: 'Switch between 2D/3D views, camera presets (ISO, TOP, DOCKS), and toggle independent overlays: Grid, AMR Trails, Robot Thoughts, Traffic, Pick Density, Congestion, and Inventory.', chips: ['2D / 3D', 'AMR Trails', 'Robot Thoughts', 'Congestion', 'Inventory'], hl: 'AMR Trails' },
    { where: 'Bottom Event Stream & Live Events Tab', title: '8. Inspect Conflicts, Alerts & Exceptions', desc: 'Filter structured events by All, Fleet, Orders, or Safety to spot corridor mutex grants, LiDAR dynamic obstacles, and emergency stop triggers immediately.', chips: ['Safety', 'CORRIDOR_MUTEX', 'E-Stop', 'Pause Stream'], hl: 'CORRIDOR_MUTEX' },
    { where: 'Dashboard Overview & Tasks Summary Bar', title: '9. Track Task Completion & Dwell States', desc: 'Monitor real-time counters for Announced, En Route / Assigned, Station Dwelling, and Completed deliveries along with average CBBA bid cost.', chips: ['PICKUP_WAIT', 'DROPOFF_WAIT', 'COMPLETED', 'Avg CBBA Cost'], hl: 'COMPLETED' },
    { where: 'Statistics Tab & Reports Tab', title: '10. Review Analytics & Export Reports', desc: 'Analyze travel time, path length, corridor wait, stop time, and the aisle congestion heatmap. Export event streams as CSV or download operational summaries from Reports.', chips: ['Heatmap', 'Travel Time', 'Export CSV', 'SLA Report'], hl: 'Heatmap' }
  ];

  function renderGuidePreview(idx) {
    const g = GUIDE_STEPS[idx] || GUIDE_STEPS[0];
    const el = document.getElementById('fo-guide-preview');
    if (!el) return;
    el.innerHTML = `
      <div class="fo-gp-where">${g.where}</div>
      <h3>${g.title}</h3>
      <p>${g.desc}</p>
      <div class="fo-gp-mock">
        <div class="fo-gp-mock-bar">
          ${g.chips.map(c => `<span class="fo-gp-chip ${c === g.hl ? 'hl' : ''}">${c}</span>`).join('')}
        </div>
        <div class="fo-gp-mock-note">Actual interface controls inside AM-CORD AI's Live Dashboard.</div>
      </div>
      <a href="index.html" class="fo-btn fo-btn-primary fo-btn-sm">
        <i class="fa-solid fa-arrow-up-right-from-square"></i> Try This in Live Dashboard
      </a>
    `;
  }

  /* ==========================================================================
     3. HERO ANIMATED COORDINATED WAREHOUSE CANVAS
     ========================================================================== */
  function startHeroCanvas() {
    const canvas = document.getElementById('heroFleetCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const racks = [
      { x: 95, y: 70, w: 120, h: 46 }, { x: 385, y: 70, w: 120, h: 46 },
      { x: 95, y: 175, w: 120, h: 46 }, { x: 385, y: 175, w: 120, h: 46 },
      { x: 95, y: 280, w: 120, h: 46 }, { x: 385, y: 280, w: 120, h: 46 }
    ];

    const loops = [
      { id: 'AMR-01', color: '#22d3ee', speed: 0.12, offset: 0.0, pts: [[60, 42], [290, 42], [290, 248], [60, 248]] },
      { id: 'AMR-02', color: '#10b981', speed: 0.10, offset: 0.45, pts: [[540, 355], [315, 355], [315, 145], [540, 145]] },
      { id: 'AMR-03', color: '#f59e0b', speed: 0.11, offset: 0.25, pts: [[60, 355], [270, 355], [270, 145], [60, 145]] },
      { id: 'AMR-04', color: '#a78bfa', speed: 0.09, offset: 0.72, pts: [[540, 42], [335, 42], [335, 248], [540, 248]] }
    ];

    function sampleLoop(pts, u) {
      const n = pts.length;
      const seg = (u % 1) * n;
      const i = Math.floor(seg) % n;
      const t = seg - Math.floor(seg);
      const a = pts[i], b = pts[(i + 1) % n];
      return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }

    let t = 0;
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const light = isLightTheme();
      ctx.fillStyle = light ? '#e2e9f2' : '#09111d';
      ctx.fillRect(0, 0, W, H);

      // Floor grid
      ctx.strokeStyle = light ? 'rgba(71,85,105,0.14)' : 'rgba(56,189,248,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Central cross-aisle highlight
      ctx.fillStyle = light ? 'rgba(2,132,199,0.08)' : 'rgba(34,211,238,0.05)';
      ctx.fillRect(250, 0, 100, H);

      // Racks
      racks.forEach(r => {
        ctx.fillStyle = light ? '#cbd5e1' : '#16263a';
        ctx.strokeStyle = light ? '#64748b' : '#2b4564';
        ctx.lineWidth = 1.5;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        // Orange rack beam accents
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(r.x + 2, r.y + 4, r.w - 4, 3);
        ctx.fillRect(r.x + 2, r.y + r.h - 7, r.w - 4, 3);
      });

      // Paths & AMRs
      loops.forEach(loop => {
        ctx.strokeStyle = loop.color + (light ? '55' : '44');
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        loop.pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        const pos = sampleLoop(loop.pts, t * loop.speed + loop.offset);
        ctx.fillStyle = loop.color + '28';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = loop.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = light ? '#0f172a' : '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.fillStyle = light ? '#0f172a' : '#e2e8f0';
        ctx.font = 'bold 9px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(loop.id, pos.x, pos.y - 13);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ==========================================================================
     4. INTERACTIVE 3-SCENARIO FLEET SIMULATION
     ========================================================================== */
  const SCENARIOS = {
    normal: {
      label: 'SCENARIO A',
      title: 'Scenario A: Normal Fleet Operation',
      desc: 'Three AMRs receive distinct pickup and delivery tasks and execute non-overlapping routes across the warehouse simultaneously.',
      highlight: 'Watch how each AMR progresses smoothly from Pickup → Dwell → Dropoff with zero conflicts.'
    },
    conflict: {
      label: 'SCENARIO B',
      title: 'Scenario B: Path Conflict (Narrow Aisle Mutex)',
      desc: 'Two AMRs approach the single-lane central aisle (MC-NS-C) from opposite ends at the same time. Lamport mutual exclusion grants entry to the earlier logical clock while the peer safely holds outside.',
      highlight: 'No head-on deadlock: AMR-01 receives mutex lock #104, traverses, releases, then AMR-02 proceeds.'
    },
    obstacle: {
      label: 'SCENARIO C',
      title: 'Scenario C: Dynamic Obstacle & Replanning',
      desc: 'An unexpected obstacle drops onto AMR-01’s active path midway through transit. LiDAR triggers a safe hold and the planner dynamically computes a bypass route around the blockage.',
      highlight: 'Zero collision: blockage detection updates the local costmap and activates the alternate lower-corridor route.'
    }
  };

  const sim = {
    scenario: 'normal',
    running: true,
    speed: 1,
    clock: 0,
    bots: [],
    obstacle: null,
    mutexHolder: null,
    traces: []
  };

  function logTrace(text, kind = '') {
    const tStr = `t=${sim.clock.toFixed(1)}s`;
    sim.traces.unshift({ text: `[${tStr}] ${text}`, kind });
    if (sim.traces.length > 9) sim.traces.pop();
    renderSimUI();
  }

  function buildScenario(name) {
    sim.scenario = name;
    sim.clock = 0;
    sim.obstacle = null;
    sim.mutexHolder = null;
    sim.traces = [];

    if (name === 'normal') {
      sim.bots = [
        { id: 'AMR-01', color: '#22d3ee', battery: 94, speed: 68, state: 'EN_ROUTE_PICKUP', task: 'ORD-101', x: 90, y: 65, wpIdx: 0, path: [[90, 65], [240, 65], [240, 175], [640, 175], [640, 70]], hold: 0 },
        { id: 'AMR-02', color: '#10b981', battery: 88, speed: 62, state: 'EN_ROUTE_DROPOFF', task: 'ORD-102', x: 660, y: 390, wpIdx: 0, path: [[660, 390], [510, 390], [510, 290], [120, 290], [120, 390]], hold: 0 },
        { id: 'AMR-03', color: '#f59e0b', battery: 82, speed: 58, state: 'EN_ROUTE_PICKUP', task: 'ORD-103', x: 110, y: 390, wpIdx: 0, path: [[110, 390], [260, 390], [260, 290], [510, 290], [660, 175]], hold: 0 }
      ];
      logTrace('CBBA committed 3 tasks (Quorum 4/4 verified).', 'ok');
      logTrace('WHCA* published non-overlapping space-time routes.');
    } else if (name === 'conflict') {
      sim.bots = [
        { id: 'AMR-01', color: '#22d3ee', battery: 92, speed: 68, state: 'APPROACHING', task: 'ORD-201', x: 115, y: 230, wpIdx: 0, path: [[115, 230], [265, 230], [495, 230], [655, 230]], hold: 0, waitForMutex: true, mutexZone: [265, 495], hasMutex: false, lc: 104 },
        { id: 'AMR-02', color: '#f59e0b', battery: 85, speed: 68, state: 'APPROACHING', task: 'ORD-202', x: 650, y: 230, wpIdx: 0, path: [[650, 230], [495, 230], [265, 230], [105, 230]], hold: 0, waitForMutex: true, mutexZone: [265, 495], hasMutex: false, lc: 105 }
      ];
      logTrace('Shared aisle MC-NS-C detected ahead of both AMRs.', 'warn');
    } else if (name === 'obstacle') {
      sim.bots = [
        { id: 'AMR-01', color: '#22d3ee', battery: 90, speed: 70, state: 'EN_ROUTE_DROPOFF', task: 'ORD-301', x: 95, y: 175, wpIdx: 0, path: [[95, 175], [380, 175], [665, 175]], hold: 0, rerouted: false },
        { id: 'AMR-02', color: '#10b981', battery: 86, speed: 55, state: 'PATROLLING', task: 'STANDBY', x: 640, y: 390, wpIdx: 0, path: [[640, 390], [120, 390]], hold: 0 }
      ];
      sim.obstacle = { x: 400, y: 175, active: false };
      logTrace('AMR-01 cruising on nominal route through North corridor.', 'ok');
    }

    const s = SCENARIOS[name];
    document.getElementById('scen-title').textContent = s.title;
    document.getElementById('scen-desc').textContent = s.desc;
    document.getElementById('scen-highlight-text').textContent = s.highlight;
    document.querySelectorAll('.fo-scen-btn').forEach(b => b.classList.toggle('active', b.dataset.scenario === name));
    renderSimUI();
  }

  function stepSimulation(dt) {
    if (!sim.running) return;
    const sdt = dt * sim.speed;
    sim.clock += sdt;

    if (sim.scenario === 'obstacle' && sim.obstacle && !sim.obstacle.active && sim.clock >= 1.6) {
      sim.obstacle.active = true;
      logTrace('LiDAR detected dynamic obstacle at (400, 175)!', 'warn');
    }

    let allDone = true;
    sim.bots.forEach(bot => {
      if (bot.wpIdx >= bot.path.length) return;
      allDone = false;

      // Dynamic obstacle detection & replanning
      if (sim.scenario === 'obstacle' && bot.id === 'AMR-01' && sim.obstacle?.active && !bot.rerouted) {
        const dObs = Math.hypot(sim.obstacle.x - bot.x, sim.obstacle.y - bot.y);
        if (dObs < 95) {
          bot.rerouted = true;
          bot.state = 'REPLANNING';
          bot.path = [[bot.x, bot.y], [315, 175], [315, 290], [495, 290], [495, 175], [665, 175]];
          bot.wpIdx = 1;
          logTrace('SafetySupervisor brake -> WHCA* replanned bypass route!', 'ok');
          return;
        }
      }

      // Narrow aisle mutual exclusion check (Scenario B)
      if (sim.scenario === 'conflict' && bot.waitForMutex && !bot.hasMutex) {
        const nearEntry = bot.x >= 225 && bot.x <= 535;
        if (nearEntry) {
          if (!sim.mutexHolder) {
            sim.mutexHolder = bot.id;
            bot.hasMutex = true;
            bot.state = 'MUTEX_LOCKED';
            logTrace(`${bot.id} GRANTED mutex on MC-NS-C (Lamport #${bot.lc}).`, 'ok');
          } else if (sim.mutexHolder !== bot.id) {
            if (bot.state !== 'WAITING_MUTEX') {
              bot.state = 'WAITING_MUTEX';
              logTrace(`${bot.id} HOLDING outside aisle — yielding to ${sim.mutexHolder}.`, 'warn');
            }
            return;
          }
        }
      }

      // Release mutex once clear
      if (sim.scenario === 'conflict' && bot.hasMutex && (bot.x > 515 || bot.x < 245)) {
        bot.hasMutex = false;
        bot.waitForMutex = false;
        if (sim.mutexHolder === bot.id) sim.mutexHolder = null;
        bot.state = 'CLEAR_AISLE';
        logTrace(`${bot.id} RELEASED mutex on MC-NS-C.`, 'ok');
      }

      const [tx, ty] = bot.path[bot.wpIdx];
      const dx = tx - bot.x;
      const dy = ty - bot.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        bot.x = tx;
        bot.y = ty;
        bot.wpIdx++;
        if (bot.wpIdx >= bot.path.length) {
          bot.state = 'COMPLETED';
          logTrace(`${bot.id} completed ${bot.task}.`, 'ok');
        } else if (bot.state === 'REPLANNING') {
          bot.state = 'BYPASS_ACTIVE';
        }
      } else {
        const mv = Math.min(dist, bot.speed * sdt);
        bot.x += (dx / dist) * mv;
        bot.y += (dy / dist) * mv;
        if (bot.state === 'APPROACHING') bot.state = 'EN_ROUTE';
      }
      bot.battery = Math.max(15, bot.battery - sdt * 0.25);
    });

    if (allDone && sim.clock > 4) {
      // Auto-loop after short pause so demo stays alive
      setTimeout(() => { if (sim.running && sim.bots.every(b => b.wpIdx >= b.path.length)) buildScenario(sim.scenario); }, 900);
      sim.clock = 0;
    }
  }

  function renderSimUI() {
    const statusPill = document.getElementById('sim-status-pill');
    if (statusPill) {
      statusPill.textContent = `${sim.running ? 'RUNNING' : 'PAUSED'} · ${SCENARIOS[sim.scenario].label}`;
      statusPill.style.color = sim.running ? 'var(--fo-green)' : 'var(--fo-amber)';
    }
    const clock = document.getElementById('sim-clock');
    if (clock) clock.textContent = `t = ${sim.clock.toFixed(1)}s`;

    const botList = document.getElementById('sim-bot-list');
    if (botList) {
      botList.innerHTML = sim.bots.map(b => `
        <div class="fo-bot-row">
          <span class="fo-bot-dot" style="background:${b.color};"></span>
          <div>
            <strong>${b.id}</strong> <span class="fo-bot-meta">· ${b.task} · ${Math.round(b.battery)}%</span>
          </div>
          <span class="fo-bot-state">${b.state}</span>
        </div>
      `).join('');
    }

    const trace = document.getElementById('sim-trace-log');
    if (trace) {
      trace.innerHTML = sim.traces.map(tr => `<div class="fo-trace-item ${tr.kind}">${tr.text}</div>`).join('');
    }
  }

  function startDemoCanvas() {
    const canvas = document.getElementById('demoSimCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const racks = [
      { x: 140, y: 95, w: 130, h: 48 }, { x: 490, y: 95, w: 130, h: 48 },
      { x: 140, y: 318, w: 130, h: 48 }, { x: 490, y: 318, w: 130, h: 48 }
    ];

    let last = performance.now();
    let uiTick = 0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepSimulation(dt);
      uiTick += dt;
      if (uiTick > 0.25) { uiTick = 0; renderSimUI(); }

      const light = isLightTheme();
      ctx.fillStyle = light ? '#e6edf5' : '#08101c';
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = light ? 'rgba(71,85,105,0.14)' : 'rgba(56,189,248,0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Narrow corridor highlight in Scenario B
      if (sim.scenario === 'conflict') {
        ctx.fillStyle = sim.mutexHolder ? 'rgba(245,158,11,0.16)' : 'rgba(34,211,238,0.10)';
        ctx.strokeStyle = sim.mutexHolder ? '#f59e0b' : '#22d3ee';
        ctx.lineWidth = 2;
        ctx.fillRect(265, 198, 230, 64);
        ctx.strokeRect(265, 198, 230, 64);
        ctx.fillStyle = sim.mutexHolder ? '#f59e0b' : (light ? '#0369a1' : '#22d3ee');
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sim.mutexHolder ? `MUTEX HELD: ${sim.mutexHolder}` : 'SINGLE-LANE AISLE · MC-NS-C', 380, 189);
      }

      // Warehouse racks
      racks.forEach(r => {
        ctx.fillStyle = light ? '#cbd5e1' : '#16263a';
        ctx.strokeStyle = light ? '#64748b' : '#2b4564';
        ctx.lineWidth = 1.5;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(r.x + 2, r.y + 4, r.w - 4, 3);
        ctx.fillRect(r.x + 2, r.y + r.h - 7, r.w - 4, 3);
        ctx.fillStyle = light ? '#334155' : '#8fa3ba';
        ctx.font = '600 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STORAGE RACK', r.x + r.w / 2, r.y + r.h / 2 + 3);
      });

      // Dynamic obstacle (Scenario C)
      if (sim.obstacle?.active) {
        ctx.fillStyle = 'rgba(239,68,68,0.22)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.fillRect(sim.obstacle.x - 18, sim.obstacle.y - 18, 36, 36);
        ctx.strokeRect(sim.obstacle.x - 18, sim.obstacle.y - 18, 36, 36);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('OBSTACLE', sim.obstacle.x, sim.obstacle.y - 24);
      }

      // Draw paths + bots
      sim.bots.forEach(bot => {
        if (bot.path && bot.path.length > 1) {
          ctx.strokeStyle = bot.color + '88';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          bot.path.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();
          ctx.setLineDash([]);

          const goal = bot.path[bot.path.length - 1];
          ctx.fillStyle = bot.color;
          ctx.beginPath();
          ctx.arc(goal[0], goal[1], 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Robot halo & body
        ctx.fillStyle = bot.color + '30';
        ctx.beginPath();
        ctx.arc(bot.x, bot.y, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = bot.color;
        ctx.beginPath();
        ctx.arc(bot.x, bot.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = light ? '#0f172a' : '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = light ? '#0f172a' : '#fff';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${bot.id} (${bot.state})`, bot.x, bot.y - 16);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ==========================================================================
     5. BOOTSTRAP
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    // Workflow tabs
    renderStageDetail(1);
    document.querySelectorAll('.fo-stage').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.fo-stage').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderStageDetail(Number(btn.dataset.stage));
      });
    });

    // Guide steps
    renderGuidePreview(0);
    document.querySelectorAll('.fo-step').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.fo-step').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderGuidePreview(Number(btn.dataset.guide));
      });
    });

    // Interactive simulation controls
    buildScenario('normal');
    document.querySelectorAll('.fo-scen-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sim.running = true;
        buildScenario(btn.dataset.scenario);
      });
    });
    document.getElementById('sim-start')?.addEventListener('click', () => { sim.running = true; renderSimUI(); });
    document.getElementById('sim-pause')?.addEventListener('click', () => { sim.running = false; renderSimUI(); });
    document.getElementById('sim-reset')?.addEventListener('click', () => buildScenario(sim.scenario));
    document.querySelectorAll('.fo-spd-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sim.speed = Number(btn.dataset.spd) || 1;
        document.querySelectorAll('.fo-spd-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Hero "Watch Interactive Demo" jumps cleanly to #simulation & starts Scenario B (impressive conflict demo)
    document.getElementById('hero-watch-demo')?.addEventListener('click', () => {
      document.getElementById('simulation')?.scrollIntoView({ behavior: 'smooth' });
      sim.running = true;
      buildScenario('conflict');
    });

    startHeroCanvas();
    startDemoCanvas();
  });
})();

