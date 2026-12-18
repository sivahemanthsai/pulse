const axios = require("axios");

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "into", "using",
  "have", "will", "about", "what", "when", "where", "which", "how", "are", "was",
  "were", "been", "being", "can", "could", "should", "would", "task", "write",
  "create", "make", "include", "also", "then", "than", "them", "they", "their",
  "each", "all", "any", "not", "but", "you", "our", "out", "use", "one", "two",
  "give", "tell", "show", "please", "need", "want", "help", "explain", "check",
]);

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+#._\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function buildNgrams(words, n = 3) {
  if (words.length < n) return new Set(words);
  const grams = new Set();
  for (let i = 0; i <= words.length - n; i += 1) {
    grams.add(words.slice(i, i + n).join(" "));
  }
  return grams;
}

function computeSimilarity(textA = "", peerTexts = []) {
  const wordsA = tokenize(textA);
  if (wordsA.length < 4 || !peerTexts.length) return 0;

  const gramsA = buildNgrams(wordsA, 3);
  let maxSim = 0;

  for (const peer of peerTexts) {
    const wordsB = tokenize(peer);
    if (wordsB.length < 4) continue;
    const gramsB = buildNgrams(wordsB, 3);
    let intersection = 0;
    for (const g of gramsA) {
      if (gramsB.has(g)) intersection += 1;
    }
    const union = gramsA.size + gramsB.size - intersection;
    const jaccard = union > 0 ? (intersection / union) * 100 : 0;
    if (jaccard > maxSim) maxSim = jaccard;
  }

  return Math.round(maxSim * 10) / 10;
}

function analyzeSubmission({ task, content = "", fileName = "", peerContents = [] }) {
  const cleanContent = String(content || "").trim();
  const wordCount = cleanContent ? cleanContent.split(/\s+/).length : 0;
  const taskKeywords = Array.from(
    new Set(tokenize(`${task?.title || ""} ${task?.description || ""} ${task?.rubric || ""}`))
  );
  const contentTokens = new Set(tokenize(`${cleanContent} ${fileName}`));

  const matchedKeywords = taskKeywords.filter((kw) => contentTokens.has(kw));
  const keywordCoverage =
    taskKeywords.length > 0
      ? matchedKeywords.length / Math.min(taskKeywords.length, 8)
      : 0.5;

  const hasTechnicalSignals =
    /O\([^)]+\)|complexity|algorithm|diagram|normaliz|query|test|edge|time|space|result|output|table|schema|class|function|def |int |return|select |join |http|api/i.test(
      cleanContent
    );
  const hasFile = Boolean(fileName);

  let score = 42;
  score += Math.min(25, Math.round(keywordCoverage * 25));
  score += Math.min(18, Math.round(Math.min(wordCount, 60) * 0.3));
  if (hasTechnicalSignals) score += 8;
  if (hasFile) score += 7;

  if (!cleanContent && !hasFile) {
    score = 0;
  } else {
    score = Math.min(98, Math.max(48, score));
  }

  const similarityScore = computeSimilarity(cleanContent, peerContents);
  const strengths = [];
  const improvements = [];

  if (matchedKeywords.length >= 2) {
    strengths.push(`Covers key task concepts (${matchedKeywords.slice(0, 4).join(", ")}).`);
  } else {
    improvements.push("Reference core terms from the task prompt and rubric more explicitly.");
  }

  if (wordCount >= 18) {
    strengths.push("Provides structured explanation rather than a minimal stub.");
  } else if (cleanContent) {
    improvements.push("Expand your explanation with approach details, edge cases, or sample output.");
  }

  if (hasTechnicalSignals) {
    strengths.push("Includes analytical/technical reasoning (complexity, logic, or test metrics).");
  } else {
    improvements.push("Add time/space complexity, validation results, or architectural takeaways.");
  }

  if (hasFile) {
    strengths.push(`Attached supporting artifact (${fileName}).`);
  } else {
    improvements.push("Consider attaching source code, screenshots, or a PDF report.");
  }

  if (similarityScore >= 55) {
    improvements.push(
      `Notice: ${similarityScore}% textual overlap detected with peer submissions; ensure your write-up reflects your own reasoning.`
    );
  }

  const readinessLabel =
    score >= 85
      ? "Strong Submission"
      : score >= 70
      ? "Good — Minor Enhancements Possible"
      : "Needs More Detail";

  const feedback = [
    strengths[0] || "Submission received.",
    improvements[0] ? `Tip: ${improvements[0]}` : "Well-rounded deliverables.",
  ].join(" ");

  return {
    score,
    similarityScore,
    readinessLabel,
    feedback,
    strengths,
    improvements,
    keywordsMatched: matchedKeywords.slice(0, 6),
    wordCount,
  };
}

