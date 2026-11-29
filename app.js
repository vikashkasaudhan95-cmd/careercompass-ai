const CAREER_CATALOG = {
  "AI/ML Engineer": {
    summary: "Design, train, and deploy machine learning models and AI workflows.",
    keywords: ["ai", "artificial intelligence", "ml", "machine learning", "python", "math", "mathematics", "data", "problem solving"],
    coreSkills: ["Python", "Statistics & Linear Algebra", "Machine Learning", "Deep Learning / PyTorch", "Model Deployment & APIs"],
    projects: [
      {
        title: "Student Skill Gap & Career Predictor",
        level: "Beginner–Intermediate",
        stack: ["Python", "Pandas", "Scikit-learn", "FastAPI"],
        desc: "Train a classifier/recommender on student skill & role datasets and expose predictions via an API."
      },
      {
        title: "RAG Academic & Career Q&A Assistant",
        level: "Intermediate",
        stack: ["Python", "Embeddings", "Vector Search", "LLM API"],
        desc: "Build a retrieval-augmented assistant grounded in syllabus notes and job descriptions."
      }
    ],
    interview: [
      {
        q: "How do you handle overfitting when your training accuracy is high but validation accuracy drops?",
        tip: "Mention cross-validation, regularization (L1/L2/dropout), more diverse data, and feature selection."
      },
      {
        q: "Explain precision vs. recall using a real-world classification example.",
        tip: "Contrast false positives vs. false negatives clearly and tie metric choice to business cost."
      }
    ]
  },
  "Full Stack Developer": {
    summary: "Build end-to-end web applications across responsive frontends, APIs, and databases.",
    keywords: ["web", "frontend", "backend", "html", "css", "javascript", "react", "api", "database", "full stack"],
    coreSkills: ["HTML/CSS/JavaScript", "Frontend Framework (React)", "Backend & REST APIs", "Databases (SQL/NoSQL)", "Git & Deployment"],
    projects: [
      {
        title: "Cohort & Milestone Tracker Web App",
        level: "Beginner–Intermediate",
        stack: ["React / JS", "Node or Flask", "PostgreSQL / SQLite", "Git"],
        desc: "Create authenticated workspaces, weekly task checklists, and analytics charts."
      },
      {
        title: "Real-Time Project Collaboration Board",
        level: "Intermediate",
        stack: ["TypeScript/JS", "REST/WebSockets", "Database", "Docker"],
        desc: "Implement task boards, status filters, role permissions, and cloud deployment."
      }
    ],
    interview: [
      {
        q: "How does authentication (JWT/sessions) work securely between frontend and backend?",
        tip: "Cover token storage, HTTPS, expiration/refresh flow, and protection against XSS/CSRF."
      },
      {
        q: "When would you index a database column, and what is the trade-off?",
        tip: "Explain faster reads/lookups vs. slower writes and extra storage overhead."
      }
    ]
  },
  "Data Scientist": {
    summary: "Extract actionable insights from messy data using statistics, experimentation, and visualization.",
    keywords: ["data", "analytics", "statistics", "math", "python", "sql", "visualization", "research"],
    coreSkills: ["Python & Pandas", "SQL & Data Wrangling", "Statistics & A/B Testing", "Data Visualization", "Exploratory Data Analysis"],
    projects: [
      {
        title: "Tech Hiring & Skill Demand Analyzer",
        level: "Beginner",
        stack: ["Python", "SQL", "Pandas", "Plotly/Chart.js"],
        desc: "Clean real job/course datasets, uncover high-growth skill clusters, and publish an interactive report."
      },
      {
        title: "Retention & Funnel Drop-off Study",
        level: "Intermediate",
        stack: ["SQL", "Statistics", "Jupyter", "Dashboard"],
        desc: "Quantify cohort retention and test hypotheses on where users drop off."
      }
    ],
    interview: [
      {
        q: "How do you treat missing values before modeling or analyzing a dataset?",
        tip: "Check why data is missing (MCAR/MAR/MNAR) before imputing with median/group stats or dropping."
      }
    ]
  },
  "Cloud & DevOps Engineer": {
    summary: "Automate infrastructure, CI/CD pipelines, containers, and reliable cloud deployments.",
    keywords: ["cloud", "aws", "devops", "docker", "linux", "ci/cd", "automation", "networking"],
    coreSkills: ["Linux & Networking", "Git & CI/CD Pipelines", "Docker & Containers", "Cloud Core (IAM, VPC, Compute)", "Monitoring & IaC"],
    projects: [
      {
        title: "Automated CI/CD & Containerized App Pipeline",
        level: "Intermediate",
        stack: ["GitHub Actions", "Docker", "Linux", "Cloud VM"],
        desc: "Automate linting, tests, container builds, and zero-downtime deployment on every push."
      }
    ],
    interview: [
      {
        q: "What is the difference between a container image and a running container?",
        tip: "Explain immutable layered filesystem template vs. live isolated process instance."
      }
    ]
  }
};

