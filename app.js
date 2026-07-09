// ============================================================
// 꿀쌤의 AI 용어 쉽게 설명하기 - 앱 로직
// 순수 HTML/CSS/JS, 외부 라이브러리·API 없음, localStorage로만 저장
// ============================================================

const STORAGE_KEY = 'honeyTeacherAiTerms_v1';

const SCENES = ['AI와 대화하기', 'AI로 일하기', 'AI로 만들기'];
const SCENE_EMOJI = {
  'AI와 대화하기': '💬',
  'AI로 일하기': '🗂️',
  'AI로 만들기': '🎨'
};
const SCENE_DESC = {
  'AI와 대화하기': 'AI에게 질문하고 대답을 받는 가장 기본적인 사용 장면입니다.',
  'AI로 일하기': '문서, 자료, 업무를 더 빠르고 정확하게 처리하는 사용 장면입니다.',
  'AI로 만들기': '글, 이미지, 영상 같은 새로운 결과물을 직접 만들어내는 사용 장면입니다.'
};

// ------------------ 상태 관리 (localStorage) ------------------

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  } catch (e) {
    return defaultState();
  }
}

function defaultState() {
  return {
    completedCards: [],   // 예: "30_1", "10_3"
    quizBestScore: 0,
    quizLastScore: 0,
    quizTotalAttempts: 0,
    quizAnswered: {}      // { "30_1": true/false }
  };
}

let appState = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function markCardDone(setKey, order) {
  const id = setKey + '_' + order;
  if (!appState.completedCards.includes(id)) {
    appState.completedCards.push(id);
    saveState();
  }
}

function isCardDone(setKey, order) {
  return appState.completedCards.includes(setKey + '_' + order);
}

function resetAllProgress() {
  appState = defaultState();
  saveState();
}

// ------------------ 라우팅 ------------------

let currentView = 'home';
let flashcardState = { setKey: '30', idx: 0, flipped: false };
let quizState = { order: [], idx: 0, score: 0, selected: null, finished: false };
let searchState = { keyword: '', scene: '전체' };

const appEl = document.getElementById('app');
const navBtns = document.querySelectorAll('.nav-btn');

navBtns.forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.view));
});
document.getElementById('brandHome').addEventListener('click', () => navigate('home'));

function navigate(view) {
  currentView = view;
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.view === view));
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  switch (currentView) {
    case 'home': return renderHome();
    case 'flashcard': return renderFlashcardView('30');
    case 'quiz': return renderQuiz();
    case 'core10': return renderFlashcardView('10');
    case 'search': return renderSearch();
    case 'progress': return renderProgress();
    default: return renderHome();
  }
}

// ------------------ 홈 화면 ------------------

function renderHome() {
  const sceneCounts = {};
  SCENES.forEach(s => sceneCounts[s] = TERMS_30.filter(t => t.scene === s).length);

  appEl.innerHTML = `
    <section class="hero">
      <h1>꿀쌤의 AI 용어 쉽게 설명하기</h1>
      <p>AI 강사를 위한 초급자 언어 플래시카드 앱</p>
      <p>AI 용어 30개를 사용 장면에 따라 재미있게 학습하고, 어려운 AI 용어를 초보자에게 쉽게 설명하는 연습을 할 수 있습니다.</p>
      <div class="hero-goal">💡 예비 강사 여러분, 카드를 뒤집어 초급자용 설명과 30초 강의 멘트를 함께 익혀보세요.</div>
    </section>

    <h2 class="section-title">세 개의 학습 영역</h2>
    <p class="section-desc">AI 용어는 어려운 순서가 아니라, "언제 사용하는 말인지"에 따라 세 영역으로 나뉩니다.</p>
    <div class="scene-grid">
      ${SCENES.map(s => `
        <div class="scene-card" data-scene="${s}">
          <span class="scene-icon">${SCENE_EMOJI[s]}</span>
          <h3>${s}</h3>
          <p>${SCENE_DESC[s]}</p>
          <div class="scene-count">용어 ${sceneCounts[s]}개</div>
        </div>
      `).join('')}
    </div>

    <h2 class="section-title">바로 시작하기</h2>
    <div class="home-menu-grid">
      <button class="menu-tile" data-view="flashcard"><span class="tile-emoji">🗂️</span>플래시카드 학습</button>
      <button class="menu-tile" data-view="quiz"><span class="tile-emoji">✅</span>객관식 퀴즈</button>
      <button class="menu-tile" data-view="core10"><span class="tile-emoji">⭐</span>2차시 핵심 10개</button>
      <button class="menu-tile" data-view="search"><span class="tile-emoji">🔎</span>용어 검색</button>
    </div>
  `;

  appEl.querySelectorAll('.scene-card').forEach(el => {
    el.addEventListener('click', () => {
      searchState = { keyword: '', scene: el.dataset.scene };
      navigate('search');
    });
  });
  appEl.querySelectorAll('.menu-tile').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.view));
  });
}

