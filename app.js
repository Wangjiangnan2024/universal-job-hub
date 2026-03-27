const STORAGE_KEY = "universal-job-hub-v2";

const defaultState = {
  profile: {
    name: "示例用户",
    headline: "供应链运营 / 数据分析 / 产品运营",
    education: "某大学｜某专业｜本科",
    city: "广州",
    summary: "具备项目推进、数据整理、调研分析和跨团队协作经验，能根据岗位要求快速重组经历表达。",
    skills: ["数据分析", "Excel", "项目推进", "市场调研", "沟通协作"],
    notes: "这里可以粘贴自我介绍、材料摘要、项目草稿、实习碎片信息。"
  },
  api: {
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "",
    systemPrompt: "你是一名求职顾问。请基于用户知识库和岗位JD，提炼关键词，匹配相关经历，并输出更适合简历的表述和简短的招聘者打招呼话术。请返回JSON。"
  },
  projects: [
    { title: "示例项目", role: "项目成员", action: "负责整理需求与项目资料", method: "拆分任务并协同推进关键节点", result: "支持项目按计划推进并完成展示输出", keywords: "项目推进,协同,整理,表达" }
  ],
  internships: [
    { company: "示例实习单位", role: "运营实习生", action: "负责数据整理和流程跟进", method: "按周汇总信息并支持团队沟通", result: "帮助团队更高效完成阶段性任务", keywords: "运营,数据整理,流程跟进,沟通" }
  ],
  awards: [
    { title: "示例获奖", type: "竞赛获奖", description: "体现分析、展示或项目能力", keywords: "竞赛,分析,展示" }
  ]
};

const roleDictionary = {
  "供应链运营": ["供应链", "物流", "库存", "履约", "采购", "计划", "运营"],
  "数据分析": ["数据", "分析", "excel", "sql", "报表", "指标", "洞察"],
  "产品运营": ["产品", "运营", "用户", "增长", "策略", "活动"],
  "市场策划": ["市场", "调研", "内容", "品牌", "策划", "传播"],
  "项目执行": ["项目", "推进", "执行", "协同", "沟通", "落地"]
};
const stopWords = new Set(["负责", "相关", "进行", "工作", "岗位", "职位", "要求", "职责", "优先", "能力", "具备", "经验"]);
const state = loadState();

const el = {
  heroPanel: document.getElementById("hero-panel"),
  heroStatus: document.getElementById("hero-status"),
  entryCount: document.getElementById("entry-count"),
  importStatus: document.getElementById("import-status"),
  apiStatus: document.getElementById("api-status"),
  apiBadge: document.getElementById("api-badge"),
  summaryText: document.getElementById("summary-text"),
  skillTags: document.getElementById("skill-tags"),
  importJson: document.getElementById("import-json"),
  importNotes: document.getElementById("import-notes"),
  exportJson: document.getElementById("export-json"),
  exportResume: document.getElementById("export-resume"),
  nameInput: document.getElementById("name-input"),
  headlineInput: document.getElementById("headline-input"),
  educationInput: document.getElementById("education-input"),
  cityInput: document.getElementById("city-input"),
  summaryInput: document.getElementById("summary-input"),
  skillsInput: document.getElementById("skills-input"),
  notesInput: document.getElementById("notes-input"),
  apiBaseUrl: document.getElementById("api-base-url"),
  apiKey: document.getElementById("api-key"),
  apiModel: document.getElementById("api-model"),
  apiSystemPrompt: document.getElementById("api-system-prompt"),
  saveApi: document.getElementById("save-api"),
  saveKnowledge: document.getElementById("save-knowledge"),
  resetKnowledge: document.getElementById("reset-knowledge"),
  projectList: document.getElementById("project-list"),
  internshipList: document.getElementById("internship-list"),
  awardList: document.getElementById("award-list"),
  companyInput: document.getElementById("company-input"),
  jobTitleInput: document.getElementById("job-title-input"),
  recruiterInput: document.getElementById("recruiter-input"),
  toneSelect: document.getElementById("tone-select"),
  jdInput: document.getElementById("jd-input"),
  analyzeRule: document.getElementById("analyze-rule"),
  analyzeAi: document.getElementById("analyze-ai"),
  fillDemoJd: document.getElementById("fill-demo-jd"),
  roleFit: document.getElementById("role-fit"),
  keywordTags: document.getElementById("keyword-tags"),
  matchList: document.getElementById("match-list"),
  jobLinks: document.getElementById("job-links"),
  resumeOutput: document.getElementById("resume-output"),
  greetingOutput: document.getElementById("greeting-output")
};

