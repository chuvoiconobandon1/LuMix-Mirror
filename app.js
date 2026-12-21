/* =====================================================================
   LuMix Mirror — Gương phản chiếu hiểu bài & AI hỏi ngược (Socratic)
   Pure HTML/CSS/JS MVP matching the Hackathon proposal.
   ===================================================================== */

const FILLER_WORDS = [
  'ừm', 'ừ', 'ờ', 'ờm', 'à', 'ầm', 'ơ', 'ơi là', 'kiểu là', 'kiểu như', 'thì là', 'nói chung là'
];

const BASELINE_PRESETS = {
  fluent: { fillerPerMin: 2.5, avgPauseSec: 1.1, wpm: 138, label: 'Trôi chảy' },
  hesitant: { fillerPerMin: 7.0, avgPauseSec: 2.4, wpm: 98, label: 'Hay ngập ngừng' },
};

const TOPICS = {
  hcm: {
    id: 'hcm',
    title: 'Tư tưởng Hồ Chí Minh — Đại đoàn kết toàn dân tộc',
    mirrorPrompt:
      'Hãy tự giải thích bằng lời của bạn: “Đại đoàn kết toàn dân tộc” khác gì với “thỏa hiệp một chiều”, và vì sao cần giữ vững nguyên tắc khi tập hợp lực lượng?',
    openingQuestion:
      'Theo bạn, trong tư tưởng Hồ Chí Minh, “đại đoàn kết toàn dân tộc” có phải là tập hợp tất cả mọi người bằng cách nhượng bộ mọi quan điểm để không ai mất lòng không? Vì sao?',
    openingHint:
      'Thử nghĩ xem: nếu nhượng bộ vô điều kiện thì có còn mục tiêu chung của độc lập dân tộc không?',
    quickReplies: [
      'Là gom tất cả mọi người lại, càng đông càng tốt',
      'Phải đoàn kết có nguyên tắc, không thỏa hiệp một chiều',
      'Em chưa rõ khác nhau ở chỗ nào giữa đoàn kết và thỏa hiệp',
    ],
    concepts: [
      {
        id: 'foundation',
        label: 'Đoàn kết là chiến lược lâu dài, không phải thủ đoạn tạm thời',
        keywords: ['chiến lược', 'lâu dài', 'xuyên suốt', 'quyết định thành công', 'sống còn'],
        followUp:
          'Bạn nói đúng hướng! Giờ thử đổi giả thiết nhé: nếu chỉ cần đoàn kết trong lúc có chiến tranh, hết khó khăn rồi thôi — thì quan điểm đó lệch ở điểm nào so với tư tưởng Hồ Chí Minh?',
        hint: 'Nghĩ về cụm từ “vấn đề chiến lược, quyết định thành công của cách mạng”.',
        gapLabel: 'Chưa nhấn mạnh tính chiến lược lâu dài',
      },
      {
        id: 'principle',
        label: 'Phân biệt “đoàn kết có nguyên tắc” vs “thỏa hiệp một chiều”',
        keywords: ['nguyên tắc', 'thỏa hiệp', 'một chiều', 'mục tiêu chung', 'lợi ích tối cao', 'độc lập'],
        followUp:
          'Tốt lắm! Nhưng hãy kiểm tra kỹ hơn: nếu có một nhóm sẵn sàng tham gia liên minh nhưng đòi bỏ mục tiêu độc lập dân tộc, ta nên xử lý thế nào? Khi đó “cầu đồng tồn dị” hoạt động ra sao?',
        hint: '“Cầu đồng tồn dị”: tìm điểm tương đồng về lợi ích dân tộc, chấp nhận khác biệt nhỏ nhưng không bỏ nguyên tắc cốt lõi.',
        gapLabel: 'Dễ nhầm lẫn “đoàn kết có nguyên tắc” và “thỏa hiệp một chiều”',
      },
      {
        id: 'core',
        label: 'Nền tảng nòng cốt là liên minh công - nông - trí thức',
        keywords: ['công nông', 'công nhân', 'nông dân', 'trí thức', 'nòng cốt', 'nền tảng'],
        followUp:
          'Đúng rồi! Vậy câu hỏi ngược lại: nếu đại đoàn kết là đoàn kết *toàn dân*, tại sao vẫn phải xác định một khối nền tảng nòng cốt là liên minh công – nông – trí?',
        hint: 'Hãy nghĩ về vai trò “xương sống” để mặt trận rộng rãi không bị tan rã khi có biến động.',
        gapLabel: 'Chưa làm rõ vai trò nòng cốt của liên minh công - nông - trí',
      },
      {
        id: 'inclusion',
        label: 'Cầu đồng tồn dị & bao dung với người từng lầm đường',
        keywords: ['cầu đồng', 'tồn dị', 'khoan dung', 'lầm đường', 'đối thoại', 'tôn trọng'],
        followUp:
          'Xuất sắc! Bạn đã nối được gần đủ các ý lõi. Hãy chốt một câu ngắn gọn: theo bạn, điều gì giữ cho sự bao dung không biến thành buông lỏng nguyên tắc?',
        hint: 'Gợi nhớ: lấy lợi ích chung của đất nước và nhân dân làm điểm quy tụ.',
        gapLabel: 'Chưa giải thích cách giữ nguyên tắc khi khoan dung, mở rộng',
      },
    ],
    demoAttempt1: {
      text: 'À thì… theo tư tưởng Hồ Chí Minh, đại đoàn kết toàn dân tộc là vấn đề [2.8s] ừm… chiến lược lâu dài chứ không phải kiểu là tạm thời. Nền tảng là liên minh công nhân, nông dân và trí thức. Nhưng mà chỗ [3.6s] ờ… đoàn kết có nguyên tắc với [2.9s] ừm thỏa hiệp một chiều thì… à em vẫn chưa phân biệt rõ lắm, chắc là mình cứ nhượng bộ để giữ hòa khí.',
      durationSec: 28,
      fillerCount: 5,
      pauses: [2.8, 3.6, 2.9],
      weakConcept: 'Phân biệt “đoàn kết có nguyên tắc” và “thỏa hiệp một chiều”',
    },
    demoAttempt2: {
      text: 'Theo tư tưởng Hồ Chí Minh, đại đoàn kết toàn dân tộc là chiến lược lâu dài, lấy liên minh công – nông – trí làm nòng cốt. Điểm quan trọng là [1.4s] đoàn kết có nguyên tắc nghĩa là lấy lợi ích chung và độc lập dân tộc làm điểm quy tụ; khác với thỏa hiệp một chiều là nhượng bộ vô điều kiện [1.2s] làm mất mục tiêu cốt lõi. Vì vậy ta cầu đồng tồn dị nhưng vẫn giữ vững nguyên tắc.',
      durationSec: 27,
      fillerCount: 1,
      pauses: [1.4, 1.2],
      weakConcept: null,
    },
  },
  'supply-demand': {
    id: 'supply-demand',
    title: 'Kinh tế vi mô — Quy luật Cung và Cầu',
    mirrorPrompt:
      'Hãy tự giải thích bằng lời của bạn: sự khác nhau giữa “di chuyển dọc đường cầu” và “dịch chuyển cả đường cầu”, kèm 1 ví dụ thực tế.',
    openingQuestion:
      'Nếu giá trà sữa tăng từ 30.000đ lên 45.000đ làm bạn uống ít lại, theo bạn điều đó làm *cả đường cầu dịch chuyển sang trái* hay chỉ *di chuyển dọc theo đường cầu*?',
    openingHint:
      'Phân biệt yếu tố “giá của chính hàng hóa đó” với “các yếu tố ngoài giá” (thu nhập, thị hiếu, giá hàng thay thế).',
    quickReplies: [
      'Cả đường cầu dịch chuyển sang trái',
      'Chỉ di chuyển dọc theo đường cầu',
      'Em hay bị nhầm hai khái niệm này',
    ],
    concepts: [
      {
        id: 'movement',
        label: 'Giá của chính hàng hóa đổi → di chuyển dọc đường cầu',
        keywords: ['di chuyển dọc', 'giá của chính', 'lượng cầu', 'không dịch chuyển'],
        followUp:
          'Chuẩn! Vậy nếu giá trà sữa *không đổi*, nhưng bỗng nhiên thu nhập sinh viên tăng gấp đôi, chuyện gì xảy ra với đường cầu?',
        hint: 'Thu nhập là yếu tố ngoài giá → thay đổi mức cầu ở mọi mức giá.',
        gapLabel: 'Nhầm lẫn giữa “thay đổi lượng cầu” và “thay đổi cầu”',
      },
      {
        id: 'shift',
        label: 'Yếu tố ngoài giá đổi → dịch chuyển cả đường cầu',
        keywords: ['dịch chuyển', 'thu nhập', 'thị hiếu', 'hàng thay thế', 'ngoài giá'],
        followUp:
          'Rất tốt! Thử đổi giả thiết: nếu giá cà phê giảm mạnh (cà phê là đồ uống thay thế cho trà sữa), đường cầu trà sữa dịch sang hướng nào?',
        hint: 'Người dùng chuyển sang uống cà phê rẻ hơn → nhu cầu trà sữa giảm ở mọi mức giá.',
        gapLabel: 'Chưa nối được tác động của hàng hóa thay thế',
      },
      {
        id: 'equilibrium',
        label: 'Cơ chế tự điều chỉnh về giá cân bằng khi dư thừa / khan hiếm',
        keywords: ['cân bằng', 'dư thừa', 'khan hiếm', 'tự điều chỉnh', 'cung bằng cầu'],
        followUp:
          'Hay lắm! Nếu nhà nước đặt giá trần thấp hơn giá cân bằng, thị trường sẽ xuất hiện dư thừa hay khan hiếm?',
        hint: 'Giá thấp làm người mua muốn nhiều hơn nhưng người bán không muốn bán nhiều.',
        gapLabel: 'Chưa hiểu rõ tình trạng thiếu hụt khi áp giá trần',
      },
    ],
    demoAttempt1: {
      text: 'Khi giá trà sữa tăng thì [2.6s] ừm lượng cầu giảm nên nó di chuyển dọc đường cầu. Còn nếu… [3.4s] à thu nhập tăng hoặc giá cà phê đổi thì nó [2.7s] ờ kiểu là dịch chuyển đường cầu… nhưng mà em hay quên hướng trái phải khi nói về hàng thay thế.',
      durationSec: 23,
      fillerCount: 4,
      pauses: [2.6, 3.4, 2.7],
      weakConcept: 'Hướng dịch chuyển đường cầu khi giá hàng thay thế đổi',
    },
    demoAttempt2: {
      text: 'Giá của chính trà sữa thay đổi chỉ làm di chuyển dọc theo đường cầu, tức là đổi lượng cầu. Còn yếu tố ngoài giá như thu nhập hay giá cà phê giảm [1.3s] sẽ làm dịch chuyển cả đường cầu; cụ thể cà phê rẻ hơn khiến đường cầu trà sữa dịch sang trái ở mọi mức giá.',
      durationSec: 22,
      fillerCount: 0,
      pauses: [1.3],
      weakConcept: null,
    },
  },
};

