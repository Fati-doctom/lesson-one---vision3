// ==================== MAIN APP LOGIC ====================

// ---------- THEME ----------
const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// ---------- VIEWS ----------
const homeView = document.getElementById("homeView");
const lessonView = document.getElementById("lessonView");
const lessonGrid = document.getElementById("lessonGrid");
const lessonTitle = document.getElementById("lessonTitle");
const lessonButtons = document.getElementById("lessonButtons");
const contentArea = document.getElementById("contentArea");
const backToHome = document.getElementById("backToHome");

let currentLessonId = null;
let currentTab = null;

// ---------- HOME ----------
function renderHome() {
  lessonGrid.innerHTML = "";
  Object.keys(window.LESSONS).forEach(id => {
    const lesson = window.LESSONS[id];
    const card = document.createElement("div");
    card.className = "lesson-card";
    card.innerHTML = `<h3>${lesson.title}</h3><p>Click to start</p>`;
    card.addEventListener("click", () => openLesson(id));
    lessonGrid.appendChild(card);
  });
}

function openLesson(id) {
  currentLessonId = id;
  const lesson = window.LESSONS[id];
  homeView.classList.add("hidden");
  lessonView.classList.remove("hidden");
  lessonTitle.textContent = lesson.title;
  contentArea.innerHTML = "";
  currentTab = null;

  const tabs = [
    { key: "reading", label: "📖 Reading" },
    { key: "conversation", label: "💬 Conversation" },
    { key: "game", label: "🎮 Game" },
    { key: "flashcard", label: "🃏 Flashcard" },
    { key: "blanks", label: "✏️ Fill in the Blanks" },
    { key: "sentenceBuilder", label: "🔤 Sentence Builder" },
    { key: "grammar", label: "📝 Grammar" },
    { key: "sampleQuestions", label: "📋 Sample Questions" }
  ];

  lessonButtons.innerHTML = "";
  tabs.forEach(t => {
    const btn = document.createElement("button");
    btn.className = "menu-btn";
    btn.textContent = t.label;
    btn.dataset.key = t.key;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".menu-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentTab = t.key;
      renderTab(t.key);
    });
    lessonButtons.appendChild(btn);
  });
}

backToHome.addEventListener("click", () => {
  lessonView.classList.add("hidden");
  homeView.classList.remove("hidden");
  contentArea.innerHTML = "";
  currentTab = null;
  document.querySelectorAll(".menu-btn").forEach(b => b.classList.remove("active"));
});

// ---------- TAB ROUTER ----------
function renderTab(key) {
  const lesson = window.LESSONS[currentLessonId];
  contentArea.innerHTML = "";
  if (key === "reading") renderReading(lesson.reading);
  else if (key === "conversation") renderConversation(lesson.conversation);
  else if (key === "game") renderGame(lesson.gamePairs);
  else if (key === "flashcard") renderFlashcards(lesson.flashcards, currentLessonId);
  else if (key === "blanks") renderBlanks(lesson.blanks);
  else if (key === "sentenceBuilder") renderSentenceBuilder(lesson.sentenceBuilder);
  else if (key === "grammar") renderPlaceholder("Grammar section — coming soon. We will complete this together.");
  else if (key === "sampleQuestions") renderPlaceholder("Sample Questions — coming soon.");
}

function renderPlaceholder(text) {
  contentArea.innerHTML = `<div class="placeholder-box">${text}</div>`;
}

// ---------- SPEAK ----------
function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