init();

function init() {
  bindPageNav();
  bindHeroMotion();
  bindEvents();
  renderAll();
  renderOutputs(runRuleAnalysis(""));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultState);
  try {
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      profile: { ...structuredClone(defaultState.profile), ...(parsed.profile || {}) },
      api: { ...structuredClone(defaultState.api), ...(parsed.api || {}) }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function bindPageNav() {
  document.querySelectorAll("[data-page-target]").forEach((button) => {
    button.addEventListener("click", () => showPage(button.dataset.pageTarget));
  });
}

function showPage(page) {
  document.querySelectorAll(".page-view").forEach((view) => view.classList.toggle("active", view.dataset.page === page));
  document.querySelectorAll(".nav-button").forEach((button) => button.classList.toggle("active", button.dataset.pageTarget === page));
}

function bindHeroMotion() {
  el.heroPanel?.addEventListener("mousemove", (event) => {
    const rect = el.heroPanel.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    el.heroPanel.style.setProperty("--mx", `${x}%`);
    el.heroPanel.style.setProperty("--my", `${y}%`);
  });
}

function bindEvents() {
  el.saveKnowledge.addEventListener("click", () => { readForm(); saveState(); renderAll(); alert("知识库已保存到浏览器本地。"); });
  el.resetKnowledge.addEventListener("click", () => { Object.assign(state, structuredClone(defaultState)); saveState(); renderAll(); renderOutputs(runRuleAnalysis("")); });
  el.saveApi.addEventListener("click", () => { readForm(); saveState(); renderApiStatus(); alert("API 配置已保存。"); });
  el.fillDemoJd.addEventListener("click", () => { el.jdInput.value = "招聘供应链运营实习生，负责协助供应链流程跟进、库存与履约数据整理、报表分析和跨部门沟通，要求具备良好的Excel能力、执行力、沟通能力，有物流、运营、调研或项目协同经历优先。"; });
  el.analyzeRule.addEventListener("click", () => { readForm(); saveState(); renderOutputs(runRuleAnalysis(el.jdInput.value)); showPage("outputs"); });
  el.analyzeAi.addEventListener("click", async () => {
    readForm();
    saveState();
    const base = runRuleAnalysis(el.jdInput.value);
    renderOutputs({ ...base, roleFit: "AI 分析中..." });
    try {
      const result = await runAiAnalysis(el.jdInput.value, base);
      renderOutputs(result);
      showPage("outputs");
    } catch (error) {
      alert(`AI 分析失败：${error.message}`);
      renderOutputs(base);
    }
  });
  el.importJson.addEventListener("change", handleImportJson);
  el.importNotes.addEventListener("change", handleImportNotes);
  el.exportJson.addEventListener("click", exportKnowledgeJson);
  el.exportResume.addEventListener("click", exportResumeMarkdown);
  document.querySelectorAll("[data-add]").forEach((button) => button.addEventListener("click", () => addEntry(button.dataset.add)));
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.getElementById(button.dataset.copy);
      await navigator.clipboard.writeText(target.value);
      button.textContent = "已复制";
      setTimeout(() => (button.textContent = "复制"), 1000);
    });
  });
  [el.companyInput, el.jobTitleInput, el.cityInput].forEach((node) => node.addEventListener("input", renderJobLinks));
}

function renderAll() {
  el.entryCount.textContent = String(state.projects.length + state.internships.length + state.awards.length);
  el.summaryText.textContent = state.profile.summary;
  el.skillTags.innerHTML = "";
  state.profile.skills.forEach((skill) => el.skillTags.appendChild(tag(skill)));
  el.nameInput.value = state.profile.name;
  el.headlineInput.value = state.profile.headline;
  el.educationInput.value = state.profile.education;
  el.cityInput.value = state.profile.city;
  el.summaryInput.value = state.profile.summary;
  el.skillsInput.value = state.profile.skills.join("，");
  el.notesInput.value = state.profile.notes;
  el.apiBaseUrl.value = state.api.baseUrl;
  el.apiKey.value = state.api.apiKey;
  el.apiModel.value = state.api.model;
  el.apiSystemPrompt.value = state.api.systemPrompt;
  el.heroStatus.textContent = state.profile.headline || "Static + AI";
  renderApiStatus();
  renderEntryList(el.projectList, state.projects, "project", [["title","项目名称"],["role","角色"],["action","做了什么"],["method","怎么做的"],["result","结果"],["keywords","关键词"]]);
  renderEntryList(el.internshipList, state.internships, "internship", [["company","单位"],["role","角色"],["action","做了什么"],["method","怎么做的"],["result","结果"],["keywords","关键词"]]);
  renderEntryList(el.awardList, state.awards, "award", [["title","标题"],["type","类型"],["description","说明"],["keywords","关键词"]]);
  renderJobLinks();
}