// State
const state = {
  topicId: 'hcm',
  customTopic: null,
  activeTab: 'socratic',
  messages: [],
  mastered: new Set(),
  gaps: [],
  baseline: { ...BASELINE_PRESETS.hesitant },
  baselineConfigured: false,
  mirrorMode: 'camera', // 'camera' | 'audio'
  mediaStream: null,
  mediaRecorder: null,
  recordedChunks: [],
  recordedBlobUrl: null,
  isRecording: false,
  recStartMs: 0,
  recTimerId: null,
  lastSpeechMs: 0,
  pauses: [],
  liveTranscript: '',
  liveFillerCount: 0,
  recognition: null,
  chatRecognition: null,
  audioCtx: null,
  analyser: null,
  waveRaf: null,
  attempts: [],
  geminiApiKey: '',
};

// DOM helper
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function getCurrentTopic() {
  if (state.topicId === 'custom' && state.customTopic) return state.customTopic;
  return TOPICS[state.topicId] || TOPICS.hcm;
}

/* ==================== INITIALIZATION ==================== */
function init() {
  loadPersistedState();
  bindEvents();
  updateBaselineUI();
  loadTopic(state.topicId, true);
}

function loadPersistedState() {
  try {
    const savedBase = localStorage.getItem('lumix_baseline');
    if (savedBase) {
      state.baseline = JSON.parse(savedBase);
      state.baselineConfigured = true;
    }
    const savedAttempts = localStorage.getItem('lumix_attempts');
    if (savedAttempts) {
      state.attempts = JSON.parse(savedAttempts);
      renderHistory();
    }
  } catch (_) {}
}

