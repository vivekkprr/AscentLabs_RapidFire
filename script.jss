// =====================================================
// STEP 1: Settings and data
// =====================================================

// How many seconds the player gets for each question
const SECONDS_PER_QUESTION = 15;

// The four personality types and their result text
const personalityTypes = {
  fox: {
    name: "The Fox",
    description: "Clever and creative. You love new ideas, shortcuts and doing things your own way."
  },
  owl: {
    name: "The Owl",
    description: "Calm and thoughtful. You like to research, plan and understand before you act."
  },
  dolphin: {
    name: "The Dolphin",
    description: "Friendly and social. You bring people together and make every group better."
  },
  lion: {
    name: "The Lion",
    description: "Bold and confident. You take charge, make decisions and inspire others to follow."
  }
};

// The questions. Each answer has its text and the personality "type" it adds a point to.
const questions = [
  {
    question: "It's Friday night. What are you most likely doing?",
    answers: [
      { text: "Starting a bold new project", type: "lion" },
      { text: "Reading or learning something new", type: "owl" },
      { text: "Hanging out with friends", type: "dolphin" },
      { text: "Making something creative", type: "fox" }
    ]
  },
  {
    question: "A group project begins. What's your role?",
    answers: [
      { text: "I lead and assign tasks", type: "lion" },
      { text: "I make the plan", type: "owl" },
      { text: "I keep everyone happy", type: "dolphin" },
      { text: "I come up with wild ideas", type: "fox" }
    ]
  },
  {
    question: "Pick a superpower:",
    answers: [
      { text: "Inspiring any crowd", type: "lion" },
      { text: "Knowing everything", type: "owl" },
      { text: "Talking to anyone", type: "dolphin" },
      { text: "Shape-shifting", type: "fox" }
    ]
  },
  {
    question: "You hit a tough problem. What do you do?",
    answers: [
      { text: "Take charge and fix it now", type: "lion" },
      { text: "Analyse it step by step", type: "owl" },
      { text: "Talk it through with others", type: "dolphin" },
      { text: "Look for a clever shortcut", type: "fox" }
    ]
  },
  {
    question: "Your dream holiday is...",
    answers: [
      { text: "A wild adventure expedition", type: "lion" },
      { text: "A town full of museums and books", type: "owl" },
      { text: "A busy beach resort", type: "dolphin" },
      { text: "Wandering with no plan at all", type: "fox" }
    ]
  }
];

// =====================================================
// STEP 2: Grab the HTML elements we need
// =====================================================
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const questionCounter = document.getElementById("question-counter");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers");
const progressFill = document.getElementById("progress-fill");
const timerDisplay = document.getElementById("timer");
const nextButton = document.getElementById("next-btn");
const exitButton = document.getElementById("exit-btn");
const restartButton = document.getElementById("restart-btn");
const resultTitle = document.getElementById("result-title");
const resultDescription = document.getElementById("result-description");
const resultTally = document.getElementById("result-tally");

// =====================================================
// STEP 3: Variables that change while the quiz runs
// =====================================================
let currentQuestionIndex = 0;   // which question we are on (0 = first)
let timeLeft = SECONDS_PER_QUESTION;
let timerId = null;             // holds the running timer so we can stop it
let hasAnswered = false;        // true once the player picks an answer
let scores = {};                // running tally, e.g. { fox: 2, owl: 1, ... }
let unansweredCount = 0;        // questions skipped or timed out

// =====================================================
// STEP 4: Start (or restart) the quiz
// =====================================================
function startQuiz() {
  currentQuestionIndex = 0;
  unansweredCount = 0;
  scores = { fox: 0, owl: 0, dolphin: 0, lion: 0 };  // reset every type to 0

  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  showQuestion();
}

// =====================================================
// STEP 5: Show the current question
// =====================================================
function showQuestion() {
  const currentQuestion = questions[currentQuestionIndex];
  hasAnswered = false;

  // Update the text, counter and progress bar
  questionText.textContent = currentQuestion.question;
  questionCounter.textContent = "Q" + (currentQuestionIndex + 1) + "/" + questions.length;
  progressFill.style.width = ((currentQuestionIndex + 1) / questions.length) * 100 + "%";

  // Remove the old answer buttons, then build new ones
  answersContainer.innerHTML = "";
  currentQuestion.answers.forEach(function (answer) {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = answer.text;
    button.addEventListener("click", function () {
      handleAnswerClick(button, answer.type);
    });
    answersContainer.appendChild(button);
  });

  // Change the button text on the last question
  nextButton.textContent = currentQuestionIndex === questions.length - 1 ? "Finish" : "Next";

  startTimer();
}

// =====================================================
// STEP 6: The countdown timer
// =====================================================
function startTimer() {
  clearInterval(timerId);              // stop any old timer first
  timeLeft = SECONDS_PER_QUESTION;
  updateTimerDisplay();

  // This function runs once every 1000 ms (1 second)
  timerId = setInterval(function () {
    timeLeft = timeLeft - 1;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      goToNextQuestion();              // time is up: move on automatically
    }
  }, 1000);
}

function updateTimerDisplay() {
  timerDisplay.textContent = timeLeft;
  // Turn the timer red when 5 seconds or less remain
  timerDisplay.classList.toggle("low", timeLeft <= 5);
}

// =====================================================
// STEP 7: When the player clicks an answer
// =====================================================
function handleAnswerClick(clickedButton, answerType) {
  if (hasAnswered) return;             // ignore extra clicks
  hasAnswered = true;

  clearInterval(timerId);              // stop the timer, the player has answered
  scores[answerType] = scores[answerType] + 1;   // add one point to that type

  // Highlight the chosen answer and lock all answer buttons
  clickedButton.classList.add("selected");
  const allButtons = answersContainer.querySelectorAll(".answer-btn");
  allButtons.forEach(function (button) {
    button.disabled = true;
  });
}

// =====================================================
// STEP 8: Move to the next question (or finish)
// =====================================================
function goToNextQuestion() {
  clearInterval(timerId);

  // If the player never answered (timeout or early "Next"), record no answer
  if (!hasAnswered) {
    unansweredCount = unansweredCount + 1;
  }

  currentQuestionIndex = currentQuestionIndex + 1;

  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResults();
  }
}

// =====================================================
// STEP 9: Show the final result
// =====================================================
function showResults() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  // Find the type with the highest score (first one wins a tie)
  let winningType = "fox";
  for (const type in scores) {
    if (scores[type] > scores[winningType]) {
      winningType = type;
    }
  }

  resultTitle.textContent = personalityTypes[winningType].name;
  resultDescription.textContent = personalityTypes[winningType].description;

  // Show the full tally under the description
  resultTally.innerHTML = "";
  for (const type in scores) {
    const item = document.createElement("li");
    item.textContent = personalityTypes[type].name + ": " + scores[type];
    resultTally.appendChild(item);
  }
  const skippedItem = document.createElement("li");
  skippedItem.textContent = "Unanswered: " + unansweredCount;
  resultTally.appendChild(skippedItem);
}

// =====================================================
// STEP 10: Connect buttons to functions, then begin
// =====================================================
nextButton.addEventListener("click", goToNextQuestion);
exitButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", startQuiz);

startQuiz();