function renderApiStatus() {
  const ready = Boolean(state.api.baseUrl && state.api.apiKey && state.api.model);
  el.apiStatus.textContent = ready ? "已配置" : "未配置";
  el.apiBadge.textContent = ready ? "可调用" : "未配置";
  el.apiBadge.classList.toggle("ready", ready);
}

function renderEntryList(container, list, type, fields) {
  container.innerHTML = "";
  list.forEach((entry, index) => {
    const title = entry.title || entry.company || `Entry ${index + 1}`;
    const block = document.createElement("div");
    block.className = "entry-block";
    block.innerHTML = `
      <div class="entry-top">
        <span class="entry-title">${escapeHtml(title)}</span>
        <button class="danger-button" data-remove="${type}" data-index="${index}" type="button">删除</button>
      </div>
      ${fields.map(([key, label]) => fieldMarkup(type, index, key, label, entry[key] || "")).join("")}
    `;
    container.appendChild(block);
  });
  container.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => removeEntry(button.dataset.remove, Number(button.dataset.index))));
}

function fieldMarkup(type, index, key, label, value) {
  const useArea = value.length > 36 || ["action", "method", "result", "description", "keywords"].includes(key);
  if (useArea) return `<label>${label}</label><textarea data-type="${type}" data-index="${index}" data-key="${key}" rows="3">${escapeHtml(value)}</textarea>`;
  return `<label>${label}</label><input data-type="${type}" data-index="${index}" data-key="${key}" type="text" value="${escapeAttr(value)}" />`;
}

function readForm() {
  state.profile.name = el.nameInput.value.trim();
  state.profile.headline = el.headlineInput.value.trim();
  state.profile.education = el.educationInput.value.trim();
  state.profile.city = el.cityInput.value.trim();
  state.profile.summary = el.summaryInput.value.trim();
  state.profile.skills = splitList(el.skillsInput.value);
  state.profile.notes = el.notesInput.value.trim();
  state.api.baseUrl = el.apiBaseUrl.value.trim();
  state.api.apiKey = el.apiKey.value.trim();
  state.api.model = el.apiModel.value.trim();
  state.api.systemPrompt = el.apiSystemPrompt.value.trim();
  readDynamicList("project", state.projects);
  readDynamicList("internship", state.internships);
  readDynamicList("award", state.awards);
}

function readDynamicList(type, list) {
  list.forEach((item, index) => {
    document.querySelectorAll(`[data-type="${type}"][data-index="${index}"]`).forEach((field) => item[field.dataset.key] = field.value.trim());
  });
}

function addEntry(type) {
  if (type === "project") state.projects.push({ title: "新的项目", role: "", action: "", method: "", result: "", keywords: "" });
  if (type === "internship") state.internships.push({ company: "新的经历", role: "", action: "", method: "", result: "", keywords: "" });
  if (type === "award") state.awards.push({ title: "新的条目", type: "", description: "", keywords: "" });
  renderAll();
}

function removeEntry(type, index) {
  if (type === "project") state.projects.splice(index, 1);
  if (type === "internship") state.internships.splice(index, 1);
  if (type === "award") state.awards.splice(index, 1);
  renderAll();
}

function runRuleAnalysis(text) {
  const normalized = text.trim();
  const keywords = extractKeywords(normalized);
  const roleFit = detectRoleFit(keywords);
  const matches = rankMatches(keywords);
  return { roleFit: normalized ? roleFit : "等待分析", keywords, matches, resumeDraft: buildResumeDraft({ keywords, matches }), greetingDraft: buildGreetingDraft({ keywords, matches }) };
}

