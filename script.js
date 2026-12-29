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
    { key: "sampleQuestions", label: "📋 Sample Questions