function persistState() {
  try {
    if (state.baselineConfigured) {
      localStorage.setItem('lumix_baseline', JSON.stringify(state.baseline));
    }
    localStorage.setItem('lumix_attempts', JSON.stringify(state.attempts.slice(0, 8)));
  } catch (_) {}
}

/* ==================== EVENT BINDINGS ==================== */
function bindEvents() {
  // Primary tabs
  $('#tab-socratic').addEventListener('click', () => switchTab('socratic'));
  $('#tab-mirror').addEventListener('click', () => switchTab('mirror'));
  $('#go-to-mirror-btn').addEventListener('click', () => switchTab('mirror'));

  // Journey chips
  $$('.step-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const action = chip.dataset.action;
      if (action === 'baseline') openModal('baseline-modal');
      else if (action === 'socratic') switchTab('socratic');
      else if (action === 'mirror' || action === 'review') switchTab('mirror');
    });
  });

  // Topic select
  $('#topic-select').addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
      openModal('custom-topic-modal');
    } else {
      loadTopic(e.target.value, true);
    }
  });

  // Chat events
  $('#chat-form').addEventListener('submit', handleChatSubmit);
  $('#chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSubmit(e);
    }
  });
  $('#reset-chat-btn').addEventListener('click', () => loadTopic(state.topicId, true));
  $('#voice-to-chat-btn').addEventListener('click', toggleChatVoiceInput);

  // Baseline & Settings modals
  $('#open-baseline-btn').addEventListener('click', () => openModal('baseline-modal'));
  $('#edit-baseline-inline').addEventListener('click', () => openModal('baseline-modal'));
  $('#open-settings-btn').addEventListener('click', () => openModal('settings-modal'));

  $$('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  $$('.preset-card').forEach((card) => {
    card.addEventListener('click', () => {
      const preset = BASELINE_PRESETS[card.dataset.preset];
      if (!preset) return;
      $$('.preset-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      $('#input-base-filler').value = preset.fillerPerMin;
      $('#input-base-pause').value = preset.avgPauseSec;
      $('#input-base-wpm').value = preset.wpm;
      syncSliderLabels();
    });
  });

  ['input-base-filler', 'input-base-pause', 'input-base-wpm'].forEach((id) => {
    $('#' + id).addEventListener('input', syncSliderLabels);
  });

  $('#save-baseline-btn').addEventListener('click', () => {
    state.baseline = {
      fillerPerMin: parseFloat($('#input-base-filler').value),
      avgPauseSec: parseFloat($('#input-base-pause').value),
      wpm: parseInt($('#input-base-wpm').value, 10),
    };
    state.baselineConfigured = true;
    persistState();
    updateBaselineUI();
    closeModal('baseline-modal');
    if (state.attempts.length > 0) renderComparison(state.attempts[0]);
  });

  $('#apply-custom-topic-btn').addEventListener('click', applyCustomTopic);
  $('#save-settings-btn').addEventListener('click', () => {
    state.geminiApiKey = $('#gemini-api-key').value.trim();
    closeModal('settings-modal');
  });
  $('#clear-all-data-btn').addEventListener('click', () => {
    localStorage.clear();
    state.attempts = [];
    state.baselineConfigured = false;
    state.baseline = { ...BASELINE_PRESETS.hesitant };
    deleteCurrentRecording();
    renderHistory();
    updateBaselineUI();
    resetMetricDisplay();
    closeModal('settings-modal');
  });

  // Mirror mode toggle
  $('#mode-camera-btn').addEventListener('click', () => setMirrorMode('camera'));
  $('#mode-audio-btn').addEventListener('click', () => setMirrorMode('audio'));

  // Mirror actions
  $('#enable-camera-btn').addEventListener('click', enableMediaDevices);
  $('#run-demo-simulation-btn').addEventListener('click', () => runSimulatedAttempt(1));
  $('#simulate-attempt2-btn').addEventListener('click', () => runSimulatedAttempt(2));
  $('#record-toggle-btn').addEventListener('click', toggleRecording);
  $('#delete-recording-btn').addEventListener('click', deleteCurrentRecording);

  // Close modal on backdrop click
  $$('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.hidden = true;
    });
  });
}

function syncSliderLabels() {
  $('#lbl-base-filler').textContent = parseFloat($('#input-base-filler').value).toFixed(1);
  $('#lbl-base-pause').textContent = parseFloat($('#input-base-pause').value).toFixed(1);
  $('#lbl-base-wpm').textContent = $('#input-base-wpm').value;
}

function openModal(id) {
  if (id === 'baseline-modal') {
    $('#input-base-filler').value = state.baseline.fillerPerMin;
    $('#input-base-pause').value = state.baseline.avgPauseSec;
    $('#input-base-wpm').value = state.baseline.wpm;
    syncSliderLabels();
  }
  $('#' + id).hidden = false;
}

function closeModal(id) {
  $('#' + id).hidden = true;
}

function switchTab(tab) {
  state.activeTab = tab;
  $('#tab-socratic').classList.toggle('active', tab === 'socratic');
  $('#tab-socratic').setAttribute('aria-selected', tab === 'socratic');
  $('#tab-mirror').classList.toggle('active', tab === 'mirror');
  $('#tab-mirror').setAttribute('aria-selected', tab === 'mirror');

  $('#view-socratic').classList.toggle('active', tab === 'socratic');
  $('#view-mirror').classList.toggle('active', tab === 'mirror');

  updateJourneyStrip();
}