// ---------------- MULTI-PROVIDER FREE CLOUD LLM ----------------
async function callFreeCloudLLM({
  systemPrompt,
  userPrompt,
  history = [],
  customProvider = "",
  customApiKey = "",
  maxTokens = 600,
}) {
  const cleanHistory = (Array.isArray(history) ? history : [])
    .slice(-8)
    .filter((m) => m && m.text)
    .map((m) => ({
      role: m.sender === "user" ? "user" : "assistant",
      content: String(m.text),
    }));

  const groqKey =
    (customProvider === "groq" && customApiKey) || process.env.GROQ_API_KEY || "";
  const geminiKey =
    (customProvider === "gemini" && customApiKey) || process.env.GEMINI_API_KEY || "";
  const openrouterKey =
    (customProvider === "openrouter" && customApiKey) || process.env.OPENROUTER_API_KEY || "";
  const pollinationsKey =
    (customProvider === "pollinations" && customApiKey) || process.env.POLLINATIONS_API_KEY || "";

  // 1. Groq Free Tier
  if (groqKey) {
    try {
      const resp = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: systemPrompt },
            ...cleanHistory,
            { role: "user", content: userPrompt },
          ],
          temperature: 0.4,
          max_tokens: maxTokens,
        },
        {
          headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
          timeout: 12000,
        }
      );
      const reply = resp.data?.choices?.[0]?.message?.content?.trim();
      if (reply) return { reply, provider: "groq-llama-free" };
    } catch (err) {
      console.warn("Groq fallback:", err.message);
    }
  }

  // 2. Google Gemini Free Tier
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const contents = [
        ...cleanHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: userPrompt }] },
      ];
      const resp = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens },
        },
        { timeout: 12000 }
      );
      const reply = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (reply) return { reply, provider: "google-gemini-free" };
    } catch (err) {
      console.warn("Gemini fallback:", err.message);
    }
  }

  // 3. OpenRouter Free Models
  if (openrouterKey) {
    try {
      const resp = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct:free",
          messages: [
            { role: "system", content: systemPrompt },
            ...cleanHistory,
            { role: "user", content: userPrompt },
          ],
          max_tokens: maxTokens,
        },
        {
          headers: { Authorization: `Bearer ${openrouterKey}`, "Content-Type": "application/json" },
          timeout: 12000,
        }
      );
      const reply = resp.data?.choices?.[0]?.message?.content?.trim();
      if (reply) return { reply, provider: "openrouter-free" };
    } catch (err) {
      console.warn("OpenRouter fallback:", err.message);
    }
  }

  // 4. Pollinations API (keyed gen.pollinations.ai)
  if (pollinationsKey) {
    try {
      const resp = await axios.post(
        "https://gen.pollinations.ai/v1/chat/completions",
        {
          model: "openai/gpt-5.4-nano",
          messages: [
            { role: "system", content: systemPrompt },
            ...cleanHistory,
            { role: "user", content: userPrompt },
          ],
          max_tokens: maxTokens,
        },
        {
          headers: { Authorization: `Bearer ${pollinationsKey}`, "Content-Type": "application/json" },
          timeout: 12000,
        }
      );
      const reply = resp.data?.choices?.[0]?.message?.content?.trim();
      if (reply) return { reply, provider: "pollinations-free" };
    } catch (err) {
      console.warn("Pollinations fallback:", err.message);
    }
  }

  // 5. Optional Local Ollama (if OLLAMA_URL is configured)
  if (process.env.OLLAMA_URL) {
    try {
      const resp = await axios.post(
        `${process.env.OLLAMA_URL}/api/chat`,
        {
          model: process.env.OLLAMA_MODEL || "llama3.2:3b",
          stream: false,
          messages: [
            { role: "system", content: systemPrompt },
            ...cleanHistory,
            { role: "user", content: userPrompt },
          ],
        },
        { timeout: 15000 }
      );
      const reply = resp.data?.message?.content?.trim();
      if (reply) return { reply, provider: "ollama-local" };
    } catch (err) {
      console.warn("Ollama fallback:", err.message);
    }
  }

  return null;
}

