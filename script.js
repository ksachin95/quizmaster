const questions = [
  {
    question: "Which data structure uses FIFO order?",
    options: ["Stack", "Queue", "Tree", "Graph"],
    answerIndex: 1,
  },
  {
    question: "What does HTML primarily define?",
    options: ["Styling", "Structure", "Hosting", "Encryption"],
    answerIndex: 1,
  },
  {
    question: "Which keyword declares a block-scoped variable in JavaScript?",
    options: ["var", "const", "for", "return"],
    answerIndex: 1,
  },
  {
    question: "What is the output of 2 + 3 * 2?",
    options: ["10", "12", "8", "7"],
    answerIndex: 3,
  },
  {
    question: "Which method stores key-value data in the browser?",
    options: ["localStorage", "setTimeout", "fetch", "Map"],
    answerIndex: 0,
  },
];

const storageKey = "hackathon-quiz-last-result";
const questionText = document.getElementById("questionText");
const optionsGrid = document.getElementById("optionsGrid");
const scoreValue = document.getElementById("scoreValue");
const progressValue = document.getElementById("progressValue");
const timerValue = document.getElementById("timerValue");
const statusPill = document.getElementById("statusPill");
const feedbackLine = document.getElementById("feedbackLine");
const nextButton = document.getElementById("nextButton");
const restartButton = document.getElementById("restartButton");
const resultCard = document.getElementById("resultCard");
const resultTitle = document.getElementById("resultTitle");
const resultSummary = document.getElementById("resultSummary");
const playAgainButton = document.getElementById("playAgainButton");
const savedResultDisplay = document.getElementById("savedResultDisplay");
const quizCard = document.querySelector(".quiz-card");

const state = {
  currentQuestionIndex: 0,
  score: 0,
  selectedOptionIndex: null,
  locked: false,
  timerId: null,
  timeRemaining: 10,
  completed: false,
};

function getSavedResult() {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveResult(result) {
  localStorage.setItem(storageKey, JSON.stringify(result));
}

function formatSavedResult(result) {
  return `Last saved result: ${result.score}/${result.totalQuestions} (${result.percentage}%) at ${new Date(result.completedAt).toLocaleString()}.`;
}

function clearTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateScoreboard() {
  scoreValue.textContent = String(state.score);
  progressValue.textContent = `${Math.min(state.currentQuestionIndex + 1, questions.length)} / ${questions.length}`;
  timerValue.textContent = `${state.timeRemaining}s`;
}

function setStatus(message) {
  statusPill.textContent = message;
}

function renderOptions() {
  const currentQuestion = questions[state.currentQuestionIndex];
  optionsGrid.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.dataset.index = String(index);
    button.innerHTML = `
      <span class="option-index">${String.fromCharCode(65 + index)}</span>
      <span class="option-label">${option}</span>
    `;
    button.addEventListener("click", () => handleAnswer(index));
    optionsGrid.appendChild(button);
  });
}

function startTimer() {
  clearTimer();
  state.timeRemaining = 10;
  timerValue.textContent = `${state.timeRemaining}s`;

  state.timerId = window.setInterval(() => {
    state.timeRemaining -= 1;
    timerValue.textContent = `${state.timeRemaining}s`;

    if (state.timeRemaining <= 0) {
      clearTimer();
      if (!state.locked) {
        handleAnswer(null, true);
      }
    }
  }, 1000);
}

function revealAnswer(selectedIndex, timedOut) {
  const currentQuestion = questions[state.currentQuestionIndex];
  const optionButtons = Array.from(optionsGrid.querySelectorAll("button"));

  optionButtons.forEach((button) => {
    const buttonIndex = Number(button.dataset.index);
    if (buttonIndex === currentQuestion.answerIndex) {
      button.classList.add("correct", "reveal-correct");
    }
    if (
      selectedIndex !== null &&
      buttonIndex === selectedIndex &&
      selectedIndex !== currentQuestion.answerIndex
    ) {
      button.classList.add("wrong");
    }
    button.disabled = true;
  });

  if (timedOut) {
    feedbackLine.textContent = `Time's up. The correct answer was ${currentQuestion.options[currentQuestion.answerIndex]}.`;
    setStatus("Timed out");
  } else if (selectedIndex === currentQuestion.answerIndex) {
    feedbackLine.textContent = "Correct answer. Nice work.";
    setStatus("Correct");
  } else {
    feedbackLine.textContent = `Wrong answer. The correct answer was ${currentQuestion.options[currentQuestion.answerIndex]}.`;
    setStatus("Incorrect");
  }

  nextButton.disabled = false;
}

function handleAnswer(selectedIndex, timedOut = false) {
  if (state.locked) {
    return;
  }

  state.locked = true;
  state.selectedOptionIndex = selectedIndex;
  clearTimer();

  const currentQuestion = questions[state.currentQuestionIndex];
  const isCorrect = selectedIndex === currentQuestion.answerIndex;

  if (isCorrect && !timedOut) {
    state.score += 1;
  }

  updateScoreboard();
  revealAnswer(selectedIndex, timedOut);
}

function renderQuestion() {
  const currentQuestion = questions[state.currentQuestionIndex];
  state.locked = false;
  state.selectedOptionIndex = null;

  questionText.textContent = currentQuestion.question;
  feedbackLine.textContent =
    "Choose one option, then press Next after feedback appears.";
  nextButton.disabled = true;
  setStatus("In progress");
  renderOptions();
  updateScoreboard();
  startTimer();
}

function completeQuiz() {
  clearTimer();
  state.completed = true;

  const totalQuestions = questions.length;
  const percentage = Math.round((state.score / totalQuestions) * 100);

  quizCard.classList.add("hidden");
  resultCard.classList.remove("hidden");

  resultTitle.textContent = "Quiz complete";
  resultSummary.textContent = `You scored ${state.score} out of ${totalQuestions} (${percentage}%).`;

  const result = {
    score: state.score,
    totalQuestions,
    percentage,
    completedAt: new Date().toISOString(),
  };

  saveResult(result);

  savedResultDisplay.hidden = false;
  savedResultDisplay.textContent = formatSavedResult(result);
}

function goToNextQuestion() {
  if (!state.locked) {
    return;
  }

  if (state.currentQuestionIndex >= questions.length - 1) {
    completeQuiz();
    return;
  }

  state.currentQuestionIndex += 1;
  renderQuestion();
}

function resetQuiz() {
  clearTimer();
  state.currentQuestionIndex = 0;
  state.score = 0;
  state.selectedOptionIndex = null;
  state.locked = false;
  state.timeRemaining = 10;
  state.completed = false;

  resultCard.classList.add("hidden");
  quizCard.classList.remove("hidden");
  setStatus("Ready");
  feedbackLine.textContent = "";
  updateScoreboard();
  renderQuestion();
}

nextButton.addEventListener("click", goToNextQuestion);
restartButton.addEventListener("click", resetQuiz);
playAgainButton.addEventListener("click", resetQuiz);

const savedResult = getSavedResult();
if (savedResult) {
  savedResultDisplay.hidden = false;
  savedResultDisplay.textContent = formatSavedResult(savedResult);
}

renderQuestion();