// ------------------ 플래시카드 (30개 / 핵심10 공용) ------------------

function renderFlashcardView(setKey) {
  const data = setKey === '30' ? TERMS_30 : CORE_10;
  const title = setKey === '30' ? '플래시카드 학습' : '2차시 핵심 10개 학습';
  const desc = setKey === '30'
    ? '카드를 클릭하면 뒤집혀 초급자용 설명과 강사용 멘트를 볼 수 있습니다.'
    : '쉬운 용어부터 낯선 용어 순서로 구성된 2차시 수업용 핵심 10개입니다.';

  if (flashcardState.setKey !== setKey) {
    flashcardState = { setKey, idx: 0, flipped: false };
  }
  const idx = flashcardState.idx;
  const item = data[idx];
  const total = data.length;
  const done = isCardDone(setKey, item.order);

  appEl.innerHTML = `
    <h2 class="section-title">${title}</h2>
    <p class="section-desc">${desc}</p>
    ${setKey === '10' ? `<div class="core10-intro">추천 흐름: 내가 먼저 설명 → AI로 더 쉽게 다듬기 → 30초 발표 → 동료 피드백</div>` : ''}

    <div class="progress-bar-wrap">
      <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${((idx + 1) / total * 100).toFixed(0)}%"></div></div>
      <div class="progress-label">${idx + 1} / ${total}</div>
    </div>

    <span class="scene-tag">${SCENE_EMOJI[item.scene] || ''} ${item.scene}</span>

    <div class="flip-card-outer">
      <div class="flip-card ${flashcardState.flipped ? 'flipped' : ''}" id="flipCard">
        <div class="flip-face flip-front">
          <div class="term-main">${item.term}</div>
          <div class="term-en">${item.termEn}</div>
          <div class="flip-hint">👆 카드를 클릭하면 뒤집힙니다</div>
        </div>
        <div class="flip-face flip-back">
          <div class="info-block">
            <h4>한 줄 설명</h4>
            <p>${item.oneLiner}</p>
          </div>
          <div class="info-block">
            <h4>쉬운 비유</h4>
            <p>${item.analogy}</p>
          </div>
          <div class="info-block">
            <h4>실제 활용 사례</h4>
            <p>${item.useCase}</p>
          </div>
          <div class="info-block instructor-script">
            <h4>🎤 강사용 30초 설명 멘트</h4>
            <p>${item.instructorScript}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="card-nav-row">
      <button class="btn btn-secondary" id="prevBtn" ${idx === 0 ? 'disabled' : ''}>← 이전 카드</button>
      <button class="btn btn-honey" id="markDoneBtn">${done ? '✅ 완료됨' : '학습 완료로 표시'}</button>
      <button class="btn btn-primary" id="nextBtn" ${idx === total - 1 ? 'disabled' : ''}>다음 카드 →</button>
    </div>

    <div class="mark-done-row">
      ${done ? '<span class="done-badge">✔ 이 카드는 완료 표시되었습니다</span>' : ''}
    </div>
  `;

  document.getElementById('flipCard').addEventListener('click', () => {
    flashcardState.flipped = !flashcardState.flipped;
    render();
  });
  document.getElementById('prevBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (idx > 0) {
      flashcardState.idx -= 1;
      flashcardState.flipped = false;
      render();
    }
  });
  document.getElementById('nextBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (idx < total - 1) {
      flashcardState.idx += 1;
      flashcardState.flipped = false;
      render();
    }
  });
  document.getElementById('markDoneBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    markCardDone(setKey, item.order);
    render();
  });
  adjustFlipCardHeight();
}

function adjustFlipCardHeight() {
  const cardEl = document.getElementById('flipCard');
  if (!cardEl) return;
  const front = cardEl.querySelector('.flip-front');
  const back = cardEl.querySelector('.flip-back');
  const frontH = front ? front.scrollHeight : 0;
  const backH = back ? back.scrollHeight : 0;
  const minBase = 380;
  const target = Math.max(minBase, frontH, backH) + 4;
  cardEl.style.height = target + 'px';
}

// ------------------ 객관식 퀴즈 ------------------

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildShuffledChoices(item) {
  const indexed = item.choices.map((c, i) => ({ text: c, origIdx: i }));
  const shuffled = shuffleArray(indexed);
  return {
    choices: shuffled.map(s => s.text),
    correctPos: shuffled.findIndex(s => s.origIdx === item.answerIndex)
  };
}

