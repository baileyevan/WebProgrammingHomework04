const animals = [
    'cat', 'dog', 'frog', 'giraffe', 'hippo',
    'lion', 'lizard', 'meerkat', 'owl', 'panther', 'penguin', 'zebra'
];

const startBtn = document.getElementById('start-game-btn');
const grid = document.getElementById('grid-container');
const numPairsSelect = document.getElementById('numOfPairs');
const difficultySelect = document.getElementById('difficulty');
const timerDisplay = document.getElementById('timer');
const resetBtn = document.getElementById('reset-game-btn');
const currentScore = document.getElementById('current-score');
const submitScoreBtn = document.getElementById('submit-score-btn');
const refreshScoresBtn = document.getElementById('refresh-scores');
const nameInput = document.getElementById('name');

let gameStarted = false;
let selectedDifficulty = difficultySelect.value;

// game state
let count = 0;
let animal1 = null;
let animal2 = null;
let guess1Id = null;
let guess2Id = null;
let lockBoard = false;
let timerInterval = null;
let matchesFound = 0;

let score = 0;
let donePlaying = false;
let user = '';



nameInput.addEventListener('input', (event) => {
    user = event.target.value.trim();
});



submitScoreBtn.addEventListener('click', () => {
    saveScore({ name: user, score: score });
});

resetBtn.addEventListener('click', resetGame);
refreshScoresBtn.addEventListener('click', () => {
    console.log("Refresh clicked");
    refreshScores();
});

startBtn.addEventListener('click', () => {
    if (!gameStarted) {
        startGame();
        gameStarted = true;
    }
});

difficultySelect.addEventListener('change', (event) => {
    if (!gameStarted) {
        selectedDifficulty = event.target.value;
    }
});



function saveScore({ name, score }) {
    if (!name) {
        alert("Enter a name!");
        return;
    }

    let scores = JSON.parse(localStorage.getItem('scores')) || [];

    const newEntry = {
        name: String(name),
        score: Number(score)
    };

    console.log("Saving clean:", newEntry);

    scores.push(newEntry);

    localStorage.setItem('scores', JSON.stringify(scores));

    refreshScores();
}

function getScores() {
    return JSON.parse(localStorage.getItem('scores')) || [];
}

function getSortedScores() {
    return getScores().sort((a, b) => b.score - a.score);
}

function refreshScores() {
    const scoresList = document.getElementById('score-list');
    scoresList.innerHTML = '';

    let scores = JSON.parse(localStorage.getItem('scores')) || [];


    scores = scores.filter(s =>
        typeof s === 'object' &&
        s !== null &&
        typeof s.name === 'string' &&
        typeof s.score === 'number'
    );

    scores.sort((a, b) => b.score - a.score);

    if (scores.length === 0) {
        const li = document.createElement('li');
        li.textContent = "No scores yet";
        scoresList.appendChild(li);
        return;
    }

    scores.slice(0, 5).forEach(s => {
        const li = document.createElement('li');
        li.classList.add('score-entry');
        li.textContent = `${s.name} - ${s.score}`;
        scoresList.appendChild(li);
    });
}



function startGame() {
    grid.innerHTML = '';
    donePlaying = false;
    score = 0;
    currentScore.textContent = `Score: ${score}`;

    const numPairs = parseInt(numPairsSelect.value);

    let selectedAnimals = shuffle([...animals]).slice(0, numPairs);
    let cardList = shuffle([...selectedAnimals, ...selectedAnimals]);

    cardList.forEach((animal, index) => {
        const card = document.createElement('div');
        card.classList.add('card', animal);
        card.id = index;
        grid.appendChild(card);
    });

    resetState();
    previewCards();

    setTimeout(() => {
        startClock(numPairs);
    }, getPreviewTime());
}

function previewCards() {
    lockBoard = true;

    setTimeout(() => {
        document.querySelectorAll('.card').forEach(card => {
            card.classList.add('flipped');
        });
        lockBoard = false;
    }, getPreviewTime());
}

function getPreviewTime() {
    if (selectedDifficulty === 'easy') return 3000;
    if (selectedDifficulty === 'medium') return 5000;
    if (selectedDifficulty === 'hard') return 8000;
    return 3000;
}

function startClock(numPairs) {
    let seconds;

    if (numPairs === 8) seconds = 120;
    else if (numPairs === 10) seconds = 150;
    else seconds = 180;

    timerDisplay.textContent = `Time: ${seconds}s`;

    timerInterval = setInterval(() => {
        seconds--;
        score--;
        currentScore.textContent = `Score: ${score}`;
        timerDisplay.textContent = `Time: ${seconds}s`;

        if (seconds <= 0) {
            clearInterval(timerInterval);
            alert("Time's up!");
        }
    }, 1000);
}

function resetGame() {
    if (timerInterval) clearInterval(timerInterval);

    grid.innerHTML = '';
    gameStarted = false;
    lockBoard = false;
    matchesFound = 0;
    donePlaying = false;

    resetState();

    score = 0;
    currentScore.textContent = `Score: ${score}`;
    timerDisplay.textContent = 'Time: 0s';
}



document.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card || lockBoard) return;

    let clickedAnimal = animals.find(a => card.classList.contains(a));
    if (!clickedAnimal) return;

    if (!card.classList.contains('flipped')) return;
    if (count === 1 && card.id === guess1Id) return;

    card.classList.remove('flipped');
    count++;

    if (count === 1) {
        animal1 = clickedAnimal;
        guess1Id = card.id;

    } else {
        animal2 = clickedAnimal;
        guess2Id = card.id;

        let guess1 = document.getElementById(guess1Id);
        let guess2 = document.getElementById(guess2Id);

        if (animal1 === animal2) {
            score += 10;
            currentScore.textContent = `Score: ${score}`;

            guess1.classList.add('matched');
            guess2.classList.add('matched');

            matchesFound++;

            if (matchesFound === parseInt(numPairsSelect.value)) {
                clearInterval(timerInterval);
                donePlaying = true;
                alert('You win!');
                return;
            }

            resetState();

        } else {
            score -= 5;
            currentScore.textContent = `Score: ${score}`;

            lockBoard = true;

            setTimeout(() => {
                guess1.classList.add('flipped');
                guess2.classList.add('flipped');
                resetState();
                lockBoard = false;
            }, getDelay());
        }
    }
});



function resetState() {
    count = 0;
    animal1 = null;
    animal2 = null;
    guess1Id = null;
    guess2Id = null;
}

function getDelay() {
    if (selectedDifficulty === 'easy') return 1500;
    if (selectedDifficulty === 'medium') return 1000;
    return 500;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

refreshScores();