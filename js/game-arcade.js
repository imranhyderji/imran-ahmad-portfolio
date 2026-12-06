(() => {
  function clearChildren(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  function shuffled(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function makeChoiceQuestion(question, correctAnswer, answers, explanation, seed) {
    const alternatives = [...new Set(answers)].filter(
      (answer) => answer !== correctAnswer
    );
    const distractors = [];
    for (
      let offset = 0;
      offset < alternatives.length && distractors.length < 3;
      offset += 1
    ) {
      const answer = alternatives[(seed + offset) % alternatives.length];
      if (!distractors.includes(answer)) {
        distractors.push(answer);
      }
    }
    const options = shuffled([correctAnswer, ...distractors]);
    return {
      question,
      options,
      answer: options.indexOf(correctAnswer),
      explanation,
    };
  }

  const triggerEvents = [
    "before insert",
    "before update",
    "before delete",
    "after insert",
    "after update",
  ];
  const triggerFields = [
    "Name", "Status", "Rating", "Priority", "Description",
    "StartDate", "EndDate", "Amount", "Email", "Phone",
    "Industry", "Type", "StageName", "CloseDate", "OwnerId",
    "BillingCity", "ShippingCity", "Website", "Title", "Department",
  ];
  const triggerScenarios = [
    {
      event: "before insert",
      prompt: (field) => `Set a default ${field} value before a new record is saved. Which trigger event fits?`,
      explanation: "A before insert trigger can change field values before Salesforce saves a new record.",
    },
    {
      event: "before update",
      prompt: (field) => `Recalculate ${field} on an existing record before its changes are saved. Which trigger event fits?`,
      explanation: "A before update trigger can adjust field values before the update is committed.",
    },
    {
      event: "after insert",
      prompt: (field) => `Create a related record after the parent is saved, using its new Id and ${field} value. Which trigger event fits?`,
      explanation: "An after insert trigger runs after the record has been saved and assigned an Id.",
    },
    {
      event: "after update",
      prompt: (field) => `Send a notification after a saved record's ${field} changes. Which trigger event fits?`,
      explanation: "An after update trigger is suitable for actions that should happen after an update is saved.",
    },
    {
      event: "before delete",
      prompt: (field) => `Prevent deletion when the record's ${field} value means it must be retained. Which trigger event fits?`,
      explanation: "A before delete trigger can add an error and stop a record from being deleted.",
    },
  ];
  const triggerQuestions = triggerScenarios.flatMap((scenario, scenarioIndex) =>
    triggerFields.map((field, fieldIndex) =>
      makeChoiceQuestion(
        scenario.prompt(field),
        scenario.event,
        triggerEvents,
        scenario.explanation,
        scenarioIndex + fieldIndex
      )
    )
  );

  const soqlCases = [
    { object: "Account", select: "Id, Name", field: "Name", values: ["Acme", "Northwind", "Contoso", "Globex", "Initech", "Umbrella", "Wayne Industries", "Stark Industries", "Wonka Industries", "Oceanic Airlines"] },
    { object: "Contact", select: "Id, Name", field: "LastName", values: ["Adams", "Baker", "Chen", "Diaz", "Evans", "Foster", "Garcia", "Hughes", "Iqbal", "Jones"] },
    { object: "Opportunity", select: "Id, Name", field: "Name", values: ["Spring Renewal", "Website Upgrade", "North Region Deal", "Cloud Migration", "Annual Support", "New Store Opening", "Mobile App Project", "Data Platform", "Security Review", "Training Package"] },
    { object: "Lead", select: "Id, Name", field: "Company", values: ["Bright Labs", "Cedar Works", "Delta Systems", "Evergreen Group", "Frontier Co", "Granite Studio", "Harbor Tech", "Indigo Media", "Juniper Health", "Keystone Ltd"] },
    { object: "Product2", select: "Id, Name", field: "Name", values: ["Starter Plan", "Growth Plan", "Analytics Suite", "Cloud Backup", "Secure Gateway", "Mobile Toolkit", "Data Connector", "Support Bundle", "Training Pass", "Integration Pack"] },
    { object: "Campaign", select: "Id, Name", field: "Name", values: ["Spring Webinar", "Customer Meetup", "Product Launch", "Partner Summit", "Email Series", "Developer Day", "Roadshow", "Community Event", "Research Survey", "Holiday Offer"] },
    { object: "Asset", select: "Id, Name", field: "Name", values: ["Laptop 101", "Tablet 205", "Phone 330", "Router 415", "Printer 502", "Monitor 620", "Server 711", "Camera 808", "Scanner 904", "Dock 1005"] },
    { object: "Contract", select: "Id, ContractNumber", field: "ContractNumber", values: ["000100", "000101", "000102", "000103", "000104", "000105", "000106", "000107", "000108", "000109"] },
    { object: "User", select: "Id, Username", field: "Username", values: ["alex@example.com", "blair@example.com", "casey@example.com", "devon@example.com", "emery@example.com", "finley@example.com", "gray@example.com", "hayden@example.com", "indigo@example.com", "jules@example.com"] },
    { object: "Case", select: "Id, Subject", field: "Subject", values: ["Login help", "Billing question", "Data export", "Access request", "Mobile issue", "Password reset", "Report error", "Email delivery", "Sync problem", "Setup guidance"] },
  ];
  const soqlQuestions = soqlCases.flatMap((entry, objectIndex) =>
    entry.values.map((value, valueIndex) => {
      const correct = `SELECT ${entry.select} FROM ${entry.object} WHERE ${entry.field} = '${value}'`;
      return makeChoiceQuestion(
        `Choose the SOQL query that finds ${entry.object} records where ${entry.field} exactly matches "${value}".`,
        correct,
        [
          correct,
          `SELECT ${entry.select} FROM ${entry.object} WHERE ${entry.field} LIKE '%${value}%'`,
          `SELECT ${entry.select} WHERE ${entry.field} = '${value}' FROM ${entry.object}`,
          `SELECT ${entry.select} FROM ${entry.object} IF ${entry.field} = '${value}'`,
        ],
        "SOQL uses SELECT fields FROM object WHERE field = 'value' for an exact text match.",
        objectIndex + valueIndex
      );
    })
  );

  const apexQuestions = [];
  for (let first = 1; first <= 10; first += 1) {
    for (let second = 1; second <= 10; second += 1) {
      const answer = String(first + second);
      apexQuestions.push(
        makeChoiceQuestion(
          `What value is assigned by this Apex statement? Integer total = ${first} + ${second};`,
          answer,
          [answer, String(first + second + 1), String(first + second + 2), String(first + second + 3)],
          "Apex evaluates the addition expression and assigns its sum to total.",
          first + second
        )
      );
    }
  }

  const aptitudeQuestions = [];
  for (let start = 1; start <= 10; start += 1) {
    for (let step = 2; step <= 6; step += 1) {
      const sequence = [0, 1, 2, 3].map((index) => start + step * index);
      const answer = start + step * 4;
      aptitudeQuestions.push(
        makeChoiceQuestion(
          `What number comes next in this pattern: ${sequence.join(", ")}, ?`,
          String(answer),
          [
            String(answer),
            String(answer + step),
            String(answer - step),
            String(answer + step * 2),
          ],
          `The pattern increases by ${step} each time.`,
          start + step
        )
      );
    }
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let letterQuestionCount = 0;
  for (let step = 1; step <= 5 && letterQuestionCount < 50; step += 1) {
    for (
      let start = 0;
      start + step * 4 < alphabet.length && letterQuestionCount < 50;
      start += 1
    ) {
      const sequence = [0, 1, 2, 3]
        .map((index) => alphabet[start + step * index])
        .join(", ");
      const answer = alphabet[start + step * 4];
      aptitudeQuestions.push(
        makeChoiceQuestion(
          `Which letter comes next in this sequence: ${sequence}, ?`,
          answer,
          alphabet.split(""),
          `Move forward ${step} letter${step === 1 ? "" : "s"} each time.`,
          letterQuestionCount
        )
      );
      letterQuestionCount += 1;
    }
  }

  const knowledgeFacts = [
    ["What is the capital of Japan?", "Tokyo", "Tokyo is the capital of Japan."],
    ["What is the capital of Canada?", "Ottawa", "Ottawa is the capital of Canada."],
    ["What is the capital of Australia?", "Canberra", "Canberra is the capital of Australia."],
    ["What is the capital of Brazil?", "Brasilia", "Brasilia is the capital of Brazil."],
    ["What is the capital of Egypt?", "Cairo", "Cairo is the capital of Egypt."],
    ["What is the capital of France?", "Paris", "Paris is the capital of France."],
    ["What is the capital of Germany?", "Berlin", "Berlin is the capital of Germany."],
    ["What is the capital of India?", "New Delhi", "New Delhi is the capital of India."],
    ["What is the capital of Italy?", "Rome", "Rome is the capital of Italy."],
    ["What is the capital of Kenya?", "Nairobi", "Nairobi is the capital of Kenya."],
    ["What is the capital of Mexico?", "Mexico City", "Mexico City is the capital of Mexico."],
    ["What is the capital of New Zealand?", "Wellington", "Wellington is the capital of New Zealand."],
    ["What is the capital of Nigeria?", "Abuja", "Abuja is the capital of Nigeria."],
    ["What is the capital of Norway?", "Oslo", "Oslo is the capital of Norway."],
    ["What is the capital of Peru?", "Lima", "Lima is the capital of Peru."],
    ["What is the capital of Portugal?", "Lisbon", "Lisbon is the capital of Portugal."],
    ["What is the capital of South Korea?", "Seoul", "Seoul is the capital of South Korea."],
    ["What is the capital of Spain?", "Madrid", "Madrid is the capital of Spain."],
    ["What is the capital of Thailand?", "Bangkok", "Bangkok is the capital of Thailand."],
    ["What is the capital of Turkey?", "Ankara", "Ankara is the capital of Turkey."],
    ["What is the capital of Argentina?", "Buenos Aires", "Buenos Aires is the capital of Argentina."],
    ["What is the capital of Austria?", "Vienna", "Vienna is the capital of Austria."],
    ["What is the capital of China?", "Beijing", "Beijing is the capital of China."],
    ["What is the capital of Greece?", "Athens", "Athens is the capital of Greece."],
    ["What is the capital of Ireland?", "Dublin", "Dublin is the capital of Ireland."],
    ["What is the chemical symbol for oxygen?", "O", "O is the chemical symbol for oxygen."],
    ["What is the chemical symbol for hydrogen?", "H", "H is the chemical symbol for hydrogen."],
    ["What is the chemical symbol for carbon?", "C", "C is the chemical symbol for carbon."],
    ["What is the chemical symbol for nitrogen?", "N", "N is the chemical symbol for nitrogen."],
    ["What is the chemical symbol for helium?", "He", "He is the chemical symbol for helium."],
    ["What is the chemical symbol for neon?", "Ne", "Ne is the chemical symbol for neon."],
    ["What is the chemical symbol for sodium?", "Na", "Na is the chemical symbol for sodium."],
    ["What is the chemical symbol for potassium?", "K", "K is the chemical symbol for potassium."],
    ["What is the chemical symbol for iron?", "Fe", "Fe is the chemical symbol for iron."],
    ["What is the chemical symbol for silver?", "Ag", "Ag is the chemical symbol for silver."],
    ["What is the chemical symbol for gold?", "Au", "Au is the chemical symbol for gold."],
    ["What is the chemical symbol for copper?", "Cu", "Cu is the chemical symbol for copper."],
    ["What is the chemical symbol for mercury?", "Hg", "Hg is the chemical symbol for mercury."],
    ["What is the chemical symbol for lead?", "Pb", "Pb is the chemical symbol for lead."],
    ["What is the chemical symbol for tin?", "Sn", "Sn is the chemical symbol for tin."],
    ["What is the chemical symbol for calcium?", "Ca", "Ca is the chemical symbol for calcium."],
    ["What is the chemical symbol for chlorine?", "Cl", "Cl is the chemical symbol for chlorine."],
    ["What is the chemical symbol for silicon?", "Si", "Si is the chemical symbol for silicon."],
    ["What is the chemical symbol for sulfur?", "S", "S is the chemical symbol for sulfur."],
    ["What is the chemical symbol for phosphorus?", "P", "P is the chemical symbol for phosphorus."],
    ["What is the chemical symbol for magnesium?", "Mg", "Mg is the chemical symbol for magnesium."],
    ["What is the chemical symbol for zinc?", "Zn", "Zn is the chemical symbol for zinc."],
    ["What is the chemical symbol for aluminium?", "Al", "Al is the chemical symbol for aluminium."],
    ["What is the chemical symbol for bromine?", "Br", "Br is the chemical symbol for bromine."],
    ["What is the chemical symbol for iodine?", "I", "I is the chemical symbol for iodine."],
    ["What is the chemical symbol for lithium?", "Li", "Li is the chemical symbol for lithium."],
    ["In which country is the Eiffel Tower?", "France", "The Eiffel Tower is in Paris, France."],
    ["In which country is the Taj Mahal?", "India", "The Taj Mahal is in Agra, India."],
    ["In which country is the Great Wall?", "China", "The Great Wall is in China."],
    ["In which country is Machu Picchu?", "Peru", "Machu Picchu is in Peru."],
    ["In which country is the Colosseum?", "Italy", "The Colosseum is in Rome, Italy."],
    ["In which country are the Pyramids of Giza?", "Egypt", "The Pyramids of Giza are in Egypt."],
    ["In which country is the Statue of Liberty?", "United States", "The Statue of Liberty is in New York Harbor, United States."],
    ["In which country is Christ the Redeemer?", "Brazil", "Christ the Redeemer overlooks Rio de Janeiro, Brazil."],
    ["In which country is Petra?", "Jordan", "Petra is an archaeological site in Jordan."],
    ["In which country is Angkor Wat?", "Cambodia", "Angkor Wat is in Cambodia."],
    ["In which country is the Acropolis of Athens?", "Greece", "The Acropolis is in Athens, Greece."],
    ["In which country is the Burj Khalifa?", "United Arab Emirates", "The Burj Khalifa is in Dubai, United Arab Emirates."],
    ["In which country is Chichen Itza?", "Mexico", "Chichen Itza is in Mexico."],
    ["In which country is the Sydney Opera House?", "Australia", "The Sydney Opera House is in Australia."],
    ["In which country is Mount Fuji?", "Japan", "Mount Fuji is in Japan."],
    ["In which country is Stonehenge?", "United Kingdom", "Stonehenge is in England, United Kingdom."],
    ["In which country is the Sagrada Familia?", "Spain", "The Sagrada Familia is in Barcelona, Spain."],
    ["In which country is Neuschwanstein Castle?", "Germany", "Neuschwanstein Castle is in Germany."],
    ["In which country is Hagia Sophia?", "Turkey", "Hagia Sophia is in Istanbul, Turkey."],
    ["In which country is Table Mountain?", "South Africa", "Table Mountain is in South Africa."],
    ["In which country is the CN Tower?", "Canada", "The CN Tower is in Toronto, Canada."],
    ["In which country is Marina Bay Sands?", "Singapore", "Marina Bay Sands is in Singapore."],
    ["In which country are the Moai statues of Rapa Nui?", "Chile", "Rapa Nui is part of Chile."],
    ["In which country is the Alhambra?", "Spain", "The Alhambra is in Granada, Spain."],
    ["In which country is the Leaning Tower of Pisa?", "Italy", "The Leaning Tower of Pisa is in Italy."],
    ["Which planet is closest to the Sun?", "Mercury", "Mercury is the innermost planet in the Solar System."],
    ["Which planet has the highest average surface temperature?", "Venus", "Venus has the highest average surface temperature."],
    ["Which is the largest planet in the Solar System?", "Jupiter", "Jupiter is the largest planet in the Solar System."],
    ["Which planet is famous for its prominent rings?", "Saturn", "Saturn's rings are its most recognizable feature."],
    ["Which planet is home to Olympus Mons?", "Mars", "Olympus Mons is a giant volcano on Mars."],
    ["Which planet is farthest from the Sun among the eight planets?", "Neptune", "Neptune is the eighth and farthest recognized planet from the Sun."],
    ["Which planet is third from the Sun?", "Earth", "Earth is the third planet from the Sun."],
    ["What is Earth's natural satellite called?", "The Moon", "Earth's natural satellite is the Moon."],
    ["What galaxy contains our Solar System?", "Milky Way", "Our Solar System is part of the Milky Way galaxy."],
    ["What kind of object is the Sun?", "A star", "The Sun is the star at the center of our Solar System."],
    ["How many planets are recognized in our Solar System?", "Eight", "There are eight recognized planets in our Solar System."],
    ["Which planet rotates with an extreme tilt, almost on its side?", "Uranus", "Uranus has an axial tilt of about 98 degrees."],
    ["Which planet has the Great Red Spot?", "Jupiter", "The Great Red Spot is a long-lived storm in Jupiter's atmosphere."],
    ["What is the largest moon in the Solar System?", "Ganymede", "Jupiter's moon Ganymede is the largest moon in the Solar System."],
    ["Titan is a moon of which planet?", "Saturn", "Titan is Saturn's largest moon."],
    ["Which dwarf planet is located in the Kuiper Belt?", "Pluto", "Pluto is a dwarf planet in the Kuiper Belt."],
    ["Which planet has the shortest year?", "Mercury", "Mercury completes an orbit around the Sun in about 88 Earth days."],
    ["Which planet has a rotation period longer than its year?", "Venus", "Venus takes longer to rotate once than to orbit the Sun."],
    ["What force keeps planets in orbit around the Sun?", "Gravity", "Gravity keeps planets in orbit around the Sun."],
    ["Between which two planets is the main asteroid belt?", "Mars and Jupiter", "The main asteroid belt lies between Mars and Jupiter."],
    ["Which planet appears blue partly because of methane in its atmosphere?", "Neptune", "Methane in Neptune's atmosphere absorbs red light."],
    ["Which planet has the most visible cloud bands?", "Jupiter", "Jupiter's atmosphere has prominent alternating cloud bands."],
    ["What is the name of the path a planet follows around a star?", "An orbit", "An orbit is the path an object follows around another object."],
    ["What is a light-year a measurement of?", "Distance", "A light-year is the distance light travels in one year."],
    ["Which planet is known for its large, ancient impact basin Hellas Planitia?", "Mars", "Hellas Planitia is a large impact basin on Mars."],
    ["Which planet is the second from the Sun?", "Venus", "Venus is the second planet from the Sun."],
    ["What is the closest star to Earth?", "The Sun", "The Sun is the closest star to Earth."],
  ];
  const knowledgeAnswers = knowledgeFacts.map((fact) => fact[1]);
  const knowledgeQuestions = knowledgeFacts.map((fact, index) =>
    makeChoiceQuestion(
      fact[0],
      fact[1],
      knowledgeAnswers,
      fact[2],
      index
    )
  );

  const quizzes = {
    triggers: triggerQuestions,
    soql: soqlQuestions,
    apex: apexQuestions,
    knowledge: knowledgeQuestions,
    aptitude: aptitudeQuestions,
  };

  document.querySelectorAll("[data-quiz]").forEach((quiz) => {
    let questions = shuffled(quizzes[quiz.dataset.quiz]);
    const progressElement = quiz.querySelector("[data-quiz-progress]");
    const questionElement = quiz.querySelector("[data-quiz-question]");
    const optionsElement = quiz.querySelector("[data-quiz-options]");
    const feedbackElement = quiz.querySelector("[data-quiz-feedback]");
    const scoreElement = quiz.querySelector("[data-quiz-score]");
    const nextButton = quiz.querySelector("[data-quiz-next]");
    let questionIndex = 0;
    let score = 0;
    let answered = false;
    let completed = false;

    function renderQuestion() {
      const question = questions[questionIndex];
      progressElement.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
      questionElement.textContent = question.question;
      feedbackElement.textContent = "";
      clearChildren(optionsElement);
      nextButton.hidden = true;
      nextButton.textContent = "Next question";
      answered = false;

      question.options.forEach((option, index) => {
        const optionButton = document.createElement("button");
        optionButton.className = "quiz-option";
        optionButton.type = "button";
        optionButton.textContent = option;
        optionButton.addEventListener("click", () => {
          if (answered) {
            return;
          }

          answered = true;
          window.playGameSound();
          const isCorrect = index === question.answer;
          if (isCorrect) {
            score += 1;
            scoreElement.textContent = String(score);
            feedbackElement.textContent = `Correct! ${question.explanation}`;
          } else {
            feedbackElement.textContent = `Not quite. Correct answer: ${question.options[question.answer]}. ${question.explanation}`;
          }

          optionsElement.querySelectorAll("button").forEach((button, buttonIndex) => {
            button.disabled = true;
            if (buttonIndex === question.answer) {
              button.classList.add("is-correct");
            } else if (buttonIndex === index) {
              button.classList.add("is-incorrect");
            }
          });
          nextButton.hidden = false;
          nextButton.textContent =
            questionIndex === questions.length - 1
              ? "See results"
              : "Next question";
        });
        optionsElement.appendChild(optionButton);
      });
    }

    nextButton.addEventListener("click", () => {
      window.playGameSound();
      if (completed) {
        questions = shuffled(quizzes[quiz.dataset.quiz]);
        questionIndex = 0;
        score = 0;
        scoreElement.textContent = "0";
        completed = false;
        renderQuestion();
        return;
      }

      if (questionIndex === questions.length - 1) {
        completed = true;
        progressElement.textContent = `Completed ${questions.length} questions`;
        questionElement.textContent = "Quiz complete!";
        clearChildren(optionsElement);
        feedbackElement.textContent = `Your score: ${score} out of ${questions.length}.`;
        nextButton.textContent = "Play again";
        return;
      }

      questionIndex += 1;
      renderQuestion();
    });

    renderQuestion();
  });

  const wordGrid = document.querySelector("[data-word-grid]");
  if (wordGrid) {
    const gridSize = 12;
    const wordBank = [
      "TRIGGER", "APEX", "SOQL", "FLOW", "CLOUD", "LWC",
      "LEAD", "CASE", "CLASS", "DEBUG", "QUERY", "ORDER",
      "SELECT", "UPDATE", "INSERT", "DELETE", "ACCOUNT", "CONTACT",
      "FIELD", "LIMIT", "LOOP", "LIST", "MAP", "SET",
      "METHOD", "SYSTEM", "TEST", "BULK", "RECORD", "SALESFORCE",
      "AUTOMATION", "DEVELOPER", "PROFILE", "OBJECT", "DATABASE", "REPORT",
    ];
    let words = [];
    let letters = [];
    let puzzleNumber = 0;
    let score = 0;
    const foundWords = new Set();
    const foundCells = new Set();
    let selectedCells = [];
    let selectionDirection = null;
    const wordItems = document.querySelector("[data-word-list]");
    const wordFeedback = document.querySelector("[data-word-feedback]");
    const puzzleProgress = document.querySelector("[data-word-puzzle-progress]");
    const scoreElement = document.querySelector("[data-word-score]");
    const nextPuzzleButton = document.querySelector("[data-next-word-puzzle]");
    const clearSelectionButton = document.querySelector(
      "[data-clear-word-selection]"
    );
    const wordItemsByWord = new Map();

    function clearWordSelection() {
      selectedCells.forEach((cell) => {
        cell.classList.remove("is-selected");
      });
      selectedCells = [];
      selectionDirection = null;
    }

    function buildPuzzle() {
      clearChildren(wordGrid);
      clearChildren(wordItems);
      foundWords.clear();
      foundCells.clear();
      selectedCells = [];
      selectionDirection = null;
      wordItemsByWord.clear();
      words = shuffled(wordBank).slice(0, 6);
      letters = Array.from({ length: gridSize }, () =>
        Array(gridSize).fill("")
      );
      puzzleNumber += 1;
      puzzleProgress.textContent = `Puzzle ${puzzleNumber} · 100+ puzzles available`;
      wordFeedback.textContent = "";
      nextPuzzleButton.hidden = true;

      words.forEach((word, index) => {
        const row = index * 2;
        const isReversed = Math.random() < 0.5;
        const placedWord = isReversed
          ? word.split("").reverse().join("")
          : word;
        const startColumn = Math.floor(
          Math.random() * (gridSize - placedWord.length + 1)
        );
        for (let letterIndex = 0; letterIndex < placedWord.length; letterIndex += 1) {
          letters[row][startColumn + letterIndex] = placedWord[letterIndex];
        }

        const item = document.createElement("li");
        item.textContent = word;
        item.dataset.wordItem = word;
        wordItems.appendChild(item);
        wordItemsByWord.set(word, item);
      });

      for (let row = 0; row < gridSize; row += 1) {
        for (let column = 0; column < gridSize; column += 1) {
          if (!letters[row][column]) {
            letters[row][column] =
              "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
          }

          const cell = document.createElement("button");
          cell.className = "word-cell";
          cell.type = "button";
          cell.textContent = letters[row][column];
          cell.dataset.row = String(row);
          cell.dataset.column = String(column);
          cell.dataset.letter = letters[row][column];
          cell.setAttribute(
            "aria-label",
            `Row ${row + 1}, column ${column + 1}: ${letters[row][column]}`
          );
          cell.addEventListener("click", () => {
            selectWordCell(cell);
            window.playGameSound();
          });
          wordGrid.appendChild(cell);
        }
      }
    }

    function isWordPrefix(value) {
      const reverseValue = value.split("").reverse().join("");
      return words.some((word) => {
        if (foundWords.has(word)) {
          return false;
        }

        return (
          word.startsWith(value) ||
          word.endsWith(value) ||
          word.startsWith(reverseValue) ||
          word.endsWith(reverseValue)
        );
      });
    }

    function selectWordCell(cell) {
      if (foundCells.has(cell)) {
        return;
      }

      if (selectedCells.includes(cell)) {
        clearWordSelection();
        return;
      }

      if (selectedCells.length > 0) {
        const previousCell = selectedCells[selectedCells.length - 1];
        const rowStep = Number(cell.dataset.row) - Number(previousCell.dataset.row);
        const columnStep =
          Number(cell.dataset.column) - Number(previousCell.dataset.column);

        if (
          Math.abs(rowStep) > 1 ||
          Math.abs(columnStep) > 1 ||
          (rowStep === 0 && columnStep === 0) ||
          (selectionDirection &&
            (rowStep !== selectionDirection.row ||
              columnStep !== selectionDirection.column))
        ) {
          clearWordSelection();
        } else if (!selectionDirection) {
          selectionDirection = { row: rowStep, column: columnStep };
        }
      }

      selectedCells.push(cell);
      cell.classList.add("is-selected");
      const selection = selectedCells
        .map((selectedCell) => selectedCell.dataset.letter)
        .join("");
      const reverseSelection = selection.split("").reverse().join("");
      const matchedWord = words.find(
        (word) =>
          !foundWords.has(word) &&
          (word === selection || word === reverseSelection)
      );

      if (matchedWord) {
        foundWords.add(matchedWord);
        score += 1;
        scoreElement.textContent = String(score);
        selectedCells.forEach((selectedCell) => {
          selectedCell.classList.remove("is-selected");
          selectedCell.classList.add("is-found");
          foundCells.add(selectedCell);
        });
        wordItemsByWord.get(matchedWord).classList.add("is-found");
        wordFeedback.textContent = `Found ${matchedWord}!`;
        clearWordSelection();

        if (foundWords.size === words.length) {
          wordFeedback.textContent = "Great job—you found every word!";
          nextPuzzleButton.hidden = false;
        }
        return;
      }

      if (!isWordPrefix(selection)) {
        const lastCell = selectedCells[selectedCells.length - 1];
        clearWordSelection();
        if (isWordPrefix(lastCell.dataset.letter)) {
          selectedCells = [lastCell];
          lastCell.classList.add("is-selected");
        }
      }
    }

    clearSelectionButton.addEventListener("click", () => {
      clearWordSelection();
      wordFeedback.textContent = "Selection cleared.";
      window.playGameSound();
    });

    nextPuzzleButton.addEventListener("click", () => {
      buildPuzzle();
      window.playGameSound();
    });

    buildPuzzle();
  }

})();
