const screens = document.querySelectorAll(".screen");

const screenSetup = document.getElementById("screenSetup");
const screenCategory = document.getElementById("screenCategory");
const screenGameplay = document.getElementById("screenGameplay");
const screenSummary = document.getElementById("screenSummary");
const screenResult = document.getElementById("screenResult");

const startBtn = document.getElementById("startgameBtn");
const p1Input = document.getElementById("player1");
const p2Input = document.getElementById("player2");
const errorText = document.getElementById("setupError");

const categorySelect = document.getElementById("categorySelect");
const roundBtn = document.getElementById("startroundBtn");
const roundText = document.getElementById("roundNumber");

const gameInfo = document.getElementById("gameInfo");
const scoresText = document.getElementById("scores");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");
const answerResult = document.getElementById("answerResult");
const nextBtn = document.getElementById("nextBtn");

const nextRoundBtn = document.getElementById("nextroundBtn");
const endGameBtn = document.getElementById("endgameBtn");

const finalP1 = document.getElementById("finalscoreP1");
const finalP2 = document.getElementById("finalscoreP2");
const winnerText = document.getElementById("winner");

let state = {
  players: {
    p1: { name: "", score: 0 },
    p2: { name: "", score: 0 }
  },
  round: 1,
  usedCategories: [],
  questions: [],
  index: 0,
  answered: false
};

let flow = [
  { diff: "easy", player: "p1" },
  { diff: "easy", player: "p2" },
  { diff: "medium", player: "p1" },
  { diff: "medium", player: "p2" },
  { diff: "hard", player: "p1" },
  { diff: "hard", player: "p2" }
];

let categories = [
  "General Knowledge",
  "Science",
  "History",
  "Geography",
  "Sports",
  "Music"
];

function showScreen(id) {
  for (let i = 0; i < screens.length; i++) {
    screens[i].classList.remove("active");
  }
  document.getElementById(id).classList.add("active");
}

startBtn.addEventListener("click", function () {
  let p1 = p1Input.value.trim();
  let p2 = p2Input.value.trim();

  if (p1 === "" || p2 === "") {
    errorText.innerText = "Both names are required";
    return;
  }

  if (p1 === p2) {
    errorText.innerText = "Names must be unique";
    return;
  }

  state.players.p1.name = p1;
  state.players.p2.name = p2;

  loadCategories();
  showScreen("screenCategory");
});

function loadCategories() {
  categorySelect.innerHTML = "";

  for (let i = 0; i < categories.length; i++) {
    if (state.usedCategories.indexOf(categories[i]) === -1) {
      let opt = document.createElement("option");
      opt.value = categories[i];
      opt.innerText = categories[i].toUpperCase();
      categorySelect.appendChild(opt);
    }
  }
}

async function fetchQuestions(cat) {
  let easyRes = await fetch("https://the-trivia-api.com/v2/questions?categories=" + cat + "&difficulty=easy&limit=2");
  let medRes = await fetch("https://the-trivia-api.com/v2/questions?categories=" + cat + "&difficulty=medium&limit=2");
  let hardRes = await fetch("https://the-trivia-api.com/v2/questions?categories=" + cat + "&difficulty=hard&limit=2");

  let easy = await easyRes.json();
  let medium = await medRes.json();
  let hard = await hardRes.json();

  state.questions = [...easy, ...medium, ...hard];
}

roundBtn.addEventListener("click", async function () {
  let cat = categorySelect.value;
  state.usedCategories.push(cat);

  await fetchQuestions(cat);
  state.index = 0;

  showQuestion();
  showScreen("screenGameplay");
});

function showQuestion() {
  state.answered = false;

  let q = state.questions[state.index];
  let turn = flow[state.index];

  gameInfo.innerText =
    "Round " + state.round + " | " +
    state.usedCategories[state.round - 1] + " | " +
    turn.diff.toUpperCase() + " | " +
    state.players[turn.player].name + "'s Turn";

  scoresText.innerText =
    state.players.p1.name + ": " + state.players.p1.score + " | " +
    state.players.p2.name + ": " + state.players.p2.score;

  questionText.innerText = q.question.text;
  answerResult.innerText = "";
  optionsDiv.innerHTML = "";

  let options = [...q.incorrectAnswers, q.correctAnswer];

  options.sort(function () {
    return Math.random() - 0.5;
  });

  for (let i = 0; i < options.length; i++) {
    let btn = document.createElement("button");
    btn.innerText = options[i];
    btn.className = "optionBtn";
    btn.onclick = handleAnswer(btn, options[i], q.correctAnswer, turn.diff, turn.player);
    optionsDiv.appendChild(btn);
  }
  nextBtn.disabled = true;
}

function handleAnswer(btn, selected, correct, diff, player) {
  return function () {
    if (state.answered) return;
    state.answered = true;

    let buttons = document.querySelectorAll(".optionBtn");
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].disabled = true;
    }

    if (selected === correct) {
      btn.classList.add("correct");
      answerResult.innerText = "Correct!";
      if (diff === "easy") state.players[player].score += 10;
      else if (diff === "medium") state.players[player].score += 15;
      else if (diff === "hard") state.players[player].score += 20;
    } else {
      btn.classList.add("wrong");
      answerResult.innerText = "Wrong!";
    }

    nextBtn.disabled = false;
  };
}

nextBtn.addEventListener("click", function () {
  state.index++;
  if (state.index < 6) {
    showQuestion();
  } else {
    showScreen("screenSummary");
  }
});

nextRoundBtn.addEventListener("click", function () {
  state.round++;

  if (state.usedCategories.length === categories.length) {
    nextRoundBtn.disabled = true;
    return;
  }

  roundText.innerText = "Round " + state.round;
  loadCategories();
  showScreen("screenCategory");
});

endGameBtn.addEventListener("click", function () {
  showFinalResult();
});

function showFinalResult() {
  let p1 = state.players.p1;
  let p2 = state.players.p2;

  finalP1.innerText = p1.name + ": " + p1.score;
  finalP2.innerText = p2.name + ": " + p2.score;

  let result = "It's a Draw!";
  if (p1.score > p2.score) result = p1.name + " Wins!";
  if (p2.score > p1.score) result = p2.name + " Wins!";

  winnerText.innerText = result;
  showScreen("screenResult");
}