function updateJourneyStrip() {
  $('#step-1').classList.toggle('done', state.baselineConfigured);
  $('#step-2').classList.toggle('active', state.activeTab === 'socratic');
  $('#step-2').classList.toggle('done', state.activeTab === 'mirror' && state.messages.length > 1);
  $('#step-3').classList.toggle('active', state.activeTab === 'mirror' && state.attempts.length === 0);
  $('#step-4').classList.toggle('active', state.activeTab === 'mirror' && state.attempts.length > 0);
}

function updateBaselineUI() {
  const pill = $('#open-baseline-btn');
  const label = $('#baseline-pill-label');
  if (state.baselineConfigured) {
    pill.classList.add('configured');
    label.textContent = `Mốc đầu vào: ${state.baseline.fillerPerMin.toFixed(1)} ậm ừ/p · ${state.baseline.avgPauseSec.toFixed(1)}s`;
  } else {
    pill.classList.remove('configured');
    label.textContent = 'Mốc đầu vào: Mẫu mặc định';
  }
  $('#m-filler-base').textContent = state.baseline.fillerPerMin.toFixed(1);
  $('#m-pause-base').textContent = state.baseline.avgPauseSec.toFixed(1) + 's';
  $('#m-wpm-base').textContent = state.baseline.wpm;
  updateJourneyStrip();
}

/* ==================== TOPIC & SOCRATIC AI ==================== */
function loadTopic(topicId, resetChat = false) {
  state.topicId = topicId;
  const topic = getCurrentTopic();
  $('#mirror-prompt-text').innerHTML = topic.mirrorPrompt;

  if (resetChat) {
    state.messages = [];
    state.mastered = new Set();
    state.gaps = [];
    addAiMessage(topic.openingQuestion, 'probe', topic.openingHint);
    renderQuickReplies(topic.quickReplies || []);
    renderConceptMap();
    renderGaps();
  }
}

function applyCustomTopic() {
  const name = $('#custom-topic-name').value.trim();
  const q = $('#custom-topic-question').value.trim();
  const kwRaw = $('#custom-topic-keywords').value.trim();
  if (!name || !q) return;

  const kwList = kwRaw
    ? kwRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : ['nguyên nhân', 'bản chất', 'ví dụ', 'ứng dụng'];

  state.customTopic = {
    id: 'custom',
    title: name,
    mirrorPrompt: `Hãy tự nói lại bằng lời của bạn để trả lời câu hỏi: <strong>“${escapeHtml(q)}”</strong>`,
    openingQuestion: `${q} Bạn đang hiểu vấn đề này theo cách nào?`,
    openingHint: `Thử bắt đầu bằng việc giải thích khái niệm chính (${kwList.slice(0, 2).join(', ')}).`,
    quickReplies: [],
    concepts: kwList.slice(0, 4).map((kw, i) => ({
      id: `custom-${i}`,
      label: `Hiểu và vận dụng được ý “${kw}”`,
      keywords: [kw.toLowerCase()],
      followUp: `Bạn đã nhắc đến “${kw}”. Hãy thử giải thích sâu hơn: điều gì xảy ra nếu thiếu yếu tố này?`,
      hint: `Hãy đưa ra một ví dụ cụ thể liên quan đến “${kw}”.`,
      gapLabel: `Cần làm rõ ý “${kw}”`,
    })),
    demoAttempt1: {
      text: `Theo em thì ${name} là [2.7s] ừm… liên quan đến ${kwList[0] || 'khái niệm chính'}, nhưng mà chỗ [3.5s] à… ${kwList[1] || 'cơ chế hoạt động'} thì em vẫn hơi lúng túng khi giải thích lại.`,
      durationSec: 20,
      fillerCount: 4,
      pauses: [2.7, 3.5],
      weakConcept: kwList[1] || 'cơ chế cốt lõi',
    },
    demoAttempt2: {
      text: `${name} được hiểu rõ qua ${kwList[0] || 'bản chất'} và ${kwList[1] || 'ứng dụng'}. Điểm mấu chốt là [1.2s] chúng tác động trực tiếp với nhau và có thể minh họa rõ bằng ví dụ thực tế.`,
      durationSec: 19,
      fillerCount: 0,
      pauses: [1.2],
      weakConcept: null,
    },
  };

  closeModal('custom-topic-modal');
  loadTopic('custom', true);
}

function addAiMessage(text, tag = 'probe', hint = '') {
  state.messages.push({ role: 'ai', text, tag, hint });
  renderChat();
}

function addUserMessage(text) {
  state.messages.push({ role: 'user', text });
  renderChat();
}

function renderChat() {
  const box = $('#chat-messages');
  box.innerHTML = '';
  state.messages.forEach((m, idx) => {
    const el = document.createElement('div');
    el.className = `msg msg-${m.role}`;
    if (m.role === 'ai') {
      const tagMap = {
        probe: ['probe', 'Hỏi ngược'],
        gap: ['gap', 'Phát hiện chỗ hổng'],
        good: ['good', 'Đang nắm chắc'],
      };
      const [cls, label] = tagMap[m.tag] || tagMap.probe;
      el.innerHTML = `
        <div class="msg-meta">
          <span>LuMix AI</span>
          <span class="msg-tag ${cls}">${label}</span>
        </div>
        <div class="msg-bubble">${escapeHtml(m.text)}</div>
        ${m.hint ? `
          <button type="button" class="hint-toggle" data-hint-idx="${idx}">💡 Xem gợi ý nhỏ (không lộ đáp án)</button>
          <div class="hint-box" id="hint-${idx}" hidden>${escapeHtml(m.hint)}</div>
        ` : ''}
      `;
    } else {
      el.innerHTML = `
        <div class="msg-meta"><span>Bạn</span></div>
        <div class="msg-bubble">${escapeHtml(m.text)}</div>
      `;
    }
    box.appendChild(el);
  });

  box.querySelectorAll('.hint-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = $('#hint-' + btn.dataset.hintIdx);
      if (target) target.hidden = !target.hidden;
    });
  });

  box.scrollTop = box.scrollHeight;
}