// ---------------- DYNAMIC AI TASK GENERATOR ----------------
function buildDynamicLocalTaskDraft({ topic, category, priority }) {
  const cleanTopic = String(topic || "").trim() || `${category} Practical Lab`;
  const lower = cleanTopic.toLowerCase();
  const titleCase = cleanTopic.replace(/\b\w/g, (c) => c.toUpperCase());

  let focus = "implementation, testing, and technical analysis";
  let deliverables = [
    `Core problem solution covering ${cleanTopic}`,
    "Edge-case handling and sample input/output verification",
    "Brief architecture or complexity write-up (PDF or Markdown)",
  ];
  let rubric = "Technical Accuracy (45%), Edge Cases & Verification (30%), Clarity & Structure (25%)";

  if (/sql|dbms|normal|er |schema|postgres|mysql|query|join|index/.test(lower)) {
    focus = "relational modeling, normalization proofs, and executable SQL";
    deliverables = [
      `Entity-Relationship diagram and schema design for ${cleanTopic}`,
      "Step-by-step normalization justification (1NF -> 2NF -> 3NF/BCNF) or index trade-offs",
      "Executable SQL DDL + sample queries with expected outputs",
    ];
    rubric = "Schema & ER Design (35%), Normalization / Query Logic (40%), SQL Execution & Output (25%)";
  } else if (/api|rest|react|node|spring|java|web|auth|jwt|frontend|backend/.test(lower)) {
    focus = "API contract design, validation, security, and UI integration";
    deliverables = [
      `Working module implementing ${cleanTopic} with clean separation of concerns`,
      "Request/response payload examples and input/auth error handling",
      "Screenshots or test verification trace showing end-to-end execution",
    ];
    rubric = "Functional Completeness (45%), Validation & Error Handling (30%), Code & Docs (25%)";
  } else if (/os|schedul|deadlock|semaphore|thread|memory|paging|process/.test(lower)) {
    focus = "simulation, state tracing, and scheduling/resource metrics";
    deliverables = [
      `Programmatic or tabular simulation of ${cleanTopic} across at least 5 scenarios`,
      "Gantt chart / state transition trace and performance metrics (waiting/turnaround/throughput)",
      "Comparative observations on starvation, overhead, or fairness",
    ];
    rubric = "Algorithm Simulation (50%), Gantt / Metric Accuracy (30%), Comparative Insights (20%)";
  } else if (/network|tcp|udp|ip|subnet|arp|dns|http|routing|osi/.test(lower)) {
    focus = "protocol flow analysis, addressing math, and packet tracing";
    deliverables = [
      `Step-by-step protocol or calculation breakdown for ${cleanTopic}`,
      "Packet/frame flow diagram showing source, destination, and header fields",
      "Verification answers for boundary/failure scenarios",
    ];
    rubric = "Calculation / Protocol Accuracy (55%), Diagram & Trace (25%), Justification (20%)";
  } else if (/tree|graph|dp|dynamic|sort|search|stack|queue|linked|heap|hash|algo/.test(lower)) {
    focus = "optimal algorithmic design, complexity proof, and boundary tests";
    deliverables = [
      `Clean, modular implementation of ${cleanTopic}`,
      "Time and space complexity derivation (best, average, worst case)",
      "Unit test cases covering empty, single-element, and large inputs",
    ];
    rubric = "Correctness & Edge Cases (45%), Time/Space Complexity Proof (30%), Code Quality (25%)";
  }

  return {
    title: `${titleCase} — ${category} Task`,
    description: `Objective: Complete a practical assignment focused on ${focus} for "${cleanTopic}".\n\nDeliverables:\n1. ${deliverables[0]}\n2. ${deliverables[1]}\n3. ${deliverables[2]}\n\nSubmission Note: Upload your solution file or detailed notes before the deadline to record verified attendance.`,
    category,
    priority,
    rubric,
    max_score: 20,
    suggestedDueDays: priority === "High" ? 3 : 5,
    provider: "pulsetask-smart-ai",
  };
}

