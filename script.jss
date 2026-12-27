// =====================================================
// STEP 1: Settings and data
// =====================================================

// How many seconds the player gets for each question
const SECONDS_PER_QUESTION = 20;

// After answering, wait this many milliseconds (1000 = 1 second), then go to the next question
const DELAY_AFTER_ANSWER = 1400;

// The questions. "correct" is the position of the right answer (0 = first, 1 = second, ...)
const questions = [
  {
    question: "How many months of the year have 28 days?",
    answers: ["Just February", "All 12", "Only 6", "None"],
    correct: 1
  },
  {
  question: "How many times can you subtract 5 from 25?",
  answers: ["Five times", "Four times", "Once", "Zero times"],
  correct: 2
  }, 
  {
    question: "Which weighs more: a kilo of feathers or a kilo of bricks?",
    answers: ["Bricks", "Feathers", "They weigh the same", "Depends on the bricks"],
    correct: 2
  },
  {
  question: "In a room, every cat sees 2 other cats. How many cats are in the room?",
  answers: ["2", "6", "3", "4"],
  correct: 2
  },
  {
    question: "You overtake the person in 2nd place in a race. What place are you in now?",
    answers: ["1st", "3rd", "Last", "2nd"],
    correct: 3
  },
  {
  question: "There are 3 apples and you take away 2. How many apples do you have?",
  answers: ["1", "2", "3", "5"],
  correct: 1
  },
  {
    question: "What comes once in a minute, twice in a moment, but never in a thousand years?",
    answers: ["A second", "The letter M", "A sneeze", "A heartbeat"],
    correct: 1
  },
  {
    question: "A plane crashes on the border of two countries. Where do you bury the survivors?",
    answers: ["In the country they came from", "Half in each country", "At the crash site", "Nowhere, survivors aren't buried"],
    correct: 3
  },
  {
  question: "A doctor says to take one pill every 30 minutes. You have 3 pills. How long until you've taken all of them?",
  answers: ["90 minutes", "1 hour", "30 minutes", "2 hours"],
  correct: 1
  },
  {
    question: "Divide 30 by a half, then add 10. What do you get?",
    answers: ["25", "70", "40", "15"],
    correct: 1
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
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-btn");

// =====================================================
// STEP 3: Variables that change while the quiz runs
// =====================================================
let currentQuestionIndex = 0;   // which question we are on (0 = first)
let timeLeft = SECONDS_PER_QUESTION;
let timerId = null;             // holds the running countdown so we can stop it
let advanceTimeoutId = null;    // holds the short wait before the next question
let hasAnswered = false;        // true once the player picks an answer
let correctCount = 0;           // right answers
let wrongCount = 0;             // wrong answers
let unansweredCount = 0;        // questions skipped or timed out

// =====================================================
// STEP 4: Start (or restart) the quiz
// =====================================================
// Show the welcome page (also used by the cross button)
function showStartScreen() {
  clearInterval(timerId);          // stop the countdown if a quiz was running
  clearTimeout(advanceTimeoutId);

  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
}
function startQuiz() {
  clearInterval(timerId);
  clearTimeout(advanceTimeoutId);

  currentQuestionIndex = 0;
  correctCount = 0;
  wrongCount = 0;
  unansweredCount = 0;

  startScreen.classList.add("hidden");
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
  currentQuestion.answers.forEach(function (answerText, answerIndex) {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = answerText;
    button.addEventListener("click", function () {
      handleAnswerClick(answerIndex);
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
      goToNextQuestion();              // time is up: move on, no answer recorded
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
function handleAnswerClick(chosenIndex) {
  if (hasAnswered) return;             // ignore extra clicks
  hasAnswered = true;

  const correctIndex = questions[currentQuestionIndex].correct;
  const allButtons = answersContainer.querySelectorAll(".answer-btn");

  // Lock every button so the answer can't be changed
  allButtons.forEach(function (button) {
    button.disabled = true;
  });

  // Always show the right answer in green
  allButtons[correctIndex].classList.add("correct");

  if (chosenIndex === correctIndex) {
    correctCount = correctCount + 1;
  } else {
    wrongCount = wrongCount + 1;
    allButtons[chosenIndex].classList.add("wrong");   // the player's wrong pick in red
  }

  // Wait a moment so the colours can be seen, then go to the next question
  advanceTimeoutId = setTimeout(goToNextQuestion, DELAY_AFTER_ANSWER);
}

// =====================================================
// STEP 8: Move to the next question (or finish)
// =====================================================
function goToNextQuestion() {
  clearInterval(timerId);
  clearTimeout(advanceTimeoutId);      // stops a double-skip if Next is pressed during the wait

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
// STEP 9: Show the final score
// =====================================================
function showResults() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  // Big score, e.g. "7/10"
  resultTitle.textContent = correctCount + "/" + questions.length;

  // A playful message based on the score
  let message = "";
  if (correctCount === questions.length) {
    message = "Perfect! Nothing tricks you.";
  } else if (correctCount >= 7) {
    message = "Sharp! Only a few traps caught you.";
  } else if (correctCount >= 4) {
    message = "Not bad. Those questions are sneaky.";
  } else {
    message = "The trick questions won this round. Try again!";
  }
  resultDescription.textContent = message;

  // Show the full breakdown
  resultTally.innerHTML = "";
  const lines = [
    "Correct: " + correctCount,
    "Wrong: " + wrongCount,
    "Unanswered: " + unansweredCount
  ];
  lines.forEach(function (line) {
    const item = document.createElement("li");
    item.textContent = line;
    resultTally.appendChild(item);
  });
}

// =====================================================
// STEP 10: Connect buttons to functions, then begin
// =====================================================
nextButton.addEventListener("click", goToNextQuestion);
startButton.addEventListener("click", startQuiz);
exitButton.addEventListener("click", showStartScreen);   // cross button goes back to the start page
restartButton.addEventListener("click", startQuiz);

showStartScreen();   // the page now opens on the welcome screen