function renderQuickReplies(list) {
  const container = $('#quick-replies');
  container.innerHTML = '';
  if (!list.length) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  list.forEach((text) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-chip';
    btn.textContent = text;
    btn.addEventListener('click', () => {
      $('#chat-input').value = text;
      handleChatSubmit(new Event('submit'));
    });
    container.appendChild(btn);
  });
}

async function handleChatSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = $('#chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addUserMessage(text);

  // If user configured a Gemini API key, try live Socratic call first
  if (state.geminiApiKey) {
    const liveReply = await tryGeminiSocraticReply(text);
    if (liveReply) {
      addAiMessage(liveReply.reply, liveReply.tag, liveReply.hint);
      renderConceptMap();
      renderGaps();
      return;
    }
  }

  // Local instant Socratic engine
  setTimeout(() => runLocalSocraticTurn(text), 320);
}

function runLocalSocraticTurn(userText) {
  const topic = getCurrentTopic();
  const lower = userText.toLowerCase();

  let matchedAny = false;
  let newlyMastered = null;

  topic.concepts.forEach((c) => {
    const hit = c.keywords.some((kw) => lower.includes(kw.toLowerCase()));
    if (hit) {
      matchedAny = true;
      if (!state.mastered.has(c.id)) {
        state.mastered.add(c.id);
        newlyMastered = c;
        state.gaps = state.gaps.filter((g) => g.id !== c.id);
      }
    }
  });

  // Detect explicit uncertainty phrases
  const isUncertain =
    lower.includes('chưa rõ') ||
    lower.includes('không biết') ||
    lower.includes('bị nhầm') ||
    lower.includes('quên') ||
    lower.includes('lúng túng');

  const unmastered = topic.concepts.filter((c) => !state.mastered.has(c.id));

  if (unmastered.length === 0) {
    addAiMessage(
      'Tuyệt vời! Bạn đã chạm đủ các ý lõi của chủ đề này qua phần hỏi đáp Socratic. Bước tiếp theo cực kỳ quan trọng: hãy bấm “Mở Gương phản chiếu →” để tự nói lại liền mạch bằng lời của mình nhé!',
      'good',
      'Khi nói trước Gương, thử không nhìn ghi chú để kiểm tra trí nhớ thực sự.'
    );
    renderQuickReplies([]);
  } else if (isUncertain) {
    const focusGap = unmastered[0];
    recordGap(focusGap);
    addAiMessage(
      `Không sao cả, nhận ra chỗ mình chưa rõ chính là bước học tốt nhất! Hãy thử đặt mình vào một tình huống ngược lại: ${focusGap.followUp}`,
      'gap',
      focusGap.hint
    );
    renderQuickReplies([]);
  } else if (newlyMastered) {
    const next = unmastered[0];
    addAiMessage(
      `${newlyMastered.followUp}`,
      'good',
      next ? next.hint : newlyMastered.hint
    );
    renderQuickReplies([]);
  } else {
    // Student gave a partial or surface answer -> gently mark gap and probe deeper
    const focusGap = unmastered[0];
    recordGap(focusGap);
    addAiMessage(
      `Ý bạn đang có một phần đúng, nhưng mình thử hỏi ngược nhé: nếu áp dụng cách hiểu đó vào thực tế thì có lỗ hổng nào không? Bạn nghĩ sao về điểm “${focusGap.label}”?`,
      matchedAny ? 'probe' : 'gap',
      focusGap.hint
    );
    renderQuickReplies([]);
  }

  // Carry detected gap into Mirror prompt
  if (state.gaps.length > 0) {
    $('#mirror-prompt-text').innerHTML =
      `Trọng tâm cần nói lại rõ hơn: <strong>${escapeHtml(state.gaps[0].label)}</strong>. Hãy giải thích lại bằng lời của bạn trước Gương và so sánh với mốc đầu vào.`;
  }

  renderConceptMap();
  renderGaps();
}

function recordGap(concept) {
  if (!state.gaps.some((g) => g.id === concept.id)) {
    state.gaps.push({ id: concept.id, label: concept.gapLabel, hint: concept.hint });
  }
}

