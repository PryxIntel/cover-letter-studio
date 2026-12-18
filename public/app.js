(() => {
  const STORAGE_KEY = 'cover_letter_generator_v2';
  const GEMINI_KEY_STORAGE = 'cover_letter_gemini_key';

  const DEFAULT_DATA = {
    template: 'template1', // 'template1'..'template5'

    // Profile / Header (Generic sample defaults; personal defaults load from /api/defaults)
    name: 'YOUR NAME',
    signerName: 'Your Name',
    location: 'City, Country',
    phone: '+1 (555) 010-2030',
    email: 'you@example.com',
    portfolioLabel: 'Portfolio',
    portfolioUrl: '',
    githubLabel: 'GitHub',
    githubUrl: '',

    // Signature
    signatureMode: 'cursive', // 'upload' | 'draw' | 'cursive' | 'none'
    uploadedSignature: '',
    uploadedSignatureRaw: '',
    drawnSignature: '',
    cleanSigBg: true,

    // Letter Content
    date: 'December 18, 2026',
    recipientName: 'Hiring Team',
    company: 'Target Company',
    subject: 'Subject: Application for Software Engineering Intern',
    salutation: 'Dear Hiring Team,',
    closing: 'Sincerely,',
    filename: 'Cover_Letter',
    body: [
      'I am writing to express my strong interest in the **Software Engineering Intern** position at Target Company. With a solid foundation in computer science fundamentals, full-stack development, and collaborative engineering, I am eager to contribute to your team.',
      'In my recent projects, I designed and built scalable web applications using **Python**, **JavaScript**, **SQL**, and **RESTful APIs**. Alongside writing clean, maintainable code, I handled requirements analysis, structured documentation, functional testing, and code reviews to ensure high reliability.',
      'I also enjoy turning complex technical challenges into clear, organized, and actionable solutions. Whether automating workflows or collaborating across student and engineering teams, I focus on clear communication, ownership, and timely delivery.',
      'Thank you for considering my application. I would welcome the opportunity to discuss how my skills and enthusiasm can support your team.'
    ].join('\n\n')
  };

  const TEMPLATE_LABELS = {
    template1: 'Template 1',
    template2: 'Template 2',
    template3: 'Template 3',
    template4: 'Template 4',
    template5: 'Template 5'
  };

  let state = loadLocalState();
  let zoomLevel = 0.85;
  let cachedCursiveSig = { name: '', dataUrl: '' };
  let aiSuggestion = { mode: '', text: '', index: 0, options: [] };
  let isDrawing = false;

  // DOM Elements
  const el = {
    tabs: document.querySelectorAll('.tab-btn'),
    panels: document.querySelectorAll('.tab-panel'),
    tplPills: document.querySelectorAll('.tpl-pill'),
    previewFormatLabel: document.getElementById('preview-format-label'),

    // Write tab
    date: document.getElementById('input-date'),
    salutation: document.getElementById('input-salutation'),
    recipientName: document.getElementById('input-recipient-name'),
    company: document.getElementById('input-company'),
    subject: document.getElementById('input-subject'),
    body: document.getElementById('input-body'),
    closing: document.getElementById('input-closing'),
    filename: document.getElementById('input-filename'),

    // AI box
    btnAiSettingsToggle: document.getElementById('btn-ai-settings-toggle'),
    aiSettingsDrawer: document.getElementById('ai-settings-drawer'),
    geminiKey: document.getElementById('input-gemini-key'),
    btnAiPredict: document.getElementById('btn-ai-predict'),
    btnAiPolish: document.getElementById('btn-ai-polish'),
    btnAiTailor: document.getElementById('btn-ai-tailor'),
    btnAiDraft: document.getElementById('btn-ai-draft'),
    aiSuggestionCard: document.getElementById('ai-suggestion-card'),
    aiSuggestionLabel: document.getElementById('ai-suggestion-label'),
    aiSuggestionText: document.getElementById('ai-suggestion-text'),
    btnAiAccept: document.getElementById('btn-ai-accept'),
    btnAiAnother: document.getElementById('btn-ai-another'),
    btnAiDismiss: document.getElementById('btn-ai-dismiss'),

    // Signature tab
    signatureMode: document.getElementById('select-signature-mode'),
    sigPanelUpload: document.getElementById('sig-panel-upload'),
    sigPanelDraw: document.getElementById('sig-panel-draw'),
    sigDropzone: document.getElementById('sig-dropzone'),
    signatureFile: document.getElementById('input-signature-file'),
    sigEmptyState: document.getElementById('sig-empty-state'),
    sigPreviewState: document.getElementById('sig-preview-state'),
    sigThumb: document.getElementById('sig-thumb'),
    btnReplaceSig: document.getElementById('btn-replace-sig'),
    btnRemoveSig: document.getElementById('btn-remove-sig'),
    chkCleanSigBg: document.getElementById('chk-clean-sig-bg'),
    sigDrawPad: document.getElementById('sig-draw-pad'),
    btnClearPad: document.getElementById('btn-clear-pad'),
    btnApplyDrawn: document.getElementById('btn-apply-drawn'),
    sigActiveThumb: document.getElementById('sig-active-thumb'),
    sigActiveNone: document.getElementById('sig-active-none'),
    btnSaveDefaultSig: document.getElementById('btn-save-default-sig'),

    // Profile tab
    name: document.getElementById('input-name'),
    signerName: document.getElementById('input-signer-name'),
    location: document.getElementById('input-location'),
    phone: document.getElementById('input-phone'),
    email: document.getElementById('input-email'),
    portfolioLabel: document.getElementById('input-portfolio-label'),
    portfolioUrl: document.getElementById('input-portfolio-url'),
    githubLabel: document.getElementById('input-github-label'),
    githubUrl: document.getElementById('input-github-url'),
    btnSaveDefaultProfile: document.getElementById('btn-save-default-profile'),

    // Toolbar & Export buttons
    btnToday: document.getElementById('btn-today'),
    btnBold: document.getElementById('btn-bold'),
    btnClearBody: document.getElementById('btn-clear-body'),
    btnResetDefault: document.getElementById('btn-reset-default'),
    btnPdf: document.getElementById('btn-download-pdf'),
    btnDoc: document.getElementById('btn-download-doc'),
    btnJpg: document.getElementById('btn-download-jpg'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomFit: document.getElementById('btn-zoom-fit'),
    zoomValue: document.getElementById('zoom-value'),

    // Preview & Status
    wordCount: document.getElementById('word-count'),
    pageStatus: document.getElementById('page-status'),
    pageStatusText: document.getElementById('page-status-text'),
    previewScroll: document.getElementById('preview-scroll'),
    previewStage: document.getElementById('preview-stage'),
    letterSheet: document.getElementById('letter-sheet'),
    prevName: document.getElementById('prev-name'),
    prevContact: document.getElementById('prev-contact'),
    prevLinks: document.getElementById('prev-links'),
    prevDate: document.getElementById('prev-date'),
    prevRecipientName: document.getElementById('prev-recipient-name'),
    prevCompany: document.getElementById('prev-company'),
    prevSubject: document.getElementById('prev-subject'),
    prevSalutation: document.getElementById('prev-salutation'),
    prevBody: document.getElementById('prev-body'),
    prevClosing: document.getElementById('prev-closing'),
    prevSignatureWrap: document.getElementById('prev-signature-wrap'),
    prevSignatureImg: document.getElementById('prev-signature-img'),
    prevSignerName: document.getElementById('prev-signer-name'),
    prevPageLabel: document.getElementById('prev-page-label'),
    toast: document.getElementById('toast')
  };

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_DATA };
      return { ...DEFAULT_DATA, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_DATA };
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  async function loadServerDefaults() {
    try {
      const res = await fetch('/api/defaults');
      if (!res.ok) return;
      const saved = await res.json();
      if (!saved || typeof saved !== 'object' || Object.keys(saved).length === 0) return;

      // Apply server-saved defaults (signature & profile) if not overridden or on fresh browser
      const hasLocal = Boolean(localStorage.getItem(STORAGE_KEY));
      if (!hasLocal || state.name === DEFAULT_DATA.name) {
        state = { ...state, ...saved };
      } else {
        // Always ensure saved default signature is available if current has none
        if (!state.uploadedSignature && saved.uploadedSignature) {
          state.uploadedSignature = saved.uploadedSignature;
          state.uploadedSignatureRaw = saved.uploadedSignatureRaw || saved.uploadedSignature;
        }
        if (!state.drawnSignature && saved.drawnSignature) {
          state.drawnSignature = saved.drawnSignature;
        }
      }
      saveLocalState();
      syncInputsFromState();
      renderPreview();
      applyZoom();
    } catch {
      // Offline / static mode
    }
  }

  async function saveDefaultsToServer(successMsg) {
    const payload = {
      name: state.name,
      signerName: state.signerName,
      location: state.location,
      phone: state.phone,
      email: state.email,
      portfolioLabel: state.portfolioLabel,
      portfolioUrl: state.portfolioUrl,
      githubLabel: state.githubLabel,
      githubUrl: state.githubUrl,
      signatureMode: state.signatureMode,
      uploadedSignature: state.uploadedSignature,
      uploadedSignatureRaw: state.uploadedSignatureRaw,
      drawnSignature: state.drawnSignature,
      cleanSigBg: state.cleanSigBg,
      template: state.template
    };

    saveLocalState();
    try {
      const res = await fetch('/api/defaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast(successMsg);
      } else {
        showToast('Saved in browser (server save failed).');
      }
    } catch {
      showToast('Saved in browser!');
    }
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseBoldSegments(text) {
    const segments = [];
    const regex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ text: text.slice(lastIndex, match.index), bold: false });
      }
      segments.push({ text: match[1], bold: true });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      segments.push({ text: text.slice(lastIndex), bold: false });
    }

    return segments;
  }

  function renderParagraphHtml(paragraphText) {
    return parseBoldSegments(paragraphText)
      .map((seg) => (seg.bold ? `<strong>${escapeHtml(seg.text)}</strong>` : escapeHtml(seg.text)))
      .join('');
  }

  function getParagraphs() {
    return state.body
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.replace(/\r?\n/g, ' ').trim())
      .filter(Boolean);
  }

  // =========================================================================
  // SIGNATURE ENGINE
  // =========================================================================
  function getCursiveSignatureDataUrl(name) {
    const clean = (name || 'Signature').trim();
    if (cachedCursiveSig.name === clean && cachedCursiveSig.dataUrl) {
      return cachedCursiveSig.dataUrl;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 460;
    canvas.height = 110;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111827';
    ctx.font = 'italic 54px "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Apple Chancery", cursive';
    ctx.textBaseline = 'middle';

    const maxWidth = canvas.width - 24;
    const measured = ctx.measureText(clean).width;
    if (measured > maxWidth) {
      const ratio = maxWidth / measured;
      const fontSize = Math.max(24, Math.floor(54 * ratio));
      ctx.font = `italic ${fontSize}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Apple Chancery", cursive`;
    }

    ctx.fillText(clean, 8, canvas.height / 2);

    const dataUrl = canvas.toDataURL('image/png');
    cachedCursiveSig = { name: clean, dataUrl };
    return dataUrl;
  }

  function getActiveSignatureDataUrl() {
    if (state.signatureMode === 'none') return '';
    if (state.signatureMode === 'upload') return state.uploadedSignature || '';
    if (state.signatureMode === 'draw') return state.drawnSignature || '';
    return getCursiveSignatureDataUrl(state.signerName || state.name);
  }

  function processScannedSignature(rawDataUrl, cleanBg) {
    return new Promise((resolve) => {
      if (!rawDataUrl || !cleanBg) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 400;
        const h = img.naturalHeight || 120;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 205) {
            d[i + 3] = 0;
          } else if (lum > 165) {
            d[i + 3] = Math.round(((205 - lum) / 40) * 255);
          }
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });
  }

  function syncSignatureUI() {
    el.signatureMode.value = state.signatureMode;
    el.sigPanelUpload.classList.toggle('hidden', state.signatureMode !== 'upload');
    el.sigPanelDraw.classList.toggle('hidden', state.signatureMode !== 'draw');

    const hasUpload = Boolean(state.uploadedSignature);
    el.sigEmptyState.classList.toggle('hidden', hasUpload);
    el.sigPreviewState.classList.toggle('hidden', !hasUpload);
    if (hasUpload) {
      el.sigThumb.src = state.uploadedSignature;
    } else {
      el.sigThumb.removeAttribute('src');
    }

    const activeUrl = getActiveSignatureDataUrl();
    if (activeUrl) {
      el.sigActiveThumb.src = activeUrl;
      el.sigActiveThumb.classList.remove('hidden');
      el.sigActiveNone.classList.add('hidden');
    } else {
      el.sigActiveThumb.removeAttribute('src');
      el.sigActiveThumb.classList.add('hidden');
      el.sigActiveNone.classList.remove('hidden');
    }
  }

  async function handleSignatureFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please select a PNG, JPG, or WEBP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = String(reader.result || '');
      state.uploadedSignatureRaw = raw;
      state.uploadedSignature = await processScannedSignature(raw, state.cleanSigBg !== false);
      state.signatureMode = 'upload';
      saveLocalState();
      syncSignatureUI();
      renderPreview();
      showToast('Scanned signature loaded! Click "Save as My Default Signature" to keep it.');
    };
    reader.readAsDataURL(file);
  }

  function setupDrawPad() {
    const canvas = el.sigDrawPad;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#111827';

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    };

    const start = (e) => {
      isDrawing = true;
      const pos = getPos(e);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      e.preventDefault();
    };

    const move = (e) => {
      if (!isDrawing) return;
      const pos = getPos(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      e.preventDefault();
    };

    const end = () => {
      isDrawing = false;
    };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);

    el.btnClearPad.addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    el.btnApplyDrawn.addEventListener('click', () => {
      state.drawnSignature = canvas.toDataURL('image/png');
      state.signatureMode = 'draw';
      saveLocalState();
      syncSignatureUI();
      renderPreview();
      showToast('Drawn signature applied!');
    });
  }

  // =========================================================================
  // AI TEXT PREDICTOR & WRITING ASSISTANT
  // =========================================================================
  function extractRoleFromSubject() {
    const subj = (state.subject || '').replace(/^subject:\s*/i, '').trim();
    const match = subj.match(/application\s+for\s+(.+?)(?:\s*\(|$)/i);
    if (match && match[1]) return match[1].trim();
    return subj || 'Software Engineering';
  }

  async function callGeminiIfConfigured(promptText) {
    const key = (el.geminiKey.value || '').trim();
    if (!key) return null;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
      })
    });
    if (!res.ok) throw new Error('Gemini API request failed');
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  }

  function buildSmartPredictions() {
    const role = extractRoleFromSubject();
    const company = state.company.trim() || 'your team';
    const text = state.body.trim();
    const paras = getParagraphs();
    const lower = text.toLowerCase();

    if (!text) {
      return [
        `I am writing to express my enthusiastic interest in the **${role}** role at **${company}**. With hands-on experience building full-stack applications, automating workflows, and delivering reliable software, I am eager to contribute measurable impact to your engineering team.`,
        `I am excited to apply for the **${role}** position at **${company}**. My background in designing scalable services, writing clean maintainable code, and collaborating across fast-paced teams aligns strongly with ${company}'s engineering standards.`,
        `I am applying for the **${role}** role at **${company}**, where I can bring strong problem-solving fundamentals, end-to-end project ownership, and a track record of turning complex requirements into production-ready solutions.`
      ];
    }

    // Context-aware next sentence based on what's already written
    if (paras.length <= 1) {
      return [
        `In my recent projects, I focused on translating ambiguous requirements into clean, well-tested implementations while collaborating closely with peers and reviewers to maintain high quality standards.`,
        `At **${company}**, I am particularly excited to apply my skills in **system design, data analysis, and full-stack development** to solve high-impact user problems at scale.`,
        `My experience spans backend APIs, database modeling, and automated tooling—allowing me to ramp up quickly and contribute from week one.`
      ];
    }

    if (!lower.includes('thank you') && !lower.includes('welcome the opportunity')) {
      return [
        `Beyond technical execution, I value clear documentation, proactive communication, and continuous learning—qualities I look forward to bringing to **${company}** as a **${role}**.`,
        `I am excited about the opportunity to bring my ownership mindset and technical rigor to **${company}**. Thank you for considering my application; I would welcome the chance to discuss how I can support your team.`,
        `By combining strong computer science fundamentals with practical project delivery, I am confident I can add immediate value to **${company}**'s **${role}** team.`
      ];
    }

    return [
      `I would welcome the opportunity to discuss my background and projects in more detail during an interview.`,
      `Thank you once again for your time and consideration—I look forward to hearing from the **${company}** recruiting team.`
    ];
  }

  function polishAndBoldText(raw) {
    if (!raw.trim()) return raw;
    let out = raw
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\bhelped with\b/gi, 'contributed directly to')
      .replace(/\bworked on\b/gi, 'engineered and delivered')
      .replace(/\bmade\b/gi, 'built')
      .replace(/\bgood at\b/gi, 'experienced in')
      .replace(/\bi am\b/g, 'I am')
      .replace(/\bi have\b/g, 'I have');

    // Auto-bold common technical terms if not already bolded
    const terms = [
      'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'MongoDB',
      'RESTful', 'OpenCV', 'Docker', 'AWS', 'GitHub', 'Full-Stack', 'Machine Learning'
    ];
    for (const term of terms) {
      const re = new RegExp(`(?<!\\*)\\b(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b(?!\\*)`, 'g');
      out = out.replace(re, '**$1**');
    }
    return out;
  }

  function tailorTextToFormat(raw) {
    const role = extractRoleFromSubject();
    const company = state.company.trim() || 'your organization';
    const tpl = state.template;

    if (!raw.trim()) {
      return buildDraftFromNotes('');
    }

    if (tpl === 'google') {
      return `${polishAndBoldText(raw)}\n\nAt **${company}**, I am eager to bring a user-first engineering mindset, structured problem-solving, and collaborative execution to the **${role}** team.`;
    }
    if (tpl === 'faang') {
      return `${polishAndBoldText(raw)}\n\nI thrive in high-ownership environments where measurable impact, scalability, and clean architecture matter—and I look forward to bringing that same rigor to **${company}** as a **${role}**.`;
    }
    return polishAndBoldText(raw);
  }

  function buildDraftFromNotes(notes) {
    const role = extractRoleFromSubject();
    const company = state.company.trim() || 'your company';
    const cleanNotes = notes.trim();
    const noteSummary = cleanNotes
      ? cleanNotes
          .split(/\r?\n/)
          .map((l) => l.replace(/^[-*•]\s*/, '').trim())
          .filter(Boolean)
          .join('. ')
      : 'full-stack web development, backend APIs, database design, and collaborative team delivery';

    return [
      `I am writing to express my strong interest in the **${role}** position at **${company}**. With a solid foundation in software engineering and a passion for building reliable, user-centric products, I am excited to contribute to your team.`,
      `In my recent work, I have gained hands-on experience in **${noteSummary}**. Across these initiatives, I focused on writing clean, maintainable code, documenting workflows clearly, and delivering measurable results on schedule.`,
      `I am drawn to **${company}** for its engineering culture and commitment to high-impact products. I value proactive communication, ownership, and continuous learning, and I am eager to collaborate with your team to solve challenging problems.`,
      `Thank you for considering my application for the **${role}** role. I would welcome the opportunity to discuss how my skills and projects align with **${company}**'s goals.`
    ].join('\n\n');
  }

  function showAiSuggestion(mode, label, options) {
    aiSuggestion = { mode, options, index: 0, text: options[0] || '' };
    el.aiSuggestionLabel.textContent = label;
    el.aiSuggestionText.textContent = aiSuggestion.text;
    el.btnAiAnother.classList.toggle('hidden', options.length <= 1);
    el.aiSuggestionCard.classList.remove('hidden');
  }

  async function runAiAction(mode) {
    const role = extractRoleFromSubject();
    const company = state.company.trim() || 'the company';
    const formatName = TEMPLATE_LABELS[state.template] || 'Classic';
    const currentBody = state.body.trim();

    if (mode === 'predict') {
      try {
        const aiRes = await callGeminiIfConfigured(
          `You are a cover letter assistant. Target role: ${role}. Company: ${company}. Format: ${formatName}.\n` +
          `Given the user's current draft below, predict ONLY the next 1-2 strong sentences to continue naturally (use **bold** for key skills/metrics). Do not repeat existing text.\n\nDraft:\n${currentBody || '(empty)'}`
        );
        if (aiRes) {
          showAiSuggestion('append', 'AI Predicted Next Sentence (Gemini):', [aiRes]);
          return;
        }
      } catch {
        // Fallback to instant built-in predictor
      }
      const options = buildSmartPredictions();
      showAiSuggestion('append', 'Predicted Next Sentence:', options);
      return;
    }

    if (mode === 'polish') {
      if (!currentBody) {
        showToast('Write or paste some text first to polish.');
        return;
      }
      try {
        const aiRes = await callGeminiIfConfigured(
          `Polish and strengthen this cover letter body for a ${role} role at ${company}. Keep all facts accurate, improve clarity and action verbs, and use **bold** for key roles/projects/skills. Return only the improved body paragraphs.\n\n${currentBody}`
        );
        if (aiRes) {
          showAiSuggestion('replace', 'AI Polished Version (Gemini):', [aiRes]);
          return;
        }
      } catch {
        // Fallback
      }
      showAiSuggestion('replace', 'Polished & Bolded Version:', [polishAndBoldText(currentBody)]);
      return;
    }

    if (mode === 'tailor') {
      try {
        const aiRes = await callGeminiIfConfigured(
          `Tailor this cover letter body for the ${formatName} style targeting ${role} at ${company}. Keep it concise (1 page), high-impact, and use **bold** for key achievements.\n\n${currentBody || 'Create a strong draft.'}`
        );
        if (aiRes) {
          showAiSuggestion('replace', `Tailored for ${formatName} (Gemini):`, [aiRes]);
          return;
        }
      } catch {
        // Fallback
      }
      showAiSuggestion('replace', `Tailored for ${formatName}:`, [tailorTextToFormat(currentBody)]);
      return;
    }

    if (mode === 'draft') {
      try {
        const aiRes = await callGeminiIfConfigured(
          `Write a crisp 1-page cover letter body (3-4 paragraphs) for ${role} at ${company} (${formatName} style) using these user notes. Use **bold** for key skills/projects.\n\nNotes:\n${currentBody || 'Computer Science student, full-stack & Python projects'}`
        );
        if (aiRes) {
          showAiSuggestion('replace', 'AI Generated Draft (Gemini):', [aiRes]);
          return;
        }
      } catch {
        // Fallback
      }
      showAiSuggestion('replace', 'Generated Cover Letter Draft:', [buildDraftFromNotes(currentBody)]);
    }
  }

  // =========================================================================
  // PREVIEW & TEMPLATE SYNC
  // =========================================================================
  function syncInputsFromState() {
    el.date.value = state.date;
    el.salutation.value = state.salutation;
    el.recipientName.value = state.recipientName;
    el.company.value = state.company;
    el.subject.value = state.subject;
    el.body.value = state.body;
    el.closing.value = state.closing;
    el.filename.value = state.filename;

    el.name.value = state.name;
    el.signerName.value = state.signerName;
    el.location.value = state.location;
    el.phone.value = state.phone;
    el.email.value = state.email;
    el.portfolioLabel.value = state.portfolioLabel;
    el.portfolioUrl.value = state.portfolioUrl;
    el.githubLabel.value = state.githubLabel;
    el.githubUrl.value = state.githubUrl;

    el.chkCleanSigBg.checked = state.cleanSigBg !== false;
    syncTemplatePills();
    syncSignatureUI();
  }

  function syncTemplatePills() {
    const rawTpl = state.template || 'template1';
    const tpl = TEMPLATE_LABELS[rawTpl] ? rawTpl : 'template1';
    state.template = tpl;
    el.tplPills.forEach((p) => p.classList.toggle('active', p.dataset.template === tpl));
    el.letterSheet.className = `letter-sheet tpl-${tpl}`;
    el.previewFormatLabel.textContent = TEMPLATE_LABELS[tpl] || 'Template 1';
  }

  function renderPreview() {
    syncTemplatePills();

    el.prevName.textContent = state.name.trim() || 'YOUR NAME';

    const contactParts = [state.location, state.phone, state.email]
      .map((s) => s.trim())
      .filter(Boolean);
    el.prevContact.textContent = contactParts.join('  |  ');
    el.prevContact.classList.toggle('hidden', contactParts.length === 0);

    const linkItems = [];
    if (state.portfolioLabel.trim()) {
      const label = escapeHtml(state.portfolioLabel.trim());
      const url = state.portfolioUrl.trim();
      linkItems.push(
        url
          ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
          : `<span>${label}</span>`
      );
    }
    if (state.githubLabel.trim()) {
      const label = escapeHtml(state.githubLabel.trim());
      const url = state.githubUrl.trim();
      linkItems.push(
        url
          ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
          : `<span>${label}</span>`
      );
    }
    el.prevLinks.innerHTML = linkItems.join('<span class="sep">|</span>');
    el.prevLinks.classList.toggle('hidden', linkItems.length === 0);

    el.prevDate.textContent = state.date.trim();
    el.prevDate.classList.toggle('hidden', !state.date.trim());

    el.prevRecipientName.textContent = state.recipientName.trim();
    el.prevRecipientName.classList.toggle('hidden', !state.recipientName.trim());

    el.prevCompany.textContent = state.company.trim();
    el.prevCompany.classList.toggle('hidden', !state.company.trim());

    el.prevSubject.textContent = state.subject.trim();
    el.prevSubject.classList.toggle('hidden', !state.subject.trim());

    el.prevSalutation.textContent = state.salutation.trim();
    el.prevSalutation.classList.toggle('hidden', !state.salutation.trim());

    const paragraphs = getParagraphs();
    el.prevBody.innerHTML = paragraphs.map((p) => `<p>${renderParagraphHtml(p)}</p>`).join('');

    el.prevClosing.textContent = state.closing.trim();
    el.prevSignerName.textContent = state.signerName.trim();

    const sigDataUrl = getActiveSignatureDataUrl();
    if (sigDataUrl) {
      el.prevSignatureImg.src = sigDataUrl;
      el.prevSignatureWrap.classList.remove('hidden');
    } else {
      el.prevSignatureImg.removeAttribute('src');
      el.prevSignatureWrap.classList.add('hidden');
    }

    const words = state.body.replace(/\*\*/g, '').trim().split(/\s+/).filter(Boolean).length;
    el.wordCount.textContent = `${words} word${words === 1 ? '' : 's'}`;

    requestAnimationFrame(updatePageStatus);
  }

  function updatePageStatus() {
    const sheetHeight = el.letterSheet.scrollHeight;
    const pages = Math.max(1, Math.ceil((sheetHeight - 8) / 1123));
    el.prevPageLabel.textContent = `Page 1 of ${pages}`;

    if (pages === 1) {
      el.pageStatus.className = 'page-status ok';
      el.pageStatusText.textContent = 'Fits on 1 Page';
    } else {
      el.pageStatus.className = 'page-status warn';
      el.pageStatusText.textContent = `Spans ${pages} Pages`;
    }
  }

  function applyZoom() {
    el.previewStage.style.transform = `scale(${zoomLevel})`;
    el.zoomValue.textContent = `${Math.round(zoomLevel * 100)}%`;
    const naturalHeight = el.letterSheet.offsetHeight || 1123;
    el.previewStage.style.height = `${Math.round(naturalHeight * zoomLevel)}px`;
  }

  function fitZoomToViewport() {
    const available = el.previewScroll.clientWidth - 48;
    if (available > 100) {
      zoomLevel = Math.min(1.0, Math.max(0.45, Number((available / 794).toFixed(2))));
      applyZoom();
    }
  }

  function getSafeFilename(ext) {
    const base = (state.filename || 'Cover_Letter')
      .trim()
      .replace(/[<>:"/\\|?*]+/g, '_')
      .replace(/\s+/g, '_');
    return `${base || 'Cover_Letter'}.${ext}`;
  }

  // =========================================================================
  // EXPORT 1: TRUE VECTOR .PDF (jsPDF matching selected format, zero overlap)
  // =========================================================================
  async function downloadPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('PDF library is still loading. Please try again.');
      return;
    }

    el.btnPdf.disabled = true;
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const tpl = state.template || 'default';

      const pageW = 210;
      const pageH = 297;
      const marginL = 20;
      const marginR = 20;
      const marginT = 18;
      const marginB = 18;
      const contentW = pageW - marginL - marginR;
      let y = marginT;

      const ensureSpace = (neededMm) => {
        if (y + neededMm > pageH - marginB) {
          doc.addPage();
          y = marginT;
        }
      };

      const drawWrappedText = (text, fontSize, style, colorRgb, lineHeightMm, afterGapMm) => {
        if (!text) return;
        doc.setFont('helvetica', style);
        doc.setFontSize(fontSize);
        doc.setTextColor(...colorRgb);
        const lines = doc.splitTextToSize(text, contentW);
        for (const line of lines) {
          ensureSpace(lineHeightMm);
          doc.text(line, marginL, y);
          y += lineHeightMm;
        }
        y += afterGapMm;
      };

      // 1. Header Name
      const nameColor = tpl === 'template2' ? [29, 78, 216] : tpl === 'template3' ? [15, 23, 42] : [17, 24, 39];
      drawWrappedText(state.name.trim() || 'YOUR NAME', 19, 'bold', nameColor, 7.5, 1.5);

      // 2. Contact line
      const contactParts = [state.location, state.phone, state.email].map((s) => s.trim()).filter(Boolean);
      if (contactParts.length) {
        drawWrappedText(contactParts.join('  |  '), 9.5, 'normal', [75, 85, 99], 4.4, 1);
      }

      // 3. Links line
      const linkEntries = [];
      if (state.portfolioLabel.trim()) linkEntries.push({ label: state.portfolioLabel.trim(), url: state.portfolioUrl.trim() });
      if (state.githubLabel.trim()) linkEntries.push({ label: state.githubLabel.trim(), url: state.githubUrl.trim() });

      const linkColor = tpl === 'template2' ? [37, 99, 235] : tpl === 'template4' ? [55, 65, 81] : [29, 78, 216];
      if (linkEntries.length) {
        ensureSpace(5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        let xCursor = marginL;
        linkEntries.forEach((item, idx) => {
          if (idx > 0) {
            doc.setTextColor(107, 114, 128);
            const sep = '  |  ';
            doc.text(sep, xCursor, y);
            xCursor += doc.getTextWidth(sep);
          }
          doc.setTextColor(...linkColor);
          const w = doc.getTextWidth(item.label);
          if (item.url) {
            doc.textWithLink(item.label, xCursor, y, { url: item.url });
          } else {
            doc.text(item.label, xCursor, y);
          }
          xCursor += w;
        });
        y += 5;
      }

      // 4. Template-specific Divider
      ensureSpace(6);
      if (tpl === 'template2') {
        doc.setDrawColor(37, 99, 235);
        doc.setLineWidth(0.75);
        doc.line(marginL, y, pageW - marginR, y);
      } else if (tpl === 'template3') {
        doc.setDrawColor(15, 23, 42);
        doc.setLineWidth(0.75);
        doc.line(marginL, y, pageW - marginR, y);
      } else if (tpl === 'template4' || tpl === 'template5') {
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.35);
        doc.line(marginL, y, pageW - marginR, y);
      } else {
        doc.setDrawColor(30, 58, 138);
        doc.setLineWidth(0.6);
        doc.line(marginL, y, pageW - marginR, y);
      }
      y += 6.5;

      // 5. Date & Recipient
      if (state.date.trim()) drawWrappedText(state.date.trim(), 10.2, 'normal', [31, 41, 55], 4.8, 3.5);
      if (state.recipientName.trim()) drawWrappedText(state.recipientName.trim(), 10.2, 'bold', [17, 24, 39], 4.6, 0.5);
      if (state.company.trim()) {
        drawWrappedText(state.company.trim(), 10.2, 'normal', [31, 41, 55], 4.6, 3.5);
      } else if (state.recipientName.trim()) {
        y += 3;
      }

      // 6. Subject
      if (state.subject.trim()) {
        const subjColor = tpl === 'template2' ? [29, 78, 216] : [17, 24, 39];
        drawWrappedText(state.subject.trim(), 10.2, 'bold', subjColor, 4.8, 3.5);
      }

      // 7. Salutation
      if (state.salutation.trim()) {
        drawWrappedText(state.salutation.trim(), 10.2, 'normal', [31, 41, 55], 4.8, 3.5);
      }

      // 8. Body Paragraphs
      const bodyFontSize = 10.1;
      const bodyLineH = 4.9;
      doc.setFontSize(bodyFontSize);

      for (const para of getParagraphs()) {
        const segments = parseBoldSegments(para);
        const tokens = [];
        for (const seg of segments) {
          const parts = seg.text.split(/(\s+)/);
          for (const part of parts) {
            if (part.length > 0) tokens.push({ text: part, bold: seg.bold, isSpace: /^\s+$/.test(part) });
          }
        }

        const lines = [];
        let currentLine = [];
        let currentW = 0;

        for (const tok of tokens) {
          if (tok.isSpace && currentLine.length === 0) continue;
          doc.setFont('helvetica', tok.bold ? 'bold' : 'normal');
          const tokW = doc.getTextWidth(tok.text);

          if (currentW + tokW > contentW && currentLine.length > 0) {
            while (currentLine.length && currentLine[currentLine.length - 1].isSpace) currentLine.pop();
            lines.push(currentLine);
            currentLine = tok.isSpace ? [] : [tok];
            currentW = tok.isSpace ? 0 : tokW;
          } else {
            currentLine.push(tok);
            currentW += tokW;
          }
        }
        if (currentLine.length > 0) {
          while (currentLine.length && currentLine[currentLine.length - 1].isSpace) currentLine.pop();
          if (currentLine.length > 0) lines.push(currentLine);
        }

        for (const lineTokens of lines) {
          ensureSpace(bodyLineH);
          let x = marginL;
          for (const tok of lineTokens) {
            doc.setFont('helvetica', tok.bold ? 'bold' : 'normal');
            doc.setTextColor(tok.bold ? 17 : 31, tok.bold ? 24 : 41, tok.bold ? 39 : 55);
            doc.text(tok.text, x, y);
            x += doc.getTextWidth(tok.text);
          }
          y += bodyLineH;
        }
        y += 3.2;
      }

      // 9. Closing + Signature + Printed Name
      const sigDataUrl = getActiveSignatureDataUrl();
      const closingBlockH = 6 + (sigDataUrl ? 16 : 4) + 6;
      ensureSpace(closingBlockH);

      y += 2;
      if (state.closing.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.2);
        doc.setTextColor(31, 41, 55);
        doc.text(state.closing.trim(), marginL, y);
        y += 5.5;
      }

      if (sigDataUrl) {
        const dims = await getImageDimensions(sigDataUrl);
        const drawH = 11;
        const drawW = Math.min(52, drawH * (dims.width / Math.max(1, dims.height)));
        doc.addImage(sigDataUrl, 'PNG', marginL, y, drawW, drawH);
        y += drawH + 3.5;
      } else {
        y += 3;
      }

      if (state.signerName.trim()) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.2);
        doc.setTextColor(17, 24, 39);
        doc.text(state.signerName.trim(), marginL, y);
      }

      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(107, 114, 128);
        doc.text(`Page ${i} of ${totalPages}`, pageW - marginR, pageH - 10, { align: 'right' });
      }

      doc.save(getSafeFilename('pdf'));
      showToast('PDF downloaded!');
    } catch (err) {
      console.error(err);
      showToast('Failed to generate PDF.');
    } finally {
      el.btnPdf.disabled = false;
    }
  }

  function getImageDimensions(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || 200, height: img.naturalHeight || 60 });
      img.onerror = () => resolve({ width: 200, height: 60 });
      img.src = src;
    });
  }

  // =========================================================================
  // EXPORT 2: .DOC (Word-compatible HTML)
  // =========================================================================
  function downloadDoc() {
    el.btnDoc.disabled = true;
    try {
      const tpl = state.template || 'template1';
      const dividerColor = tpl === 'template2' ? '#2563eb' : tpl === 'template3' ? '#0f172a' : tpl === 'template4' ? '#d1d5db' : tpl === 'template5' ? '#cbd5e1' : '#1e3a8a';
      const linkColor = tpl === 'template2' ? '#2563eb' : tpl === 'template4' ? '#374151' : '#1d4ed8';
      const subjColor = tpl === 'template2' ? '#1d4ed8' : '#111827';

      const contactParts = [state.location, state.phone, state.email].map((s) => s.trim()).filter(Boolean);
      const linkParts = [];
      if (state.portfolioLabel.trim()) {
        const lbl = escapeHtml(state.portfolioLabel.trim());
        const url = state.portfolioUrl.trim();
        linkParts.push(url ? `<a href="${escapeHtml(url)}" style="color:${linkColor};text-decoration:none;">${lbl}</a>` : `<span style="color:${linkColor};">${lbl}</span>`);
      }
      if (state.githubLabel.trim()) {
        const lbl = escapeHtml(state.githubLabel.trim());
        const url = state.githubUrl.trim();
        linkParts.push(url ? `<a href="${escapeHtml(url)}" style="color:${linkColor};text-decoration:none;">${lbl}</a>` : `<span style="color:${linkColor};">${lbl}</span>`);
      }

      const paragraphsHtml = getParagraphs()
        .map((p) => `<p style="margin:0 0 10pt 0;font-size:10.5pt;line-height:1.45;color:#1f2937;">${renderParagraphHtml(p)}</p>`)
        .join('\n');

      const sigDataUrl = getActiveSignatureDataUrl();
      const sigHtml = sigDataUrl
        ? `<p style="margin:4pt 0 6pt 0;"><img src="${sigDataUrl}" height="42" style="height:42px;width:auto;display:block;" alt="Signature" /></p>`
        : '';

      const wordHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(state.filename || 'Cover Letter')}</title>
  <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
  <style>
    @page Section1 { size: 595.3pt 841.9pt; margin: 51pt 56pt 51pt 56pt; }
    div.Section1 { page: Section1; }
    body { font-family: Arial, Helvetica, sans-serif; color: #1f2937; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div class="Section1">
    <p style="margin:0 0 3pt 0;font-size:19pt;font-weight:bold;color:#111827;">${escapeHtml(state.name.trim() || 'YOUR NAME')}</p>
    ${contactParts.length ? `<p style="margin:0 0 2pt 0;font-size:9.5pt;color:#4b5563;">${escapeHtml(contactParts.join('  |  '))}</p>` : ''}
    ${linkParts.length ? `<p style="margin:0 0 8pt 0;font-size:9.5pt;">${linkParts.join('  <span style="color:#6b7280;">|</span>  ')}</p>` : ''}
    <table width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 14pt 0;">
      <tr><td style="border-bottom:2pt solid ${dividerColor};height:2pt;font-size:1pt;line-height:1pt;">&nbsp;</td></tr>
    </table>
    ${state.date.trim() ? `<p style="margin:0 0 11pt 0;font-size:10.5pt;color:#1f2937;">${escapeHtml(state.date.trim())}</p>` : ''}
    ${state.recipientName.trim() ? `<p style="margin:0 0 1pt 0;font-size:10.5pt;font-weight:bold;color:#111827;">${escapeHtml(state.recipientName.trim())}</p>` : ''}
    ${state.company.trim() ? `<p style="margin:0 0 11pt 0;font-size:10.5pt;color:#1f2937;">${escapeHtml(state.company.trim())}</p>` : ''}
    ${state.subject.trim() ? `<p style="margin:0 0 11pt 0;font-size:10.5pt;font-weight:bold;color:${subjColor};">${escapeHtml(state.subject.trim())}</p>` : ''}
    ${state.salutation.trim() ? `<p style="margin:0 0 11pt 0;font-size:10.5pt;color:#1f2937;">${escapeHtml(state.salutation.trim())}</p>` : ''}
    ${paragraphsHtml}
    <div style="margin-top:6pt;">
      ${state.closing.trim() ? `<p style="margin:0 0 4pt 0;font-size:10.5pt;color:#1f2937;">${escapeHtml(state.closing.trim())}</p>` : ''}
      ${sigHtml}
      ${state.signerName.trim() ? `<p style="margin:0;font-size:10.5pt;font-weight:bold;color:#111827;">${escapeHtml(state.signerName.trim())}</p>` : ''}
    </div>
  </div>
</body>
</html>`;

      const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = getSafeFilename('doc');
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('.DOC downloaded!');
    } catch (err) {
      console.error(err);
      showToast('Failed to generate .DOC.');
    } finally {
      el.btnDoc.disabled = false;
    }
  }

  // =========================================================================
  // EXPORT 3: HIGH-RES .JPG
  // =========================================================================
  async function downloadJpg() {
    if (typeof window.html2canvas !== 'function') {
      showToast('Image library is still loading. Please try again.');
      return;
    }

    el.btnJpg.disabled = true;
    let sandbox = null;
    try {
      sandbox = document.createElement('div');
      sandbox.style.position = 'fixed';
      sandbox.style.left = '-99999px';
      sandbox.style.top = '0';
      sandbox.style.width = '794px';
      sandbox.style.background = '#ffffff';

      const clone = el.letterSheet.cloneNode(true);
      clone.style.boxShadow = 'none';
      clone.style.transform = 'none';
      clone.style.width = '794px';
      clone.style.height = 'auto';
      sandbox.appendChild(clone);
      document.body.appendChild(sandbox);

      const canvas = await window.html2canvas(clone, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: 794,
        windowWidth: 794
      });

      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = getSafeFilename('jpg');
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('.JPG downloaded!');
    } catch (err) {
      console.error(err);
      showToast('Failed to generate .JPG.');
    } finally {
      if (sandbox && sandbox.parentNode) sandbox.parentNode.removeChild(sandbox);
      el.btnJpg.disabled = false;
    }
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // Tabs
    el.tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        el.tabs.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        el.panels.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    // Template pills
    el.tplPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.template = pill.dataset.template;
        saveLocalState();
        renderPreview();
        applyZoom();
      });
    });

    // Text inputs
    const fieldMap = [
      ['date', el.date],
      ['salutation', el.salutation],
      ['recipientName', el.recipientName],
      ['company', el.company],
      ['subject', el.subject],
      ['body', el.body],
      ['closing', el.closing],
      ['filename', el.filename],
      ['name', el.name],
      ['signerName', el.signerName],
      ['location', el.location],
      ['phone', el.phone],
      ['email', el.email],
      ['portfolioLabel', el.portfolioLabel],
      ['portfolioUrl', el.portfolioUrl],
      ['githubLabel', el.githubLabel],
      ['githubUrl', el.githubUrl]
    ];

    for (const [key, input] of fieldMap) {
      input.addEventListener('input', () => {
        state[key] = input.value;
        saveLocalState();
        renderPreview();
        if (key === 'signerName' || key === 'name') syncSignatureUI();
        applyZoom();
      });
    }

    // AI Assistant
    el.geminiKey.value = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
    el.geminiKey.addEventListener('input', () => {
      localStorage.setItem(GEMINI_KEY_STORAGE, el.geminiKey.value.trim());
    });
    el.btnAiSettingsToggle.addEventListener('click', () => {
      el.aiSettingsDrawer.classList.toggle('hidden');
    });

    el.btnAiPredict.addEventListener('click', () => runAiAction('predict'));
    el.btnAiPolish.addEventListener('click', () => runAiAction('polish'));
    el.btnAiTailor.addEventListener('click', () => runAiAction('tailor'));
    el.btnAiDraft.addEventListener('click', () => runAiAction('draft'));

    el.btnAiAccept.addEventListener('click', () => {
      if (!aiSuggestion.text) return;
      if (aiSuggestion.mode === 'append') {
        const cur = state.body.trimEnd();
        state.body = cur ? `${cur} ${aiSuggestion.text}` : aiSuggestion.text;
      } else {
        state.body = aiSuggestion.text;
      }
      el.body.value = state.body;
      saveLocalState();
      renderPreview();
      applyZoom();
      el.aiSuggestionCard.classList.add('hidden');
      showToast('AI suggestion applied!');
    });

    el.btnAiAnother.addEventListener('click', () => {
      if (!aiSuggestion.options.length) return;
      aiSuggestion.index = (aiSuggestion.index + 1) % aiSuggestion.options.length;
      aiSuggestion.text = aiSuggestion.options[aiSuggestion.index];
      el.aiSuggestionText.textContent = aiSuggestion.text;
    });

    el.btnAiDismiss.addEventListener('click', () => {
      el.aiSuggestionCard.classList.add('hidden');
    });

    // Signature Studio
    el.signatureMode.addEventListener('change', () => {
      state.signatureMode = el.signatureMode.value;
      saveLocalState();
      syncSignatureUI();
      renderPreview();
    });

    el.signatureFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleSignatureFile(file);
    });

    el.sigDropzone.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      el.signatureFile.click();
    });

    el.sigDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.signatureFile.click();
      }
    });

    el.sigDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.sigDropzone.classList.add('dragover');
    });
    el.sigDropzone.addEventListener('dragleave', () => el.sigDropzone.classList.remove('dragover'));
    el.sigDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      el.sigDropzone.classList.remove('dragover');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleSignatureFile(file);
    });

    el.btnReplaceSig.addEventListener('click', (e) => {
      e.stopPropagation();
      el.signatureFile.click();
    });

    el.btnRemoveSig.addEventListener('click', (e) => {
      e.stopPropagation();
      state.uploadedSignature = '';
      state.uploadedSignatureRaw = '';
      el.signatureFile.value = '';
      if (state.signatureMode === 'upload') state.signatureMode = 'cursive';
      saveLocalState();
      syncSignatureUI();
      renderPreview();
      showToast('Scanned signature removed.');
    });

    el.chkCleanSigBg.addEventListener('change', async () => {
      state.cleanSigBg = el.chkCleanSigBg.checked;
      if (state.uploadedSignatureRaw) {
        state.uploadedSignature = await processScannedSignature(state.uploadedSignatureRaw, state.cleanSigBg);
      }
      saveLocalState();
      syncSignatureUI();
      renderPreview();
    });

    el.btnSaveDefaultSig.addEventListener('click', () => {
      saveDefaultsToServer('Default signature saved permanently!');
    });

    el.btnSaveDefaultProfile.addEventListener('click', () => {
      saveDefaultsToServer('Default header & signature saved permanently!');
    });

    // Quick tools
    el.btnToday.addEventListener('click', () => {
      const formatted = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      state.date = formatted;
      el.date.value = formatted;
      saveLocalState();
      renderPreview();
    });

    el.btnBold.addEventListener('click', () => {
      const ta = el.body;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const selected = ta.value.slice(start, end);
      const replacement = selected ? `**${selected}**` : '**bold text**';
      ta.setRangeText(replacement, start, end, 'select');
      state.body = ta.value;
      saveLocalState();
      renderPreview();
      ta.focus();
    });

    el.btnClearBody.addEventListener('click', () => {
      state.body = '';
      el.body.value = '';
      saveLocalState();
      renderPreview();
      applyZoom();
      el.body.focus();
      showToast('Body cleared. Paste notes or use AI Draft!');
    });

    el.btnResetDefault.addEventListener('click', () => {
      state = {
        ...DEFAULT_DATA,
        uploadedSignature: state.uploadedSignature,
        uploadedSignatureRaw: state.uploadedSignatureRaw,
        drawnSignature: state.drawnSignature,
        signatureMode: state.signatureMode
      };
      saveLocalState();
      syncInputsFromState();
      renderPreview();
      applyZoom();
      showToast('Restored default Cover Letter content.');
    });

    // Zoom
    el.btnZoomIn.addEventListener('click', () => {
      zoomLevel = Math.min(1.25, Number((zoomLevel + 0.1).toFixed(2)));
      applyZoom();
    });
    el.btnZoomOut.addEventListener('click', () => {
      zoomLevel = Math.max(0.45, Number((zoomLevel - 0.1).toFixed(2)));
      applyZoom();
    });
    el.btnZoomFit.addEventListener('click', fitZoomToViewport);
    window.addEventListener('resize', fitZoomToViewport);

    // Triple-click on preview body for direct inline free editing
    el.prevBody.addEventListener('click', (e) => {
      if (e.detail === 3 && el.prevBody.contentEditable !== 'true') {
        el.prevBody.contentEditable = 'true';
        el.prevBody.classList.add('is-editing');
        el.prevBody.focus();
        showToast('Direct editing enabled — click outside when done.');
      }
    });

    el.prevBody.addEventListener('input', () => {
      if (el.prevBody.contentEditable !== 'true') return;
      const paras = Array.from(el.prevBody.querySelectorAll('p'));
      const extractMarkdown = (node) => {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent;
        if (node.nodeType !== Node.ELEMENT_NODE) return '';
        const tag = node.tagName.toLowerCase();
        const inner = Array.from(node.childNodes).map(extractMarkdown).join('');
        if ((tag === 'strong' || tag === 'b') && inner.trim()) {
          return `**${inner}**`;
        }
        return inner;
      };
      const nextBody = paras.length
        ? paras.map((p) => extractMarkdown(p).trim()).filter(Boolean).join('\n\n')
        : el.prevBody.innerText.trim();
      state.body = nextBody;
      el.body.value = nextBody;
      saveLocalState();
      const words = nextBody.replace(/\*\*/g, '').trim().split(/\s+/).filter(Boolean).length;
      el.wordCount.textContent = `${words} word${words === 1 ? '' : 's'}`;
      requestAnimationFrame(() => {
        updatePageStatus();
        applyZoom();
      });
    });

    el.prevBody.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.prevBody.contentEditable === 'true') {
        el.prevBody.blur();
      }
    });

    el.prevBody.addEventListener('blur', () => {
      if (el.prevBody.contentEditable === 'true') {
        el.prevBody.contentEditable = 'false';
        el.prevBody.classList.remove('is-editing');
        renderPreview();
        applyZoom();
      }
    });

    // Exports
    el.btnPdf.addEventListener('click', downloadPdf);
    el.btnDoc.addEventListener('click', downloadDoc);
    el.btnJpg.addEventListener('click', downloadJpg);
  }

  // Initialize
  setupDrawPad();
  syncInputsFromState();
  bindEvents();
  renderPreview();
  fitZoomToViewport();
  loadServerDefaults();
})();