function startNewQuiz() {
  const orderList = shuffleArray(TERMS_30.map(t => t.order));
  const choiceMap = {};
  orderList.forEach(order => {
    const item = TERMS_30.find(t => t.order === order);
    choiceMap[order] = buildShuffledChoices(item);
  });
  quizState = { order: orderList, idx: 0, score: 0, selected: null, finished: false, choiceMap };
}

function renderQuiz() {
  if (quizState.order.length === 0) {
    startNewQuiz();
  }

  if (quizState.finished) {
    return renderQuizResult();
  }

  const total = quizState.order.length;
  const currentOrder = quizState.order[quizState.idx];
  const item = TERMS_30.find(t => t.order === currentOrder);
  const selected = quizState.selected;
  const cInfo = quizState.choiceMap[currentOrder];
  const displayChoices = cInfo.choices;
  const correctPos = cInfo.correctPos;

  appEl.innerHTML = `
    <h2 class="section-title">객관식 퀴즈</h2>
    <p class="section-desc">문제 순서는 무작위로 섞였습니다. 정답을 선택하면 바로 설명이 표시됩니다.</p>

    <div class="quiz-top-row">
      <div class="progress-label">문제 ${quizState.idx + 1} / ${total}</div>
      <div class="quiz-score">현재 점수: ${quizState.score} / ${total}</div>
    </div>
    <div class="progress-bar-wrap">
      <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${(quizState.idx / total * 100).toFixed(0)}%"></div></div>
    </div>

    <div class="card-panel">
      <span class="scene-tag">${item.scene}</span>
      <div class="quiz-question">${item.question}</div>
      <div class="quiz-choices" id="choiceList">
        ${displayChoices.map((c, i) => {
          let cls = '';
          if (selected !== null) {
            if (i === correctPos) cls = 'correct';
            else if (i === selected) cls = 'wrong';
          }
          return `<button class="quiz-choice ${cls}" data-idx="${i}" ${selected !== null ? 'disabled' : ''}>
            <span class="choice-num">${i + 1}.</span><span>${c}</span>
          </button>`;
        }).join('')}
      </div>
      ${selected !== null ? `
        <div class="quiz-explain ${selected === correctPos ? 'is-correct' : 'is-wrong'}">
          <span class="result-label ${selected === correctPos ? 'ok' : 'no'}">${selected === correctPos ? '✅ 정답입니다!' : '❌ 오답입니다'}</span>
          <p><strong>정답:</strong> ${correctPos + 1}번 — ${displayChoices[correctPos]}</p>
          <p><strong>설명:</strong> ${item.instructorScript}</p>
        </div>
        <button class="btn btn-primary" id="nextQuizBtn">${quizState.idx === total - 1 ? '결과 보기' : '다음 문제 →'}</button>
      ` : ''}
    </div>
  `;

  appEl.querySelectorAll('.quiz-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.idx, 10);
      quizState.selected = i;
      if (i === correctPos) {
        quizState.score += 1;
      }
      render();
    });
  });

  const nextBtn = document.getElementById('nextQuizBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (quizState.idx === total - 1) {
        quizState.finished = true;
        appState.quizLastScore = quizState.score;
        appState.quizTotalAttempts += 1;
        if (quizState.score > appState.quizBestScore) {
          appState.quizBestScore = quizState.score;
        }
        saveState();
      } else {
        quizState.idx += 1;
        quizState.selected = null;
      }
      render();
    });
  }
}

function renderQuizResult() {
  const total = quizState.order.length;
  const pct = Math.round((quizState.score / total) * 100);
  appEl.innerHTML = `
    <h2 class="section-title">객관식 퀴즈</h2>
    <div class="card-panel quiz-result-panel">
      <div class="big-score">${quizState.score} / ${total}</div>
      <p class="section-desc">정답률 ${pct}% · 최고 점수: ${appState.quizBestScore} / ${total}</p>
      <button class="btn btn-honey" id="retryQuizBtn">다시 도전하기</button>
      <button class="btn btn-secondary" id="homeFromQuizBtn">홈으로</button>
    </div>
  `;
  document.getElementById('retryQuizBtn').addEventListener('click', () => {
    startNewQuiz();
    render();
  });
  document.getElementById('homeFromQuizBtn').addEventListener('click', () => navigate('home'));
}

// ------------------ 용어 검색 ------------------