// ---------- READING / CONVERSATION ----------
function renderTextSection(section) {
  const wrap = document.createElement("div");

  const full = document.createElement("div");
  full.className = "full-text";
  full.textContent = section.fullText;
  wrap.appendChild(full);

  section.sentences.forEach(s => {
    const block = document.createElement("div");
    block.className = "sentence-block";

    const en = document.createElement("div");
    en.className = "sentence-en";
    en.innerHTML = `${s.en} <span class="speak" title="Click to hear">🔊</span>`;

    en.addEventListener("click", (e) => {
      if (e.target.classList.contains("speak")) {
        speak(s.en);
        return;
      }
      block.classList.toggle("revealed");
    });

    const fa = document.createElement("div");
    fa.className = "sentence-fa";
    fa.textContent = s.fa;

    const kw = document.createElement("div");
    kw.className = "key-words";
    if (s.words && s.words.length) {
      s.words.forEach(w => {
        const chip = document.createElement("span");
        chip.className = "key-word-chip";
        chip.textContent = `${w.w} = ${w.m}`;
        kw.appendChild(chip);
      });
    }

    block.appendChild(en);
    block.appendChild(fa);
    block.appendChild(kw);
    wrap.appendChild(block);
  });

  contentArea.appendChild(wrap);
}

function renderReading(reading) { renderTextSection(reading); }
function renderConversation(conv) { renderTextSection(conv); }

// ==================== تغییر ۱: GAME ====================
function renderGame(pairs) {
  const shuffled = [...pairs].sort(() => Math.random() - 0.5).slice(0, 12);
  let selectedWord = null;
  let selectedDef = null;
  let wrongDef = null;

  const wrap = document.createElement("div");
  wrap.className = "game-columns";

  const left = document.createElement("div");
  left.className = "game-col";
  left.innerHTML = "<h4>Words</h4>";

  const right = document.createElement("div");
  right.className = "game-col";
  right.innerHTML = "<h4>Definitions</h4>";

  const wordsCol = shuffled.map(p => p.word).sort(() => Math.random() - 0.5);
  const defsCol = shuffled.map(p => p.def).sort(() => Math.random() - 0.5);

  function clearWrong() {
    if (wrongDef) {
      wrongDef.classList.remove("wrong");
      wrongDef = null;
    }
  }

  wordsCol.forEach(w => {
    const el = document.createElement("div");
    el.className = "game-item";
    el.textContent = w;
    el.dataset.word = w;
    el.addEventListener("click", () => {
      if (el.classList.contains("correct")) return;
      // پاک کردن قرمز از انتخاب اشتباه قبلی
      clearWrong();
      if (selectedWord) selectedWord.classList.remove("selected");
      selectedWord = el;
      el.classList.add("selected");
      tryMatch();
    });
    left.appendChild(el);
  });

  defsCol.forEach(d => {
    const el = document.createElement("div");
    el.className = "game-item";
    el.textContent = d;
    el.dataset.def = d;
    el.addEventListener("click", () => {
      if (el.classList.contains("correct")) return;
      // پاک کردن قرمز از انتخاب اشتباه قبلی
      clearWrong();
      if (selectedDef) selectedDef.classList.remove("selected");
      selectedDef = el;
      el.classList.add("selected");
      tryMatch();
    });
    right.appendChild(el);
  });

  function tryMatch() {
    if (!selectedWord || !selectedDef) return;
    const pair = shuffled.find(p => p.word === selectedWord.dataset.word && p.def === selectedDef.dataset.def);
    if (pair) {
      clearWrong();
      selectedWord.classList.remove("selected");
      selectedDef.classList.remove("selected");
      selectedWord.classList.add("correct");
      selectedDef.classList.add("correct");
      selectedWord = null;
      selectedDef = null;
    } else {
      // فقط تعریف (ستون راست) قرمز شود و در کلیک بعدی پاک شود
      selectedDef.classList.remove("selected");
      selectedDef.classList.add("wrong");
      wrongDef = selectedDef;
      selectedDef = null;
      // کلمه انتخاب‌شده هم از حالت selected خارج شود
      if (selectedWord) selectedWord.classList.remove("selected");
      selectedWord = null;
    }
  }

  wrap.appendChild(left);
  wrap.appendChild(right);
  contentArea.appendChild(wrap);
}