async function generateTaskDraft({
  topic = "",
  category = "Database Systems",
  priority = "Normal",
  customProvider = "",
  customApiKey = "",
}) {
  const cleanTopic = String(topic || "").trim() || `${category} assignment`;

  const systemPrompt =
    "You are an academic curriculum designer. Return ONLY valid JSON (no markdown fences) with keys: title (string), description (string with clear objective and 3 numbered deliverables), rubric (string with percentage weights summing to 100%), max_score (integer, default 20), suggestedDueDays (integer 2-7).";
  const userPrompt = `Create a college coursework assignment for subject "${category}" on the topic: "${cleanTopic}" with priority "${priority}".`;

  const cloud = await callFreeCloudLLM({
    systemPrompt,
    userPrompt,
    customProvider,
    customApiKey,
    maxTokens: 500,
  });

  if (cloud?.reply) {
    try {
      const cleaned = cloud.reply.replace(/```json|```/gi, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.title && parsed.description) {
        return {
          title: String(parsed.title),
          description: String(parsed.description),
          category,
          priority,
          rubric: String(parsed.rubric || "Accuracy (50%), Analysis (30%), Clarity (20%)"),
          max_score: Number(parsed.max_score) || 20,
          suggestedDueDays: Number(parsed.suggestedDueDays) || 4,
          provider: cloud.provider,
        };
      }
    } catch {
      // Fallback cleanly if model returned non-JSON text
      return {
        title: cleanTopic.replace(/\b\w/g, (c) => c.toUpperCase()),
        description: cloud.reply,
        category,
        priority,
        rubric: "Correctness & Depth (50%), Verification & Examples (30%), Clarity (20%)",
        max_score: 20,
        suggestedDueDays: priority === "High" ? 3 : 5,
        provider: cloud.provider,
      };
    }
  }

  return buildDynamicLocalTaskDraft({ topic: cleanTopic, category, priority });
}