function renderSearch() {
  const keyword = searchState.keyword.trim().toLowerCase();
  const scene = searchState.scene;

  let results = TERMS_30.filter(item => {
    const sceneOk = scene === '전체' || item.scene === scene;
    if (!sceneOk) return false;
    if (!keyword) return true;
    const haystack = (item.term + ' ' + item.oneLiner + ' ' + item.analogy).toLowerCase();
    return haystack.includes(keyword);
  });

  appEl.innerHTML = `
    <h2 class="section-title">용어 검색</h2>
    <p class="section-desc">용어명, 한 줄 설명, 비유 내용으로 검색하고 사용 장면별로 필터링할 수 있습니다.</p>

    <div class="search-bar">
      <input type="text" class="search-input" id="searchInput" placeholder="예: 챗봇, 요리사, 초안 ..." value="${searchState.keyword}">
    </div>
    <div class="filter-row" id="filterRow">
      <button class="filter-chip ${scene === '전체' ? 'active' : ''}" data-scene="전체">전체</button>
      ${SCENES.map(s => `<button class="filter-chip ${scene === s ? 'active' : ''}" data-scene="${s}">${SCENE_EMOJI[s]} ${s}</button>`).join('')}
    </div>

    <p class="progress-label">검색 결과: ${results.length}개</p>

    <div class="search-result-list" id="resultList">
      ${results.length === 0 ? '<div class="no-result">검색 결과가 없습니다. 다른 단어로 검색해 보세요.</div>' : results.map(item => `
        <div class="search-result-item" data-order="${item.order}">
          <span class="sr-term">${item.term}</span><span class="sr-scene">${item.scene}</span>
          <div class="sr-oneliner">${item.oneLiner}</div>
        </div>
      `).join('')}
    </div>
  `;

  const input = document.getElementById('searchInput');
  input.addEventListener('input', () => {
    searchState.keyword = input.value;
    renderSearch();
    document.getElementById('searchInput').focus();
    const val = document.getElementById('searchInput');
    val.setSelectionRange(val.value.length, val.value.length);
  });

  document.getElementById('filterRow').querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      searchState.scene = btn.dataset.scene;
      renderSearch();
    });
  });

  document.querySelectorAll('.search-result-item').forEach(el => {
    el.addEventListener('click', () => {
      const order = parseInt(el.dataset.order, 10);
      const item = TERMS_30.find(t => t.order === order);
      showDetailModal(item);
    });
  });
}

function showDetailModal(item) {
  const overlay = document.createElement('div');
  overlay.className = 'detail-overlay';
  overlay.innerHTML = `
    <div class="detail-box">
      <button class="detail-close" id="detailCloseBtn">×</button>
      <span class="scene-tag">${item.scene}</span>
      <h2 style="color:var(--deep-navy); margin-top:8px;">${item.term} <small style="font-size:15px; color:var(--text-sub);">(${item.termEn})</small></h2>
      <div class="info-block"><h4>한 줄 설명</h4><p>${item.oneLiner}</p></div>
      <div class="info-block"><h4>쉬운 비유</h4><p>${item.analogy}</p></div>
      <div class="info-block"><h4>실제 활용 사례</h4><p>${item.useCase}</p></div>
      <div class="info-block instructor-script"><h4>🎤 강사용 30초 설명 멘트</h4><p>${item.instructorScript}</p></div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.id === 'detailCloseBtn') {
      overlay.remove();
    }
  });
}

// ------------------ 학습 완료 현황 ------------------

function renderProgress() {
  const doneCount30 = TERMS_30.filter(t => isCardDone('30', t.order)).length;
  const doneCount10 = CORE_10.filter(t => isCardDone('10', t.order)).length;

  appEl.innerHTML = `
    <h2 class="section-title">학습 완료 현황</h2>
    <p class="section-desc">이 브라우저에만 저장되는 학습 기록입니다. 회원가입이나 서버 저장은 사용하지 않습니다.</p>

    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-num">${doneCount30} / 30</div>
        <div class="stat-label">전체 용어 카드 완료</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${doneCount10} / 10</div>
        <div class="stat-label">2차시 핵심 10개 완료</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${appState.quizBestScore} / 30</div>
        <div class="stat-label">퀴즈 최고 점수 (총 시도 ${appState.quizTotalAttempts}회)</div>
      </div>
    </div>

    <div class="card-panel">
      <h3 style="color:var(--deep-navy); margin-top:0;">최근 퀴즈 점수</h3>
      <p>${appState.quizTotalAttempts > 0 ? `최근 점수: ${appState.quizLastScore} / 30` : '아직 퀴즈를 완료하지 않았습니다.'}</p>
    </div>

    <div class="reset-row">
      <button class="btn-danger-outline" id="resetBtn">학습 기록 전체 초기화</button>
    </div>
  `;

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('저장된 모든 학습 완료 카드와 퀴즈 점수를 초기화할까요? 이 작업은 되돌릴 수 없습니다.')) {
      resetAllProgress();
      render();
    }
  });
}

// ------------------ 초기화 ------------------

navigate('home');

window.addEventListener('resize', () => {
  if (currentView === 'flashcard' || currentView === 'core10') {
    adjustFlipCardHeight();
  }
});