const STORAGE_KEY = "careercompass_ai_state_v1";

function defaultState() {
  return {
    profile: {
      name: "Aarav Sharma",
      education: "B.Tech Computer Science, 2nd Year",
      interests: "Artificial Intelligence, Problem Solving, Data",
      currentSkills: "Python, Basic Mathematics",
      targetRole: "auto",
      weeklyHours: 10,
      timelineWeeks: 12,
      geminiKey: ""
    },
    selectedRole: "AI/ML Engineer",
    skillRatings: {
      "Python": 70,
      "Basic Mathematics": 65,
      "Statistics & Linear Algebra": 30,
      "Machine Learning": 15,
      "Model Deployment & APIs": 10
    },
    completedTasks: {},
    customAiBrief: "",
    chatHistory: [
      {
        sender: "ai",
        text: "Hi! I'm your AI Career Mentor. Update your profile on the left or ask me how to close your skill gaps, pick a portfolio project, or structure your study weeks."
      }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function parseList(str) {
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function scoreCareerPaths() {
  const interests = parseList(state.profile.interests).map((x) => x.toLowerCase());
  const skills = parseList(state.profile.currentSkills).map((x) => x.toLowerCase());
  const combined = [...interests, ...skills];

  return Object.entries(CAREER_CATALOG)
    .map(([role, cfg]) => {
      let hits = 0;
      cfg.keywords.forEach((kw) => {
        if (combined.some((item) => item.includes(kw) || kw.includes(item))) {
          hits += 1;
        }
      });
      const matchScore = Math.min(96, Math.max(48, 45 + hits * 11));
      return { role, matchScore, ...cfg };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

function ensureSkillRatingsForRole(role) {
  const cfg = CAREER_CATALOG[role] || CAREER_CATALOG["AI/ML Engineer"];
  const typedSkills = parseList(state.profile.currentSkills);

  typedSkills.forEach((sk) => {
    if (!(sk in state.skillRatings)) {
      state.skillRatings[sk] = 60;
    }
  });

  cfg.coreSkills.forEach((sk) => {
    if (!(sk in state.skillRatings)) {
      const matchedTyped = typedSkills.find(
        (t) => t.toLowerCase().includes(sk.toLowerCase().split(" ")[0]) || sk.toLowerCase().includes(t.toLowerCase())
      );
      state.skillRatings[sk] = matchedTyped ? 65 : 20;
    }
  });
}

function computeGapsForRole(role) {
  ensureSkillRatingsForRole(role);
  const cfg = CAREER_CATALOG[role] || CAREER_CATALOG["AI/ML Engineer"];
  const strengths = [];
  const gaps = [];

  Object.entries(state.skillRatings).forEach(([skill, rating]) => {
    if (rating >= 55) {
      strengths.push(`${skill} (${rating}%)`);
    }
  });

  cfg.coreSkills.forEach((coreSkill) => {
    const rating = state.skillRatings[coreSkill] ?? 20;
    if (rating < 55) {
      gaps.push(`${coreSkill} (${rating}%)`);
    }
  });

  if (strengths.length === 0) {
    parseList(state.profile.currentSkills).forEach((s) => strengths.push(s));
  }

  return { strengths, gaps };
}

function buildRoadmap(role, weeks, hoursPerWeek) {
  const cfg = CAREER_CATALOG[role] || CAREER_CATALOG["AI/ML Engineer"];
  const { gaps } = computeGapsForRole(role);
  const phasesCount = 4;
  const span = Math.max(1, Math.round(weeks / phasesCount));
  const phases = [];

  for (let i = 0; i < phasesCount; i++) {
    const startW = i * span + 1;
    const endW = i === phasesCount - 1 ? Math.max(startW, weeks) : Math.min(weeks, (i + 1) * span);
    const focusSkill = cfg.coreSkills[Math.min(i, cfg.coreSkills.length - 1)];
    const gapFocus = gaps[i] ? gaps[i].split(" (")[0] : focusSkill;

    const tasks = [
      `Study core concepts & practice ${gapFocus} (${hoursPerWeek} hrs/wk pace)`,
      `Complete 2 hands-on exercises / mini-drills on ${focusSkill}`,
      i === phasesCount - 1
        ? `Build, document, and demo an end-to-end ${role} capstone project`
        : `Log weekly progress & summarize key takeaways for ${role}`
    ];

    phases.push({
      id: `phase-${role}-${i}`,
      title: `Weeks ${startW}–${endW}: ${focusSkill}`,
      tasks: tasks.map((label, idx) => ({
        id: `${role}-${i}-${idx}`,
        label
      }))
    });
  }

  return phases;
}

function computeReadiness(phases) {
  const ratings = Object.values(state.skillRatings);
  const avgSkill = ratings.length
    ? ratings.reduce((a, b) => a + b, 0) / ratings.length
    : 30;

  const allTasks = phases.flatMap((p) => p.tasks);
  const doneCount = allTasks.filter((t) => !!state.completedTasks[t.id]).length;
  const taskPct = allTasks.length ? (doneCount / allTasks.length) * 100 : 0;

  return {
    score: Math.round(avgSkill * 0.65 + taskPct * 0.35),
    doneCount,
    totalTasks: allTasks.length,
    taskPct: Math.round(taskPct)
  };
}

function generateLocalAiBrief() {
  const role = state.selectedRole;
  const { strengths, gaps } = computeGapsForRole(role);
  const topGap = gaps[0] ? gaps[0].split(" (")[0] : "applied portfolio building";

  return (
    `For ${state.profile.name} (${state.profile.education}), targeting ${role} at ${state.profile.weeklyHours} hrs/week over ${state.profile.timelineWeeks} weeks: ` +
    `leverage your foundation in ${strengths.slice(0, 2).join(" and ") || "core problem solving"}, prioritize closing "${topGap}" first, ` +
    `and ship a documented project early so your learning stays tied to real outcomes.`
  );
}

async function callGeminiIfConfigured(promptText) {
  const key = (state.profile.geminiKey || "").trim();
  if (!key) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }]
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch {
    return null;
  }
}

function renderAll() {
  // Sync form inputs
  document.getElementById("studentName").value = state.profile.name;
  document.getElementById("education").value = state.profile.education;
  document.getElementById("interests").value = state.profile.interests;
  document.getElementById("currentSkills").value = state.profile.currentSkills;
  document.getElementById("targetRole").value = state.profile.targetRole;
  document.getElementById("weeklyHours").value = state.profile.weeklyHours;
  document.getElementById("timelineWeeks").value = state.profile.timelineWeeks;
  document.getElementById("geminiKey").value = state.profile.geminiKey;

  const paths = scoreCareerPaths();
  if (state.profile.targetRole !== "auto" && CAREER_CATALOG[state.profile.targetRole]) {
    state.selectedRole = state.profile.targetRole;
  } else if (!CAREER_CATALOG[state.selectedRole]) {
    state.selectedRole = paths[0].role;
  }

  const phases = buildRoadmap(
    state.selectedRole,
    Number(state.profile.timelineWeeks) || 12,
    Number(state.profile.weeklyHours) || 10
  );
  const readiness = computeReadiness(phases);

  document.getElementById("readinessScore").textContent = `${readiness.score}%`;

  // Banner
  document.getElementById("studentSummaryBanner").innerHTML = `
    <strong>${escapeHtml(state.profile.name)}</strong> • ${escapeHtml(state.profile.education)}<br/>
    <span class="muted">Active Path: <strong>${escapeHtml(state.selectedRole)}</strong> • Pace: ${state.profile.weeklyHours} hrs/wk for ${state.profile.timelineWeeks} weeks</span>
  `;

  // Career Paths Grid
  const pathsGrid = document.getElementById("careerPathsGrid");
  pathsGrid.innerHTML = paths
    .map(
      (p) => `
      <div class="card path-card ${p.role === state.selectedRole ? "selected" : ""}" data-role="${escapeHtml(p.role)}" style="cursor:pointer;">
        <div class="path-header">
          <strong>${escapeHtml(p.role)}</strong>
          <span class="match-tag">${p.matchScore}% Match</span>
        </div>
        <p class="muted">${escapeHtml(p.summary)}</p>
      </div>
    `
    )
    .join("");

  pathsGrid.querySelectorAll(".path-card").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedRole = el.dataset.role;
      state.customAiBrief = "";
      saveState();
      renderAll();
    });
  });

  // Strengths & Gaps
  const { strengths, gaps } = computeGapsForRole(state.selectedRole);
  document.getElementById("existingSkillsChips").innerHTML = strengths.length
    ? strengths.map((s) => `<span class="chip chip-good">${escapeHtml(s)}</span>`).join("")
    : `<span class="muted">Add skills in onboarding or skill assessment.</span>`;

  document.getElementById("skillGapsChips").innerHTML = gaps.length
    ? gaps.map((g) => `<span class="chip chip-gap">${escapeHtml(g)}</span>`).join("")
    : `<span class="chip chip-good">All core skills at strong level!</span>`;

  // AI Brief
  document.getElementById("aiSynthesisText").textContent =
    state.customAiBrief || generateLocalAiBrief();

  // Assessment Sliders
  const slidersContainer = document.getElementById("assessmentSliders");
  const skillKeys = Object.keys(state.skillRatings);
  slidersContainer.innerHTML = skillKeys
    .map(
      (sk) => `
      <div class="slider-item">
        <div class="slider-top">
          <span>${escapeHtml(sk)}</span>
          <span id="val-${cssSafe(sk)}">${state.skillRatings[sk]}%</span>
        </div>
        <input type="range" min="0" max="100" step="5" value="${state.skillRatings[sk]}" data-skill="${escapeHtml(sk)}" />
      </div>
    `
    )
    .join("");

  slidersContainer.querySelectorAll('input[type="range"]').forEach((slider) => {
    slider.addEventListener("input", (e) => {
      const sk = e.target.dataset.skill;
      const val = Number(e.target.value);
      state.skillRatings[sk] = val;
      document.getElementById(`val-${cssSafe(sk)}`).textContent = `${val}%`;
    });
    slider.addEventListener("change", () => {
      saveState();
      renderAll();
    });
  });

  // Roadmap
  document.getElementById("roadmapMeta").textContent =
    `Role: ${state.selectedRole} • ${state.profile.timelineWeeks} Weeks • ${state.profile.weeklyHours} Hours/Week`;
  document.getElementById("milestoneCounter").textContent =
    `${readiness.doneCount} / ${readiness.totalTasks} Milestones Done (${readiness.taskPct}%)`;
  document.getElementById("roadmapProgressBar").style.width = `${readiness.taskPct}%`;

  const roadmapContainer = document.getElementById("roadmapModules");
  roadmapContainer.innerHTML = phases
    .map(
      (phase) => `
      <div class="phase-card">
        <div class="phase-title">
          <strong>${escapeHtml(phase.title)}</strong>
        </div>
        ${phase.tasks
          .map((t) => {
            const checked = !!state.completedTasks[t.id];
            return `
              <label class="task-row">
                <input type="checkbox" data-task-id="${escapeHtml(t.id)}" ${checked ? "checked" : ""} />
                <span class="${checked ? "task-done" : ""}">${escapeHtml(t.label)}</span>
              </label>
            `;
          })
          .join("")}
      </div>
    `
    )
    .join("");

  roadmapContainer.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const tid = e.target.dataset.taskId;
      state.completedTasks[tid] = e.target.checked;
      saveState();
      renderAll();
    });
  });

  // Projects & Interview Prep
  const cfg = CAREER_CATALOG[state.selectedRole] || CAREER_CATALOG["AI/ML Engineer"];
  document.getElementById("projectsGrid").innerHTML = cfg.projects
    .map(
      (proj) => `
      <div class="card">
        <div class="path-header">
          <strong>${escapeHtml(proj.title)}</strong>
          <span class="badge">${escapeHtml(proj.level)}</span>
        </div>
        <p class="muted" style="margin: 6px 0 10px;">${escapeHtml(proj.desc)}</p>
        <div class="chips">
          ${proj.stack.map((st) => `<span class="chip chip-good">${escapeHtml(st)}</span>`).join("")}
        </div>
      </div>
    `
    )
    .join("");

  document.getElementById("interviewPrepList").innerHTML = cfg.interview
    .map(
      (item) => `
      <div class="card">
        <strong>Q: ${escapeHtml(item.q)}</strong>
        <p class="muted" style="margin-top: 6px;"><strong>Strong Answer Tip:</strong> ${escapeHtml(item.tip)}</p>
      </div>
    `
    )
    .join("");

  // Chat
  const chatBox = document.getElementById("chatMessages");
  chatBox.innerHTML = state.chatHistory
    .map((m) => `<div class="msg msg-${m.sender === "user" ? "user" : "ai"}">${escapeHtml(m.text)}</div>`)
    .join("");
  chatBox.scrollTop = chatBox.scrollHeight;
}