// ---------------- DYNAMIC LIVE-DATA LOCAL CHAT ENGINE ----------------
function buildLocalChatReply({ message, role, userName, context }) {
  const raw = String(message || "").trim();
  const q = raw.toLowerCase();

  if (role === "faculty") {
    const {
      totalTasks = 0,
      totalStudents = 0,
      totalSubmissions = 0,
      pendingReviewCount = 0,
      overallAttendanceRate = 0,
      atRiskStudents = [],
      studentMatrix = [],
      taskBreakdown = [],
      subjectPerformance = [],
      submissions = [],
    } = context || {};

    // 1. Specific student lookup by name or ID
    const matchedStudent = studentMatrix.find(
      (s) =>
        q.includes(s.name.toLowerCase()) ||
        q.includes(s.name.split(" ")[0].toLowerCase()) ||
        q.includes(s.id_number.toLowerCase())
    );
    if (matchedStudent && (q.includes("student") || q.includes(matchedStudent.name.split(" ")[0].toLowerCase()) || q.includes(matchedStudent.id_number.toLowerCase()))) {
      const stuSubs = submissions.filter((s) => Number(s.student_id) === Number(matchedStudent.id));
      return `**Student Snapshot — ${matchedStudent.name} (${matchedStudent.id_number}):**\n• **Overall Attendance:** ${matchedStudent.attendancePercentage}% (**${matchedStudent.riskLevel}**)\n• **Tasks Submitted:** ${matchedStudent.submittedCount}/${matchedStudent.totalTasks} (${matchedStudent.onTimeCount} on time, ${matchedStudent.lateCount} late)\n• **Streak:** ${matchedStudent.streak} task(s) | **Avg AI Score:** ${matchedStudent.avgAiScore ?? "—"}\n• **Recent Submissions:** ${stuSubs.length ? stuSubs.slice(0, 3).map((x) => `${x.task_title} (${x.status})`).join(", ") : "None yet"}`;
    }

    // 2. Specific subject lookup
    const matchedSubject = subjectPerformance.find(
      (sb) => q.includes(sb.name.toLowerCase()) || q.includes(sb.code.toLowerCase())
    );
    if (matchedSubject) {
      return `**Subject Report — ${matchedSubject.name} (${matchedSubject.code}):**\n• **Attendance Rate:** ${matchedSubject.attendanceRate}% (**${matchedSubject.status}**)\n• **Submissions:** ${matchedSubject.submittedCount}/${matchedSubject.expectedCount} (${matchedSubject.onTime} on time, ${matchedSubject.late} late, ${matchedSubject.missing} missing)\n• **Average Graded Marks:** ${matchedSubject.avgMarks || "Not graded yet"}`;
    }

    // 3. Specific task lookup
    const matchedTask = taskBreakdown.find(
      (t) =>
        q.includes(t.title.toLowerCase()) ||
        tokenize(t.title).some((kw) => kw.length > 4 && q.includes(kw))
    );
    if (matchedTask && !q.includes("lowest") && !q.includes("all")) {
      return `**Task Details — ${matchedTask.title}:**\n• **Subject:** ${matchedTask.category} | **Status:** ${matchedTask.status} | **Priority:** ${matchedTask.priority}\n• **Submissions:** ${matchedTask.presentCount}/${totalStudents} (**${matchedTask.attendanceRate}%**) — ${matchedTask.onTimeCount} on time, ${matchedTask.lateCount} late\n• **Avg AI Quality Score:** ${matchedTask.avgAiScore || "—"}/100\n• **Due Date:** ${new Date(matchedTask.due_date).toLocaleString()}`;
    }

    // 4. Risk / Low attendance
    if (/risk|below|low|absent|warn|75|shortage/.test(q)) {
      if (!atRiskStudents.length) {
        return `All **${totalStudents} students** are currently at or above 75% attendance! Class average is **${overallAttendanceRate}%**.`;
      }
      const list = atRiskStudents
        .map(
          (s) =>
            `• **${s.name}** (${s.id_number}) — **${s.attendancePercentage}%** (${s.submittedCount}/${totalTasks} tasks)`
        )
        .join("\n");
      return `Found **${atRiskStudents.length} at-risk student(s)** below 75%:\n${list}\n\n**Next Step:** Send an early warning notice or review their records in the Attendance Register.`;
    }

    // 5. Pending reviews / grading / similarity / late
    if (/grade|review|pending|late|similar|plagiar|queue|submi/.test(q)) {
      const pending = submissions.filter((s) => s.faculty_score == null);
      const highSim = submissions.filter((s) => (s.similarity_score || 0) >= 40);
      const lateSubs = submissions.filter((s) => s.is_late);
      return `**Submission & Grading Queue (${totalSubmissions} total):**\n• **Awaiting Your Marks:** ${pendingReviewCount} submission(s)${pending.length ? ` — e.g. ${pending.slice(0, 3).map((p) => `${p.student_name} (${p.task_title})`).join(", ")}` : ""}\n• **Late Uploads:** ${lateSubs.length}\n• **Similarity Flags (>=40%):** ${highSim.length}${highSim.length ? ` (${highSim.map((h) => h.student_name).join(", ")})` : ""}`;
    }

    // 6. Announcement / reminder draft
    if (/remind|announce|message|email|draft|notice/.test(q)) {
      const upcoming = taskBreakdown.find((t) => new Date(t.due_date) > new Date()) || taskBreakdown[0];
      return `**Draft Class Notice:**\n> **Subject:** Reminder — ${upcoming ? upcoming.title : "Upcoming Coursework"}\n> Dear Students, please submit **${upcoming ? upcoming.title : "your pending tasks"}** before ${upcoming ? new Date(upcoming.due_date).toLocaleString() : "the deadline"}. Submitting on time verifies your class attendance. ${atRiskStudents.length ? `Students currently below 75% (${atRiskStudents.length}) are encouraged to complete pending work immediately.` : ""}\n> — ${userName || "Faculty"}`;
    }

    // 7. Task performance / lowest / highest / summary
    if (/lowest|highest|best|worst|rate|summary|overview|analytics|class/.test(q)) {
      const sortedTasks = [...taskBreakdown].sort((a, b) => a.attendanceRate - b.attendanceRate);
      const sortedStudents = [...studentMatrix].sort((a, b) => b.attendancePercentage - a.attendancePercentage);
      const lowest = sortedTasks[0];
      const highest = sortedTasks[sortedTasks.length - 1];
      const topStu = sortedStudents[0];
      return `**Live Class Analytics Summary:**\n• **Class Attendance:** ${overallAttendanceRate}% across **${totalStudents} students** and **${totalTasks} active tasks**\n• **Top Student:** ${topStu ? `${topStu.name} (${topStu.attendancePercentage}%)` : "—"}\n• **Highest Task Rate:** ${highest ? `${highest.title} (${highest.attendanceRate}%)` : "—"}\n• **Lowest Task Rate:** ${lowest ? `${lowest.title} (${lowest.attendanceRate}%)` : "—"}\n• **Pending Reviews:** ${pendingReviewCount} | **At-Risk (<75%):** ${atRiskStudents.length}`;
    }

    return `Hello **${userName || "Professor"}**! Live workspace status:\n• **Students:** ${totalStudents} | **Active Tasks:** ${totalTasks} | **Class Attendance:** ${overallAttendanceRate}%\n• **Pending Reviews:** ${pendingReviewCount} | **At-Risk (<75%):** ${atRiskStudents.length}\n\nYou can ask me about **any specific student** (e.g. *"How is ${studentMatrix[0]?.name || "Aarav"} doing?"*), **any subject** (*"Check Database Systems"*), **grading queue**, **at-risk students**, or **connect a free Gemini/Groq API key** via the gear icon above for open-ended AI answers.`;
  }

  // ---------------- STUDENT ROLE ----------------
  const {
    attendancePercentage = 0,
    submittedCount = 0,
    totalTasks = 0,
    totalSessions = 0,
    sessionsPresent = 0,
    onTimeCount = 0,
    streak = 0,
    avgAiScore = 0,
    pendingTasks = [],
    overdueTasks = [],
    allTasks = [],
    submissions = [],
    subjectWise = [],
    riskLevel = "Safe",
  } = context || {};

  // 1. Target percentage calculator (matches 75%, 80%, 85%, 90%, etc.)
  const pctMatch = q.match(/(\d{2})\s*%?/);
  if (/attendance|percent|reach|need|target|safe|75|80|85|90/.test(q)) {
    const target = pctMatch ? Math.min(99, Math.max(50, Number(pctMatch[1]))) : 85;
    const baseTotal = totalSessions || totalTasks || 1;
    const basePresent = totalSessions ? sessionsPresent : submittedCount;
    const needed =
      target >= 100
        ? 0
        : Math.max(0, Math.ceil((target * baseTotal - 100 * basePresent) / (100 - target)));

    return `**Your Live Attendance Breakdown, ${userName || "Student"}:**\n• **Current Attendance:** **${attendancePercentage}%** (${basePresent}/${baseTotal} checkpoints) — Tier: **${riskLevel}**\n• **Tasks Completed:** ${submittedCount}/${totalTasks} (${onTimeCount} on time) | **Streak:** ${streak}\n• **To reach ${target}%:** ${
      attendancePercentage >= target
        ? `You are already above **${target}%**!`
        : `Attend/complete the next **${needed} consecutive session(s)/task(s)** without missing any.`
    }`;
  }

  // 2. Specific task help / explain / steps (check before subject so full task titles match first)
  const matchedTask = allTasks.find(
    (t) =>
      q.includes(t.title.toLowerCase()) ||
      tokenize(t.title).filter((kw) => kw.length > 4 && q.includes(kw)).length >= 2
  );
  if (matchedTask) {
    return `**Guide for "${matchedTask.title}" (${matchedTask.category}):**\n• **Due:** ${new Date(matchedTask.due_date).toLocaleString()} | **Status:** ${matchedTask.submitted ? "Submitted" : "Pending"}\n• **Task Prompt:** ${matchedTask.description || "Check task details."}\n• **Rubric:** ${matchedTask.rubric || "Focus on accuracy, clarity, and examples."}\n\n**Recommended Checklist:**\n1. Address each point in the task description.\n2. Include complexity/analysis or diagrams where relevant.\n3. Run **AI Pre-Submit Coach** before submitting!`;
  }

  // 3. Specific subject query
  const matchedSubject = subjectWise.find(
    (sb) => q.includes(sb.name.toLowerCase()) || q.includes(sb.code.toLowerCase())
  );
  if (matchedSubject) {
    return `**${matchedSubject.name} (${matchedSubject.code}):**\n• **Attendance:** ${matchedSubject.percentage}% (${matchedSubject.present}/${matchedSubject.total}) — **${matchedSubject.status}**\n• **Faculty:** ${matchedSubject.facultyName}`;
  }

  // 4. Marks / grades / feedback query
  if (/mark|grade|score|feedback|review|result/.test(q)) {
    if (!submissions.length) {
      return `You haven't submitted any tasks yet. Open **My Tasks** to submit your first assignment!`;
    }
    const list = submissions
      .slice(0, 5)
      .map(
        (s) =>
          `• **${s.task_title}** — ${
            s.faculty_score != null ? `Marks: **${s.faculty_score}/${s.max_score || 20}**` : "Awaiting faculty marks"
          } | AI Score: **${s.ai_score ?? "--"}/100**${s.faculty_remark ? ` ("${s.faculty_remark}")` : ""}`
      )
      .join("\n");
    return `**Your Submission Grades & Feedback (Avg AI Score: ${avgAiScore || "—"}/100):**\n${list}`;
  }

  // 5. Pending / deadlines / study plan
  if (/due|pending|overdue|plan|next|study|todo|schedule|what/.test(q)) {
    if (!pendingTasks.length) {
      return `You have **0 pending tasks** right now—everything assigned has been submitted!`;
    }
    const items = pendingTasks
      .slice(0, 5)
      .map((t, idx) => {
        const hrs = Math.round((new Date(t.due_date) - new Date()) / 36e5);
        const timing = hrs < 0 ? `Overdue by ${Math.abs(hrs)}h` : `Due in ${hrs}h`;
        return `${idx + 1}. **${t.title}** (${t.category} · ${t.priority} · ${timing})`;
      })
      .join("\n");
    return `**Priority Study Plan (${overdueTasks.length} overdue, ${pendingTasks.length} pending):**\n${items}\n\n**Tip:** Open any task above and click **AI Pre-Submit Coach** to preview your score before submitting.`;
  }

  return `Hi **${userName || "there"}**! Here is your live snapshot:\n• **Attendance:** ${attendancePercentage}% | **Completed:** ${submittedCount}/${totalTasks} tasks | **Avg AI Score:** ${avgAiScore || "—"}/100\n• **Pending:** ${pendingTasks.length} (${overdueTasks.length} overdue)\n\nAsk me about **your grades**, **any subject** (e.g. *"Check Database Systems"*), **how to reach 85% attendance**, **a specific task**, or add a **free Gemini/Groq API key** via the gear icon for full open-ended Q&A!`;
}

