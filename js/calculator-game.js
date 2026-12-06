const mathGame = document.querySelector("[data-calculator-game]");

if (mathGame) {
  const questionElement = mathGame.querySelector("[data-game-question]");
  const form = mathGame.querySelector("[data-game-form]");
  const answerInput = mathGame.querySelector("#game-answer");
  const scoreElement =
    mathGame.querySelector("[data-game-score]") ||
    document.querySelector("[data-game-score]");
  const feedbackElement = mathGame.querySelector("[data-game-feedback]");
  const progressElement = mathGame.querySelector("[data-math-progress]");
  const checkButton = form.querySelector('button[type="submit"]');
  const nextButton = mathGame.querySelector("[data-next-question]");

  let correctAnswer = 0;
  let score = 0;
  let questionNumber = 0;

  function createQuestion() {
    questionNumber += 1;
    const operators = ["+", "−", "×"];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let firstNumber = Math.floor(Math.random() * 12) + 1;
    let secondNumber = Math.floor(Math.random() * 12) + 1;

    if (operator === "−" && secondNumber > firstNumber) {
      const numberToSwap = firstNumber;
      firstNumber = secondNumber;
      secondNumber = numberToSwap;
    }

    if (operator === "+") {
      correctAnswer = firstNumber + secondNumber;
    } else if (operator === "−") {
      correctAnswer = firstNumber - secondNumber;
    } else {
      correctAnswer = firstNumber * secondNumber;
    }

    progressElement.textContent = `Question ${questionNumber} of 100+`;
    questionElement.textContent = `${firstNumber} ${operator} ${secondNumber} = ?`;
    answerInput.value = "";
    answerInput.disabled = false;
    checkButton.disabled = false;
    nextButton.hidden = true;
    feedbackElement.textContent = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.playGameSound();

    if (answerInput.value.trim() === "") {
      feedbackElement.textContent = "Enter your answer to check it.";
      answerInput.focus();
      return;
    }

    if (!Number.isSafeInteger(Number(answerInput.value))) {
      feedbackElement.textContent = "Please enter a whole number.";
      answerInput.focus();
      return;
    }

    if (Number(answerInput.value) === correctAnswer) {
      score += 1;
      scoreElement.textContent = String(score);
      feedbackElement.textContent = "Correct! Nice work.";
      answerInput.disabled = true;
      checkButton.disabled = true;
      nextButton.hidden = false;
      nextButton.focus();
      return;
    }

    feedbackElement.textContent = "Not quite — try again.";
    answerInput.focus();
  });

  nextButton.addEventListener("click", () => {
    window.playGameSound();
    createQuestion();
    answerInput.focus();
  });

  createQuestion();
}
