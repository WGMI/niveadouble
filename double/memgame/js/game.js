const images = [
    { 
        primary: 'assets/3.png',  
        hint: 'assets/hints/Tumeric_Ans.png'
    },
    { 
        primary: 'assets/4.png',  
        hint: 'assets/hints/VitC_Ans.png'
    },
    { 
        primary: 'assets/1.png',  
        hint: 'assets/hints/Pearl_Ans.png'
    },
    { 
        primary: 'assets/2.png',  
        hint: 'assets/hints/SPF_Ans.png'
    },
    // Duplicate the images to create 8 pairs
    { 
        primary: 'assets/3.png',  
        hint: 'assets/hints/Tumeric_Ans.png'
    },
    { 
        primary: 'assets/4.png',  
        hint: 'assets/hints/VitC_Ans.png'
    },
    { 
        primary: 'assets/1.png',  
        hint: 'assets/hints/Pearl_Ans.png'
    },
    { 
        primary: 'assets/2.png',  
        hint: 'assets/hints/SPF_Ans.png'
    }
];

// Set the initial timer values in seconds (1 minute and 50 seconds = 110 seconds)
let totalTime = 110000; // 110 seconds in milliseconds
let timerInterval; // Add this variable for the timer

let score = 0;
let flippedCards = [];
let matchedPairs = 0;

function createGameBoard() {
    const gameBoard = document.getElementById('game-board');
    const cards = [];
    
    // Create pairs of cards
    images.forEach((image, index) => {
        const pairIndex = Math.floor(index % 4);
        
        // Create one card with primary image
        cards.push({
            id: `card-${cards.length}`,
            backImage: image.primary,
            matched: false,
            pairIndex: pairIndex,
            isPrimary: true
        });
        // Create one card with hint image
        cards.push({
            id: `card-${cards.length}`,
            backImage: image.hint,
            matched: false,
            pairIndex: pairIndex,
            isPrimary: false
        });
    });

    // Shuffle cards
    cards.sort(() => Math.random() - 0.5);

    // Create card elements
    cards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card flip'; // Add flip class by default
        cardElement.id = card.id;
        cardElement.style.position = 'relative';
        
        const cardInner = document.createElement('div');
        cardInner.className = 'card-inner';
        
        const front = document.createElement('div');
        front.className = 'card-front';
        front.style.backgroundImage = `url(assets/New-tile-cover.png)`;

        const back = document.createElement('div');
        back.className = 'card-back';
        back.style.backgroundImage = `url(${card.backImage})`;

        cardInner.appendChild(front);
        cardInner.appendChild(back);
        cardElement.appendChild(cardInner);

        cardElement.addEventListener('click', () => flipCard(cardElement, card));
        gameBoard.appendChild(cardElement);
    });
}

function flipCard(cardElement, card) {
    // Ignore if two cards are already flipped, card is matched, or failed
    if (flippedCards.length === 2 || card.matched || card.failed) {
        return;
    }

    // If one card is already flipped, check if we're trying to match same types
    if (flippedCards.length === 1) {
        const firstCard = flippedCards[0].card;
        // If trying to match primary with primary or hint with hint
        if (firstCard.isPrimary === card.isPrimary) {
            // Remove selection from first card and clear flippedCards array
            flippedCards[0].element.classList.remove('selected');
            flippedCards = [];
            return;
        }
    }

    // Only highlight selection without flipping
    cardElement.classList.add('selected');
    flippedCards.push({ element: cardElement, card: card });

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    const [first, second] = flippedCards;
    const samePairIndex = first.card.pairIndex === second.card.pairIndex;
    const isPrimaryAndHint = first.card.isPrimary !== second.card.isPrimary;
    const match = samePairIndex && isPrimaryAndHint;

    if (match) {
        score += 10;
        matchedPairs++;
        first.card.matched = true;
        second.card.matched = true;
        
        // Remove selection and flip cards after a delay
        setTimeout(() => {
            first.element.classList.remove('selected');
            second.element.classList.remove('selected');
            first.element.classList.remove('flip');
            second.element.classList.remove('flip');
            flippedCards = [];
        }, 1000);
        
        updateScore();

        if (matchedPairs === images.length) {
            endGame('complete');
        }
    } else {
        first.card.failed = true;
        second.card.failed = true;
        
        // Create and add red overlay elements while cards are still flipped
        const overlay1 = createOverlay('red');
        const overlay2 = createOverlay('red');
        first.element.appendChild(overlay1);
        second.element.appendChild(overlay2);
        
        // Wait to show the red overlay, then flip cards back
        setTimeout(() => {
            first.element.classList.remove('selected');
            second.element.classList.remove('selected');
            first.element.classList.remove('flip');
            second.element.classList.remove('flip');
            flippedCards = [];
            checkGameEnd();
        }, 1000);
    }
}

function checkGameEnd() {
    const allCards = document.querySelectorAll('.card');
    const allCardsFinished = Array.from(allCards).every(card => {
        // A card is finished if it's either matched (flipped face-down) 
        // or has a red overlay (failed match)
        return !card.classList.contains('flip') || card.querySelector('.match-overlay');
    });
    
    if (allCardsFinished) {
        endGame('failed');
    }
}

function updateScore() {
    document.getElementById('score').textContent = `Score: ${score}`;
}

// Add this new function to handle the timer
function startTimer() {
    const timerElement = document.querySelector('.timer');
    const startTime = Date.now();
    const endTime = startTime + totalTime;

    timerInterval = setInterval(() => {
        const currentTime = Date.now();
        const remainingTime = endTime - currentTime;

        if (remainingTime <= 0) {
            endGame('timeout');
            return;
        }

        // Convert remaining time to minutes and seconds
        const minutes = Math.floor(remainingTime / 60000);
        const seconds = Math.floor((remainingTime % 60000) / 1000);
        
        // Update timer display
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function endGame(reason) {
    clearInterval(timerInterval);
    
    // Show confetti if there's any score
    if (score > 0) {
        confetti({
            particleCount: 500,
            spread: 70,
            origin: { y: 0.6 }
        });
    }

    // Redirect to results page with score
    setTimeout(() => {
        window.location.href = `result.html?score=${score}`;
    }, 1000); // Short delay to allow confetti to show
}

function restartGame() {
    window.location.href = 'index.html';
    return
    // Remove the dialog
    const dialog = document.querySelector('.completion-dialog');
    if (dialog) {
        dialog.remove();
    }

    // Reset game state
    score = 0;
    matchedPairs = 0;
    flippedCards = [];
    
    // Clear the game board
    const gameBoard = document.getElementById('game-board');
    gameBoard.innerHTML = '';
    
    // Restart the game
    createGameBoard();
    updateScore();
    startTimer();
}

// Modify the createOverlay function to accept a color parameter
function createOverlay(color = 'green') {
    const overlay = document.createElement('div');
    overlay.className = 'match-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: ${color === 'red' ? 'rgba(255, 0, 0, 0.3)' : 'rgba(0, 255, 0, 0.3)'};
        pointer-events: none;
        z-index: 2;
        animation: fadeIn 0.3s ease-in;
    `;
    return overlay;
}

// Modify the window.addEventListener
window.addEventListener('DOMContentLoaded', () => {
    createGameBoard();
    updateScore();
    startTimer();
});