// ==================== تغییر ۲: FLASHCARD با معنی فارسی ====================
function renderFlashcards(cards, lessonId) {
  const storageKey = `fc_${lessonId}`;
  let progress = JSON.parse(localStorage.getItem(storageKey) || "{}");

  let idx = 0;
  const wrap = document.createElement("div");

  function renderCard() {
    wrap.innerHTML = "";
    const card = cards[idx];

    const fc = document.createElement("div");
    fc.className = "flashcard";
    fc.innerHTML = `
      <div class="flashcard-inner">
        <div class="flashcard-face flashcard-front">${card.front}</div>
        <div class="flashcard-face flashcard-back">
          ${card.back}
          ${card.fa ? `<div style="margin-top:8px;font-size:0.9rem;opacity:0.9;direction:rtl;">${card.fa}</div>` : ""}
        </div>
      </div>`;
    fc.addEventListener("click", () => fc.classList.toggle("flipped"));
    wrap.appendChild(fc);

    const controls = document.createElement("div");
    controls.className = "fc-controls";
    const knownBtn = document.createElement("button");
    knownBtn.className = "fc-btn fc-known";
    knownBtn.textContent = "✓ I know it";
    knownBtn.addEventListener("click", () => {
      progress[card.front] = "known";
      localStorage.setItem(storageKey, JSON.stringify(progress));
      next();
    });
    const unknownBtn = document.createElement("button");
    unknownBtn.className = "fc-btn fc-unknown";
    unknownBtn.textContent = "✗ I don't know";
    unknownBtn.addEventListener("click", () => {
      progress[card.front] = "unknown";
      localStorage.setItem(storageKey, JSON.stringify(progress));
      next();
    });
    controls.appendChild(knownBtn);
    controls.appendChild(unknownBtn);
    wrap.appendChild(controls);

    const prog = document.createElement("div");
    prog.className = "fc-progress";
    const knownCount = Object.values(progress).filter(v => v === "known").length;
    prog.textContent = `Card ${idx + 1} / ${cards.length} — Known: ${knownCount} / ${cards.length}`;
    wrap.appendChild(prog);
  }

  function next() {
    idx++;
    if (idx >= cards.length) {
      wrap.innerHTML = `<div class="placeholder-box">🎉 You finished all flashcards! Known: ${Object.values(progress).filter(v => v === "known").length} / ${cards.length}</div>`;
      return;
    }
    renderCard();
  }

  renderCard();
  contentArea.appendChild(wrap);
}

// ==================== تغییر ۳: FILL IN THE BLANKS ====================
function renderBlanks(blanks) {
  const wrap = document.createElement("div");
  blanks.forEach((b, i) => {
    const row = document.createElement("div");
    row.className = "blank-row";

    const parts = b.sentence.split("___");
    const line = document.createElement("div");
    line.innerHTML = `${parts[0]} <input class="blank-input" data-idx="${i}" placeholder="type here"> ${parts[1] || ""}`;
    row.appendChild(line);

    const hint = document.createElement("div");
    hint.className = "fa-hint";
    hint.textContent = `راهنما: ${b.hint}`;
    row.appendChild(hint);

    // خط نمایش پاسخ درست (مخفی در ابتدا)
    const answerLine = document.createElement("div");
    answerLine.className = "fa-hint";
    answerLine.style.color = "#c62828";
    answerLine.style.fontWeight = "bold";
    answerLine.style.display = "none";
    answerLine.textContent = `پاسخ درست: ${b.answer}`;
    row.appendChild(answerLine);

    const check = document.createElement("button");
    check.className = "check-btn";
    check.textContent = "Check";
    check.addEventListener("click", () => {
      const input = row.querySelector(".blank-input");
      const val = input.value.trim().toLowerCase();
      if (val === b.answer.toLowerCase()) {
        input.classList.remove("wrong");
        input.classList.add("correct");
        answerLine.style.display = "none";
      } else {
        input.classList.remove("correct");
        input.classList.add("wrong");
        answerLine.style.display = "block";
      }
    });
    row.appendChild(check);
    wrap.appendChild(row);
  });
  contentArea.appendChild(wrap);
}