function generateMentorReply(question) {
  const role = state.selectedRole;
  const { gaps } = computeGapsForRole(role);
  const cfg = CAREER_CATALOG[role] || CAREER_CATALOG["AI/ML Engineer"];
  const topProj = cfg.projects[0];

  const q = question.toLowerCase();
  if (q.includes("project")) {
    return `For ${role}, start with "${topProj.title}" (${topProj.stack.join(", ")}). ${topProj.desc} Ship a working version with a clear README and demo video.`;
  }
  if (q.includes("interview")) {
    const first = cfg.interview[0];
    return `Practice this ${role} question:\n"${first.q}"\n\nHow to structure your answer: ${first.tip}`;
  }
  return `Focus this week on ${gaps[0] ? gaps[0].split(" (")[0] : cfg.coreSkills[0]} at ${state.profile.weeklyHours} hrs/week. Check off items in the Learning Roadmap tab as you complete them to raise your readiness score.`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function cssSafe(str) {
  return str.replace(/[^a-zA-Z0-9]/g, "_");
}

// Event Listeners
document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  state.profile = {
    name: document.getElementById("studentName").value.trim() || "Student",
    education: document.getElementById("education").value.trim(),
    interests: document.getElementById("interests").value.trim(),
    currentSkills: document.getElementById("currentSkills").value.trim(),
    targetRole: document.getElementById("targetRole").value,
    weeklyHours: Number(document.getElementById("weeklyHours").value) || 10,
    timelineWeeks: Number(document.getElementById("timelineWeeks").value) || 12,
    geminiKey: document.getElementById("geminiKey").value.trim()
  };

  if (state.profile.targetRole !== "auto") {
    state.selectedRole = state.profile.targetRole;
  } else {
    state.selectedRole = scoreCareerPaths()[0].role;
  }

  ensureSkillRatingsForRole(state.selectedRole);
  state.customAiBrief = "";
  saveState();
  renderAll();

  const liveBrief = await callGeminiIfConfigured(
    `Give a concise 3-sentence personalized career roadmap recommendation for ${state.profile.name} (${state.profile.education}) aiming for ${state.selectedRole} with skills ${state.profile.currentSkills}, ${state.profile.weeklyHours}h/week over ${state.profile.timelineWeeks} weeks.`
  );
  if (liveBrief) {
    state.customAiBrief = liveBrief;
    saveState();
    renderAll();
  }
});

document.getElementById("refreshAiBriefBtn").addEventListener("click", async () => {
  state.customAiBrief = "";
  const liveBrief = await callGeminiIfConfigured(
    `Give a concise 3-sentence career gap and action summary for a student pursuing ${state.selectedRole} with skills ${state.profile.currentSkills}.`
  );
  state.customAiBrief = liveBrief || generateLocalAiBrief();
  saveState();
  renderAll();
});

document.getElementById("saveAssessmentBtn").addEventListener("click", () => {
  saveState();
  renderAll();
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  renderAll();
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

document.querySelectorAll(".quick-prompts .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("chatInput").value = btn.dataset.prompt;
    document.getElementById("chatForm").dispatchEvent(new Event("submit"));
  });
});

document.getElementById("chatForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  state.chatHistory.push({ sender: "user", text });
  input.value = "";
  renderAll();

  const liveReply = await callGeminiIfConfigured(
    `You are an AI Career Mentor for a student (${state.profile.education}) targeting ${state.selectedRole}. Skills: ${state.profile.currentSkills}. User asks: ${text}`
  );
  const reply = liveReply || generateMentorReply(text);
  state.chatHistory.push({ sender: "ai", text: reply });
  saveState();
  renderAll();
});

renderAll();