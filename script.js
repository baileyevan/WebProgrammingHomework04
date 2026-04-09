document.addEventListener("DOMContentLoaded", () => {

    const clock = document.getElementById('clock');
    const soundToggle = document.getElementById('sound-toggle');
    const guessesLeftValue = document.getElementById('guesses-left-value');
    const winsValue = document.getElementById('wins-value');
    const roundsPlayedValue = document.getElementById('rounds-played-value');
    const feedback = document.getElementById('feedback');

    let audio = new Audio('./assets/bell-sound.mp3');

    let targetNumber = Math.floor(Math.random() * 100) + 1;
    let guessesLeft = 10;
    let wins = 0;
    let roundsPlayed = 0;
    let soundOn = false;

    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        clock.textContent = `${hours}:${minutes}:${seconds}`;
    }

    function toggleSound() {
        soundOn = !soundOn;
        soundToggle.textContent = soundOn ? 'On' : 'Off';
    }

    function checkGuess() {
        const guessInput = document.getElementById('guess-input');
        const guess = parseInt(guessInput.value);
        if (isNaN(guess) || guess < 1 || guess > 100) {
            feedback.textContent = 'Please enter a valid number between 1 and 100.';
            return;
        }
        guessesLeft--;
        guessesLeftValue.textContent = guessesLeft;
        if (guess === targetNumber) {
            wins++;
            winsValue.textContent = wins;
            feedback.textContent = 'Congratulations! You guessed the number!';
            if (soundOn) {
                audio.play();
            }
            resetGame();
        } else if (guess < targetNumber) {
            feedback.textContent = 'Too low! Try again.';
        } else {
            feedback.textContent = 'Too high! Try again.';
        }
        if (guessesLeft === 0) {
            feedback.textContent = `Game over! The number was ${targetNumber}.`;
            setTimeout(() => {

                resetGame();
            }, 3000); // Delay to show the last feedback before resetting


        }
    }

    function resetGame() {
        targetNumber = Math.floor(Math.random() * 100) + 1;
        guessesLeft = 10;
        guessesLeftValue.textContent = guessesLeft;
        roundsPlayed++;
        roundsPlayedValue.textContent = roundsPlayed;
        feedback.textContent = 'Take a guess to begin!';
        document.getElementById('guess-input').value = '';
    }

    setInterval(updateClock, 1000);
    soundToggle.addEventListener('click', toggleSound);
    document.getElementById('submit-btn').addEventListener('click', checkGuess);

    console.log('Script loaded successfully');
});