async function generateChatResponse({
  message,
  history = [],
  role,
  userName,
  context,
  customProvider = "",
  customApiKey = "",
}) {
  const systemPrompt = `You are PulseTask AI, an expert academic & attendance copilot inside a Student Task & Attendance PWA. The user is a ${role} named "${userName}". Answer their question directly and helpfully. When referencing their attendance, tasks, grades, or students, use ONLY the live JSON context below (never invent fake numbers). For general study/coding/concept questions, answer thoroughly and concisely.\n\nLIVE CONTEXT JSON:\n${JSON.stringify(
    context
  ).slice(0, 11000)}`;

  const cloudResult = await callFreeCloudLLM({
    systemPrompt,
    userPrompt: message,
    history,
    customProvider,
    customApiKey,
    maxTokens: 650,
  });

  if (cloudResult) {
    return cloudResult;
  }

  return {
    reply: buildLocalChatReply({ message, role, userName, context }),
    provider: "pulsetask-smart-ai",
  };
}

// ---------------- DYNAMIC AI ANALYTICS INSIGHTS ----------------
async function generateAnalyticsInsights({
  facultyAnalytics,
  customProvider = "",
  customApiKey = "",
}) {
  const {
    summary = {},
    subjectPerformance = [],
    taskBreakdown = [],
    atRiskStudents = [],
    studentMatrix = [],
  } = facultyAnalytics || {};

  const insights = [];

  if (atRiskStudents.length > 0) {
    insights.push({
      severity: "warning",
      title: `${atRiskStudents.length} student(s) below 75% attendance`,
      detail: `${atRiskStudents.slice(0, 4).map((s) => `${s.name} (${s.attendancePercentage}%)`).join(", ")} require immediate follow-up before internal assessments.`,
    });
  } else {
    insights.push({
      severity: "success",
      title: "100% of students above 75% threshold",
      detail: `Class attendance stands at ${summary.overallAttendanceRate || 0}% across ${summary.totalStudents || 0} students.`,
    });
  }

  const lowSubject = [...subjectPerformance]
    .filter((s) => s.status !== "No Data")
    .sort((a, b) => a.attendanceRate - b.attendanceRate)[0];
  if (lowSubject) {
    insights.push({
      severity: lowSubject.attendanceRate < 75 ? "error" : "info",
      title: `Subject spotlight: ${lowSubject.name} (${lowSubject.attendanceRate}%)`,
      detail: `${lowSubject.submittedCount}/${lowSubject.expectedCount} task submissions recorded (${lowSubject.late} late, ${lowSubject.missing} missing).`,
    });
  }

  // Check deadline clustering (tasks due within 48h of each other)
  const upcoming = [...taskBreakdown]
    .filter((t) => new Date(t.due_date) >= new Date())
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
  let clustered = false;
  for (let i = 1; i < upcoming.length; i += 1) {
    const diffHrs = Math.abs(new Date(upcoming[i].due_date) - new Date(upcoming[i - 1].due_date)) / 36e5;
    if (diffHrs <= 48) {
      clustered = true;
      insights.push({
        severity: "warning",
        title: "Upcoming deadline cluster detected",
        detail: `"${upcoming[i - 1].title}" and "${upcoming[i].title}" are due within ${Math.round(diffHrs)}h of each other. Spacing deadlines can cut late uploads.`,
      });
      break;
    }
  }
  if (!clustered && summary.pendingReviewCount > 0) {
    insights.push({
      severity: "info",
      title: `${summary.pendingReviewCount} submission(s) awaiting review`,
      detail: `Average AI quality score on current submissions is ${summary.avgClassAiScore || 0}/100.`,
    });
  }

  // Optional LLM executive summary when free key is configured
  let aiNarrative = null;
  let provider = "pulsetask-smart-ai";
  const cloud = await callFreeCloudLLM({
    systemPrompt:
      "You are an academic analytics advisor. Give a concise 3-bullet executive summary with actionable recommendations based strictly on the provided class metrics.",
    userPrompt: `Summarize this class data: ${JSON.stringify({
      summary,
      atRiskStudents: atRiskStudents.map((s) => ({ name: s.name, pct: s.attendancePercentage })),
      subjectPerformance: subjectPerformance.map((s) => ({ name: s.name, rate: s.attendanceRate, late: s.late })),
      topStudents: [...studentMatrix]
        .sort((a, b) => b.attendancePercentage - a.attendancePercentage)
        .slice(0, 2)
        .map((s) => ({ name: s.name, pct: s.attendancePercentage })),
    })}`,
    customProvider,
    customApiKey,
    maxTokens: 350,
  });

  if (cloud?.reply) {
    aiNarrative = cloud.reply;
    provider = cloud.provider;
  }

  return { insights, aiNarrative, provider };
}

module.exports = {
  analyzeSubmission,
  computeSimilarity,
  generateTaskDraft,
  generateChatResponse,
  generateAnalyticsInsights,
};