function extractKeywords(text) {
  if (!text) return [];
  const chunks = text.match(/[\u4e00-\u9fa5]{2,}|[A-Za-z]{2,}/g) || [];
  const score = new Map();
  chunks.forEach((chunk) => {
    const lower = chunk.toLowerCase();
    if (stopWords.has(chunk) || stopWords.has(lower)) return;
    score.set(chunk, (score.get(chunk) || 0) + 1);
  });
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([word]) => word);
}

function detectRoleFit(keywords) {
  const hits = Object.entries(roleDictionary).map(([role, words]) => ({ role, score: words.reduce((sum, word) => sum + Number(keywords.some((token) => token.includes(word) || word.includes(token))), 0) })).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
  return hits.length ? hits.map((item) => `${item.role}（${item.score}）`).join(" / ") : "暂未识别明确方向";
}

function rankMatches(keywords) {
  const pool = [...state.projects.map((item) => ({ ...item, kind: "项目", label: item.title })), ...state.internships.map((item) => ({ ...item, kind: "实习", label: item.company })), ...state.awards.map((item) => ({ ...item, kind: item.type || "经历", label: item.title }))];
  return pool.map((item) => {
    const blob = [item.label, item.role, item.action, item.method, item.result, item.description, item.keywords].join(",");
    const score = keywords.reduce((sum, token) => sum + Number(blob.includes(token)), 0);
    return { ...item, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
}

function buildResumeDraft({ keywords, matches }) {
  const company = el.companyInput.value.trim();
  const job = el.jobTitleInput.value.trim() || state.profile.headline;
  const keyText = keywords.length ? keywords.slice(0, 6).join("、") : "岗位关键词";
  const bullets = matches.length ? matches.map((item, index) => `${index + 1}. ${item.label}：${composeBullet(item)}`) : ["1. 当前知识库与该 JD 的直接命中较少，建议补充更具体的项目与实习信息。"];
  return [`# ${state.profile.name || "候选人"} - ${job}`, "", `目标公司：${company || "未填写"}`, `教育信息：${state.profile.education || "未填写"}`, `个人简介：${state.profile.summary}`, `核心技能：${state.profile.skills.join("、")}`, `岗位关键词：${keyText}`, "", "## 推荐经历表述", ...bullets].join("\n");
}

function buildGreetingDraft({ keywords, matches }) {
  const recruiter = el.recruiterInput.value.trim() || "您好";
  const company = el.companyInput.value.trim();
  const job = el.jobTitleInput.value.trim() || "相关岗位";
  const keyText = keywords.length ? keywords.slice(0, 5).join("、") : "岗位关键词";
  const tone = el.toneSelect.value;
  const first = matches[0];
  if (tone === "friendly") return [`${recruiter}，我想应聘${company ? `${company}的` : ""}${job}。`, `我看了岗位描述，感觉这个岗位比较看重${keyText}，而我在项目推进、数据整理和协同执行方面有一定积累。`, first ? `其中“${first.label}”这段经历和岗位需求比较贴近。` : "我也已经按岗位要求重新整理了简历。", "如果您方便的话，想向您投递简历并进一步沟通。"].join("\n");
  if (tone === "direct") return [`${recruiter}，我是${state.profile.name}，想投递${company ? `${company}的` : ""}${job}。`, `我的经历与${keyText}相关，已针对岗位整理简历。`, first ? `优先匹配经历：${first.label}。` : "期待进一步沟通。"].join("\n");
  return [`${recruiter}，我叫${state.profile.name}，目前希望应聘${company ? `${company}的` : ""}${job}。`, `我关注到岗位较看重${keyText}相关能力，而我在项目推进、调研分析、内容整理和协作执行方面有较多积累。`, first ? `例如“${first.label}”这段经历与岗位需求较为契合。` : "我已经按岗位要求重新梳理了经历内容。", "如方便的话，希望向您投递简历并进一步交流，非常感谢。"].join("\n");
}

function composeBullet(item) {
  const parts = [];
  if (item.action) parts.push(item.action);
  if (item.method) parts.push(`通过${item.method}`);
  if (item.result) parts.push(`最终${item.result}`);
  return parts.length ? parts.join("，") : (item.description || "建议补充更具体的经历细节。");
}

async function runAiAnalysis(jdText, ruleResult) {
  if (!state.api.baseUrl || !state.api.apiKey || !state.api.model) throw new Error("请先完整填写 API Base URL、API Key 和 Model。");
  const payload = {
    model: state.api.model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: state.api.systemPrompt },
      { role: "user", content: JSON.stringify({ profile: state.profile, projects: state.projects, internships: state.internships, awards: state.awards, company: el.companyInput.value.trim(), jobTitle: el.jobTitleInput.value.trim(), jd: jdText, ruleAnalysis: ruleResult, outputSchema: { roleFit: "string", keywords: ["string"], resumeDraft: "string", greetingDraft: "string", matches: [{ label: "string", kind: "string" }] } }) }
    ]
  };
  const response = await fetch(`${state.api.baseUrl.replace(/\/$/, "")}/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.api.apiKey}` }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("模型未返回内容。");
  const parsed = JSON.parse(content);
  return { roleFit: parsed.roleFit || ruleResult.roleFit, keywords: parsed.keywords || ruleResult.keywords, matches: parsed.matches || ruleResult.matches, resumeDraft: parsed.resumeDraft || ruleResult.resumeDraft, greetingDraft: parsed.greetingDraft || ruleResult.greetingDraft };
}

function renderOutputs(result) {
  el.roleFit.textContent = result.roleFit;
  el.keywordTags.innerHTML = "";
  result.keywords.forEach((word) => el.keywordTags.appendChild(tag(word)));
  el.matchList.innerHTML = "";
  if (result.matches.length) {
    result.matches.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.kind}｜${item.label}`;
      el.matchList.appendChild(li);
    });
  } else {
    const li = document.createElement("li");
    li.textContent = "暂无高匹配经历，建议补充知识库。";
    el.matchList.appendChild(li);
  }
  el.resumeOutput.value = result.resumeDraft;
  el.greetingOutput.value = result.greetingDraft;
  renderJobLinks();
}

function renderJobLinks() {
  const job = encodeURIComponent(el.jobTitleInput.value.trim() || state.profile.headline || "");
  const city = encodeURIComponent(el.cityInput.value.trim() || state.profile.city || "");
  const links = [
    { label: "BOSS 直聘", href: `https://www.zhipin.com/web/geek/job?query=${job}&city=${city}` },
    { label: "智联招聘", href: `https://sou.zhaopin.com/?jl=${city}&kw=${job}` },
    { label: "前程无忧", href: `https://we.51job.com/pc/search?keyword=${job}&jobarea=${city}` },
    { label: "拉勾", href: `https://www.lagou.com/wn/jobs?kd=${job}&city=${city}` }
  ];
  el.jobLinks.innerHTML = "";
  links.forEach((item) => {
    const a = document.createElement("a");
    a.className = "tag link-chip";
    a.href = item.href;
    a.target = "_blank";
    a.rel = "noreferrer";
    a.textContent = item.label;
    el.jobLinks.appendChild(a);
  });
}