// ==================== تغییر ۴: SENTENCE BUILDER ====================
function renderSentenceBuilder(list) {
  const wrap = document.createElement("div");
  let current = 0;

  function renderOne() {
    wrap.innerHTML = "";
    const item = list[current];
    const poolWords = [...item.words].sort(() => Math.random() - 0.5);
    let answer = [];
    let wrongCount = 0;

    const pool = document.createElement("div");
    pool.className = "sb-pool";
    const answerBox = document.createElement("div");
    answerBox.className = "sb-answer";

    const msg = document.createElement("div");
    msg.className = "sb-msg";

    const controls = document.createElement("div");
    controls.className = "sb-controls";

    const checkBtn = document.createElement("button");
    checkBtn.className = "sb-btn sb-check";
    checkBtn.textContent = "✓ Check";

    const clearBtn = document.createElement("button");
    clearBtn.className = "sb-btn sb-clear";
    clearBtn.textContent = "↺ Clear";

    const revealBtn = document.createElement("button");
    revealBtn.className = "sb-btn sb-reveal";
    revealBtn.textContent = "👁 Show Correct Answer";
    revealBtn.disabled = true;

    controls.appendChild(checkBtn);
    controls.appendChild(clearBtn);
    controls.appendChild(revealBtn);

    function drawPool() {
      pool.innerHTML = "";
      poolWords.forEach((w, i) => {
        const btn = document.createElement("div");
        btn.className = "sb-word";
        if (answer.includes(i)) btn.classList.add("used");
        btn.textContent = w;
        btn.addEventListener("click", () => {
          if (answer.includes(i)) return;
          answer.push(i);
          drawAnswer();
          drawPool();
        });
        pool.appendChild(btn);
      });
    }

    function drawAnswer() {
      answerBox.innerHTML = "";
      answer.forEach((i, pos) => {
        const btn = document.createElement("div");
        btn.className = "sb-word";
        btn.textContent = poolWords[i];
        btn.addEventListener("click", () => {
          answer.splice(pos, 1);
          drawAnswer();
          drawPool();
        });
        answerBox.appendChild(btn);
      });
    }

    checkBtn.addEventListener("click", () => {
      const attempt = answer.map(i => poolWords[i]).join(" ");
      if (attempt === item.correct) {
        msg.className = "sb-msg show success";
        msg.textContent = "✅ Correct! Well done.";
        setTimeout(() => {
          current++;
          if (current >= list.length) {
            wrap.innerHTML = `<div class="placeholder-box">🎉 You finished all sentences!</div>`;
          } else {
            renderOne();
          }
        }, 900);
      } else {
        wrongCount++;
        // برگرداندن کلمات به بالا و خالی کردن کادر جواب
        answer = [];
        drawAnswer();
        drawPool();
        msg.className = "sb-msg show error";
        if (wrongCount < 3) {
          msg.textContent = `❌ Not correct yet. Try again! (Attempt ${wrongCount}/3)`;
        } else {
          msg.textContent = "❌ Not correct. You can now see the correct answer.";
          revealBtn.disabled = false;
        }
      }
    });

    clearBtn.addEventListener("click", () => {
      answer = [];
      drawAnswer();
      drawPool();
      msg.className = "sb-msg";
    });

    revealBtn.addEventListener("click", () => {
      msg.className = "sb-msg show info";
      msg.textContent = `✅ Correct answer: ${item.correct}`;
    });

    wrap.appendChild(pool);
    wrap.appendChild(answerBox);
    wrap.appendChild(controls);
    wrap.appendChild(msg);

    drawPool();
    drawAnswer();
  }

  renderOne();
  contentArea.appendChild(wrap);
}

// ---------- INIT ----------
renderHome();