async function tryGeminiSocraticReply(userText) {
  const topic = getCurrentTopic();
  const sys = `Bạn là gia sư AI theo phương pháp Socratic của LuMix Mirror. Chủ đề: ${topic.title}. Quy tắc bắt buộc: trả lời tiếng Việt ngắn gọn (2-3 câu), hỏi ngược hoặc đổi giả thiết để người học tự suy nghĩ, tuyệt đối không đưa đáp án trọn gói ngay.`;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(state.geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${sys}\n\nNgười học trả lời: ${userText}` }] }],
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) return null;
    return { reply, tag: 'probe', hint: '' };
  } catch (_) {
    return null;
  }
}

function renderConceptMap() {
  const topic = getCurrentTopic();
  const list = $('#concept-list');
  list.innerHTML = '';
  topic.concepts.forEach((c) => {
    const isMastered = state.mastered.has(c.id);
    const isGap = state.gaps.some((g) => g.id === c.id);
    const li = document.createElement('li');
    li.className = `concept-item ${isMastered ? 'mastered' : isGap ? 'gap' : ''}`;
    li.innerHTML = `
      <span class="concept-status-icon">${isMastered ? '✓' : isGap ? '!' : '·'}</span>
      <span>${escapeHtml(c.label)}</span>
    `;
    list.appendChild(li);
  });

  const total = topic.concepts.length;
  const count = state.mastered.size;
  $('#mastery-summary').textContent = `${count} / ${total} ý lõi`;
  $('#mastery-progress').style.width = `${total ? Math.round((count / total) * 100) : 0}%`;
}

function renderGaps() {
  const box = $('#gaps-container');
  const badge = $('#gap-count-badge');
  const pill = $('#gap-status-pill');

  if (!state.gaps.length) {
    badge.hidden = true;
    pill.textContent = state.mastered.size ? 'Ổn định' : 'Đang dò';
    box.innerHTML = `<p class="muted-text">${
      state.mastered.size
        ? 'Chưa phát hiện lỗ hổng nổi bật. Bạn có thể chuyển sang Gương để kiểm chứng lại bằng lời nói.'
        : 'Hãy trả lời câu hỏi Socratic ở bên trái. Khi phát hiện ý còn mơ hồ, hệ thống sẽ đánh dấu tại đây.'
    }</p>`;
    return;
  }

  badge.hidden = false;
  badge.textContent = state.gaps.length;
  pill.textContent = `${state.gaps.length} chỗ cần ôn`;
  box.innerHTML = state.gaps
    .map(
      (g) => `
      <div class="gap-item">
        <strong>${escapeHtml(g.label)}</strong>
        <span>Gợi ý: ${escapeHtml(g.hint)}</span>
      </div>`
    )
    .join('');
}

function toggleChatVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Trình duyệt hiện tại chưa hỗ trợ nhận dạng giọng nói trực tiếp. Bạn có thể gõ câu trả lời vào ô chat.');
    return;
  }
  if (state.chatRecognition) {
    state.chatRecognition.stop();
    state.chatRecognition = null;
    $('#voice-chat-label').textContent = 'Nói';
    return;
  }
  const rec = new SpeechRecognition();
  rec.lang = 'vi-VN';
  rec.interimResults = false;
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    $('#chat-input').value = ($('#chat-input').value + ' ' + text).trim();
  };
  rec.onend = () => {
    state.chatRecognition = null;
    $('#voice-chat-label').textContent = 'Nói';
  };
  state.chatRecognition = rec;
  $('#voice-chat-label').textContent = 'Đang nghe...';
  rec.start();
}

/* ==================== MIRROR CAMERA / AUDIO ==================== */
function setMirrorMode(mode) {
  state.mirrorMode = mode;
  $('#mode-camera-btn').classList.toggle('active', mode === 'camera');
  $('#mode-audio-btn').classList.toggle('active', mode === 'audio');

  if (state.mediaStream) {
    $('#mirror-video').hidden = mode !== 'camera';
    $('#audio-stage').hidden = mode !== 'audio';
  }
}

async function enableMediaDevices() {
  try {
    const constraints = {
      audio: true,
      video: state.mirrorMode === 'camera' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    state.mediaStream = stream;

    $('#mirror-placeholder').hidden = true;
    $('#playback-video').hidden = true;
    $('#playback-badge').hidden = true;

    if (state.mirrorMode === 'camera') {
      const video = $('#mirror-video');
      video.srcObject = stream;
      video.hidden = false;
      $('#audio-stage').hidden = true;
    } else {
      $('#mirror-video').hidden = true;
      $('#audio-stage').hidden = false;
      startAudioVisualizer(stream);
    }

    $('#record-toggle-btn').disabled = false;
  } catch (err) {
    alert('Không thể truy cập Camera/Micro (' + err.message + '). Bạn có thể bấm “Chạy mô phỏng mẫu (Không cần cam)” để trải nghiệm đầy đủ.');
  }
}

function startAudioVisualizer(stream) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    state.audioCtx = new AudioContext();
    const src = state.audioCtx.createMediaStreamSource(stream);
    const analyser = state.audioCtx.createAnalyser();
    analyser.fftSize = 64;
    src.connect(analyser);
    state.analyser = analyser;

    const canvas = $('#audio-waveform');
    const ctx = canvas.getContext('2d');
    const data = new Uint8Array(analyser.frequencyBinCount);

    const draw = () => {
      state.waveRaf = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(data);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barW = canvas.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const h = Math.max(4, (data[i] / 255) * canvas.height);
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(i * barW + 2, (canvas.height - h) / 2, barW - 4, h);
      }
    };
    draw();
  } catch (_) {}
}

function toggleRecording() {
  if (state.isRecording) stopRecording();
  else startRecording();
}

function startRecording() {
  if (!state.mediaStream) return;
  state.isRecording = true;
  state.recordedChunks = [];
  state.pauses = [];
  state.liveTranscript = '';
  state.liveFillerCount = 0;
  state.recStartMs = Date.now();
  state.lastSpeechMs = Date.now();

  $('#playback-video').hidden = true;
  $('#playback-badge').hidden = true;
  $('#mirror-video').hidden = state.mirrorMode !== 'camera';
  $('#audio-stage').hidden = state.mirrorMode !== 'audio';
  $('#recording-hud').hidden = false;
  $('#record-toggle-btn').classList.add('recording');
  $('#record-btn-label').textContent = 'Dừng & Xem lại';
  $('#transcript-body').innerHTML = '<p class="muted-text">Đang ghi nhận lời nói của bạn…</p>';

  // MediaRecorder
  const mime = state.mirrorMode === 'camera' && MediaRecorder.isTypeSupported('video/webm')
    ? 'video/webm'
    : 'audio/webm';
  const recorder = new MediaRecorder(state.mediaStream, { mimeType: mime });
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) state.recordedChunks.push(e.data);
  };
  recorder.onstop = finalizeRecording;
  recorder.start();
  state.mediaRecorder = recorder;

  // Live Web Speech API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const rec = new SpeechRecognition();
    rec.lang = 'vi-VN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const now = Date.now();
      const gapSec = (now - state.lastSpeechMs) / 1000;
      if (gapSec >= 1.6 && state.liveTranscript.length > 0) {
        state.pauses.push(Number(gapSec.toFixed(1)));
      }
      state.lastSpeechMs = now;

      let finalStr = '';
      for (let i = 0; i < e.results.length; i++) {
        finalStr += e.results[i][0].transcript + ' ';
      }
      state.liveTranscript = finalStr.trim();
      state.liveFillerCount = countFillers(state.liveTranscript);
      $('#live-filler-chip').textContent = `Ậm ừ: ${state.liveFillerCount}`;
      renderTranscriptText(state.liveTranscript);
    };
    rec.onerror = () => {};
    try {
      rec.start();
      state.recognition = rec;
    } catch (_) {}
  }

  // Timer & live pause monitor
  state.recTimerId = setInterval(() => {
    const elapsedSec = Math.floor((Date.now() - state.recStartMs) / 1000);
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    $('#rec-timer').textContent = `${mm}:${ss}`;
    const silentSec = ((Date.now() - state.lastSpeechMs) / 1000).toFixed(1);
    $('#live-pause-chip').textContent = `Im lặng: ${silentSec}s`;
  }, 250);
}

function stopRecording() {
  state.isRecording = false;
  clearInterval(state.recTimerId);
  $('#recording-hud').hidden = true;
  $('#record-toggle-btn').classList.remove('recording');
  $('#record-btn-label').textContent = 'Nói lại lần nữa';

  if (state.recognition) {
    try { state.recognition.stop(); } catch (_) {}
    state.recognition = null;
  }
  if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
    state.mediaRecorder.stop();
  }
}

function finalizeRecording() {
  const durationSec = Math.max(4, Math.round((Date.now() - state.recStartMs) / 1000));
  const mime = state.mirrorMode === 'camera' ? 'video/webm' : 'audio/webm';
  const blob = new Blob(state.recordedChunks, { type: mime });
  if (state.recordedBlobUrl) URL.revokeObjectURL(state.recordedBlobUrl);
  state.recordedBlobUrl = URL.createObjectURL(blob);

  // Switch mirror to playback view
  $('#mirror-video').hidden = true;
  $('#audio-stage').hidden = true;
  const pv = $('#playback-video');
  pv.src = state.recordedBlobUrl;
  pv.hidden = false;
  $('#playback-badge').hidden = false;
  $('#delete-recording-btn').hidden = false;

  const text = state.liveTranscript || '(Không nhận diện được chữ do môi trường ồn hoặc trình duyệt không hỗ trợ Speech-to-Text tiếng Việt — bạn vẫn xem lại được video/âm thanh của mình ở trên.)';
  const wordCount = state.liveTranscript ? state.liveTranscript.split(/\s+/).filter(Boolean).length : Math.round(durationSec * 1.8);
  const fillerCount = state.liveFillerCount;
  const avgPauseSec = state.pauses.length
    ? Number((state.pauses.reduce((a, b) => a + b, 0) / state.pauses.length).toFixed(1))
    : Number(Math.max(0.8, state.baseline.avgPauseSec * 0.85).toFixed(1));
  const fillerPerMin = Number(((fillerCount / durationSec) * 60).toFixed(1));
  const wpm = Math.round((wordCount / durationSec) * 60);

  const attempt = {
    id: Date.now(),
    number: state.attempts.length + 1,
    timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    durationSec,
    fillerCount,
    fillerPerMin,
    avgPauseSec,
    wpm,
    text,
    weakConcept: state.gaps[0]?.label || null,
    simulated: false,
  };

  state.attempts.unshift(attempt);
  $('#attempt-number-label').textContent = attempt.number;
  renderTranscriptText(text);
  renderComparison(attempt);
  renderHistory();
  persistState();
  updateJourneyStrip();
}

/* ==================== SIMULATION (NO CAMERA NEEDED) ==================== */
function runSimulatedAttempt(stage = 1) {
  const topic = getCurrentTopic();
  const sample = stage === 2 ? topic.demoAttempt2 : topic.demoAttempt1;
  const wordCount = sample.text.replace(/\[.*?\]/g, '').split(/\s+/).filter(Boolean).length;
  const fillerPerMin = Number(((sample.fillerCount / sample.durationSec) * 60).toFixed(1));
  const avgPauseSec = Number((sample.pauses.reduce((a, b) => a + b, 0) / sample.pauses.length).toFixed(1));
  const wpm = Math.round((wordCount / sample.durationSec) * 60);

  $('#mirror-placeholder').hidden = true;
  $('#mirror-video').hidden = true;
  $('#playback-video').hidden = true;
  $('#audio-stage').hidden = false;
  $('#playback-badge').hidden = false;
  $('#delete-recording-btn').hidden = false;
  $('#simulate-attempt2-btn').hidden = stage === 2;

  const attempt = {
    id: Date.now(),
    number: stage,
    timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    durationSec: sample.durationSec,
    fillerCount: sample.fillerCount,
    fillerPerMin,
    avgPauseSec,
    wpm,
    text: sample.text,
    weakConcept: sample.weakConcept,
    simulated: true,
  };

  state.attempts.unshift(attempt);
  $('#attempt-number-label').textContent = `${stage} (Mô phỏng)`;
  renderTranscriptText(sample.text);
  renderComparison(attempt);
  renderHistory();
  persistState();
  updateJourneyStrip();
}

function renderTranscriptText(text) {
  let html = escapeHtml(text);
  // Highlight pause markers like [2.8s]
  html = html.replace(/\[(\d+(?:\.\d+)?s)\]/g, '<span class="pause-mark">[$1]</span>');
  // Highlight Vietnamese filler words
  const sortedFillers = [...FILLER_WORDS].sort((a, b) => b.length - a.length);
  sortedFillers.forEach((fw) => {
    const regex = new RegExp(`(^|\\s|[,.;:])(${fw})(?=\\s|[.,;:…!?]|$)`, 'gi');
    html = html.replace(regex, '$1<mark class="filler-mark">$2</mark>');
  });
  $('#transcript-body').innerHTML = html;
}

/* ==================== BASELINE COMPARISON & DIAGNOSIS ==================== */
function renderComparison(attempt) {
  const base = state.baseline;

  const dFiller = attempt.fillerPerMin - base.fillerPerMin;
  const dPause = attempt.avgPauseSec - base.avgPauseSec;
  const dWpm = attempt.wpm - base.wpm;

  $('#m-filler-cur').textContent = attempt.fillerPerMin.toFixed(1);
  $('#m-pause-cur').textContent = attempt.avgPauseSec.toFixed(1);
  $('#m-wpm-cur').textContent = attempt.wpm;

  $('#m-filler-delta').textContent = formatDelta(dFiller, '');
  $('#m-pause-delta').textContent = formatDelta(dPause, 's');
  $('#m-wpm-delta').textContent = formatDelta(dWpm, '');

  setBar('filler', base.fillerPerMin, attempt.fillerPerMin, 16, dFiller <= 1.2);
  setBar('pause', base.avgPauseSec, attempt.avgPauseSec, 4.5, dPause <= 0.45);
  setBar('wpm', base.wpm, attempt.wpm, 180, true);

  // Core LuMix Mirror distinction
  const card = $('#diagnosis-card');
  const tag = $('#diagnosis-tag');
  const body = $('#diagnosis-body');

  const isKnowledgeGap = dPause > 0.45 || dFiller > 2.0 || Boolean(attempt.weakConcept);

  card.classList.remove('state-gap', 'state-style');
  if (isKnowledgeGap) {
    card.classList.add('state-gap');
    tag.className = 'pill-amber';
    tag.textContent = 'Cần ôn khái niệm';
    body.innerHTML = `
      <div class="diagnosis-result">
        <strong class="headline">Ngập ngừng cao hơn mốc đầu vào của bạn</strong>
        <p>Độ dài ngắt nghỉ tăng <strong>${dPause >= 0 ? '+' : ''}${dPause.toFixed(1)}s</strong> và ậm ừ ${dFiller >= 0 ? '+' : ''}${dFiller.toFixed(1)} lần/phút so với bài đầu vào. Điều này cho thấy khả năng cao bạn đang vấp vì <strong>chưa nắm chắc khái niệm</strong>, không phải chỉ do thói quen nói.</p>
        ${attempt.weakConcept ? `<div class="diagnosis-tip"><strong>Gợi ý tự sửa:</strong> Xem lại ý <em>“${escapeHtml(attempt.weakConcept)}”</em> rồi bấm <strong>Mô phỏng lần nói 2</strong> hoặc ghi lại để thấy sự cải thiện!</div>` : ''}
      </div>
    `;
  } else {
    card.classList.add('state-style');
    tag.className = 'pill-teal';
    tag.textContent = 'Đã nắm chắc · Công bằng';
    body.innerHTML = `
      <div class="diagnosis-result">
        <strong class="headline">Mạch lạc ngang hoặc tốt hơn mốc cá nhân!</strong>
        <p>Tốc độ và nhịp ngắt nghỉ của bạn nằm trong ngưỡng tự nhiên so với bài đầu vào (${base.avgPauseSec.toFixed(1)}s/lần nghỉ). Nếu có dừng ngắn, hệ thống xem đó là <strong>phong cách truyền đạt cá nhân</strong>, không đánh giá bạn chưa hiểu bài.</p>
        <div class="diagnosis-tip"><strong>Bước tiếp theo:</strong> Bạn có thể quay lại <em>AI Hỏi ngược</em> để thử thách với giả thiết khó hơn!</div>
      </div>
    `;
  }
}

function setBar(name, baseVal, curVal, maxVal, isGood) {
  const bPct = Math.min(100, Math.max(6, (baseVal / maxVal) * 100));
  const cPct = Math.min(100, Math.max(6, (curVal / maxVal) * 100));
  $(`#bar-${name}-base`).style.width = `${bPct}%`;
  const curEl = $(`#bar-${name}-cur`);
  curEl.style.width = `${cPct}%`;
  curEl.className = `bar-fill bar-cur ${isGood ? 'good' : 'warn'}`;
}

function resetMetricDisplay() {
  ['filler', 'pause', 'wpm'].forEach((k) => {
    $(`#m-${k}-cur`).textContent = '—';
    $(`#m-${k}-delta`).textContent = '—';
    $(`#bar-${k}-base`).style.width = '0%';
    $(`#bar-${k}-cur`).style.width = '0%';
  });
  $('#diagnosis-card').classList.remove('state-gap', 'state-style');
  $('#diagnosis-tag').className = 'pill-subtle';
  $('#diagnosis-tag').textContent = 'Chờ dữ liệu';
  $('#diagnosis-body').innerHTML = '<p class="muted-text">Sau khi nói lại trước Gương, LuMix Mirror sẽ so sánh chỉ số của bạn với <strong>bài đầu vào cá nhân</strong>.</p>';
}

function renderHistory() {
  const list = $('#history-list');
  $('#attempt-count-pill').textContent = `${state.attempts.length} lần`;
  if (!state.attempts.length) {
    list.innerHTML = '<p class="muted-text">Chưa có lần nói nào được lưu.</p>';
    return;
  }
  list.innerHTML = state.attempts
    .slice(0, 5)
    .map(
      (a) => `
      <div class="history-item">
        <div>
          <strong>Lần ${a.number}${a.simulated ? ' (Mẫu)' : ''}</strong>
          <span>${a.timestamp} · ${a.durationSec}s · ${a.wpm} từ/phút</span>
        </div>
        <span class="${a.fillerPerMin <= state.baseline.fillerPerMin + 1.2 ? 'pill-teal' : 'pill-amber'}">
          ${a.fillerPerMin.toFixed(1)} ậm ừ/p
        </span>
      </div>`
    )
    .join('');
}

function deleteCurrentRecording() {
  if (state.recordedBlobUrl) {
    URL.revokeObjectURL(state.recordedBlobUrl);
    state.recordedBlobUrl = null;
  }
  $('#playback-video').hidden = true;
  $('#playback-badge').hidden = true;
  $('#delete-recording-btn').hidden = true;
  $('#simulate-attempt2-btn').hidden = true;
  if (state.mediaStream) {
    $('#mirror-video').hidden = state.mirrorMode !== 'camera';
    $('#audio-stage').hidden = state.mirrorMode !== 'audio';
  } else {
    $('#audio-stage').hidden = true;
    $('#mirror-placeholder').hidden = false;
  }
  $('#transcript-body').innerHTML = '<p class="muted-text">Đã xóa bản ghi cục bộ. Lời nói mới sẽ hiện ở đây.</p>';
}

function countFillers(text) {
  if (!text) return 0;
  let total = 0;
  const sorted = [...FILLER_WORDS].sort((a, b) => b.length - a.length);
  let remaining = text.toLowerCase();
  sorted.forEach((fw) => {
    const regex = new RegExp(`(^|\\s|[,.;:])${fw}(?=\\s|[.,;:…!?]|$)`, 'gi');
    const matches = remaining.match(regex);
    if (matches) {
      total += matches.length;
      remaining = remaining.replace(regex, ' ');
    }
  });
  return total;
}

function formatDelta(val, unit) {
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(unit === 's' ? 1 : val % 1 === 0 ? 0 : 1)}${unit}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', init);