async function handleImportJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  const parsed = JSON.parse(text);
  Object.assign(state, structuredClone(defaultState), parsed);
  saveState();
  el.importStatus.textContent = `已导入：${file.name}`;
  renderAll();
  renderOutputs(runRuleAnalysis(el.jdInput.value));
}

async function handleImportNotes(event) {
  const files = [...(event.target.files || [])];
  if (!files.length) return;
  const contents = await Promise.all(files.map(async (file) => `# ${file.name}\n${await file.text()}`));
  readForm();
  state.profile.notes = [state.profile.notes, ...contents].filter(Boolean).join("\n\n");
  saveState();
  renderAll();
  el.importStatus.textContent = `已追加 ${files.length} 份文本`;
}

function exportKnowledgeJson() {
  readForm();
  saveState();
  downloadFile("knowledge-base.json", JSON.stringify(state, null, 2), "application/json");
}

function exportResumeMarkdown() {
  readForm();
  const result = runRuleAnalysis(el.jdInput.value);
  downloadFile("tailored-resume.md", result.resumeDraft, "text/markdown");
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function splitList(text) { return text.split(/[，,\n]/).map((item) => item.trim()).filter(Boolean); }
function tag(text) { const span = document.createElement("span"); span.className = "tag"; span.textContent = text; return span; }
function escapeHtml(text) { return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;"); }
function escapeAttr(text) { return escapeHtml(text).replaceAll("'", "&#39;"); }
