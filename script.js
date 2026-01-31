document.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loading-screen');
    const mainApp = document.getElementById('main-app');
    
    const loginScreen = document.getElementById('login-screen');
    const nameInput = document.getElementById('player-name-input');
    const nextBtn = document.getElementById('next-btn');

    const modeScreen = document.getElementById('mode-screen');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const backLoginBtn = document.getElementById('back-login-btn');
    
    const rulesBtnClassic = document.getElementById('rules-toggle-btn');
    const rulesBtnInfinity = document.getElementById('rules-toggle-inf');

    const difficultyScreen = document.getElementById('difficulty-screen');
    const diffBtns = document.querySelectorAll('.diff-btn');
    const diffDesc = document.getElementById('diff-desc');
    const backModeBtn = document.getElementById('back-mode-btn');

    const gameScreen = document.getElementById('game-screen');
    const p1NameDisp = document.getElementById('p1-name');
    const p2NameDisp = document.getElementById('p2-name');
    const turnIndicator = document.getElementById('turn-indicator');
    const infinityNotice = document.getElementById('infinity-notice');
    const cells = document.querySelectorAll('.cell');

    const resultScreen = document.getElementById('result-screen');
    const resultTitle = document.getElementById('result-title');
    const resultMsg = document.getElementById('result-msg');
    const restartBtn = document.getElementById('restart-btn');
    const homeBtn = document.getElementById('home-btn');
    const shareBtn = document.getElementById('share-x-btn');

    const sfxClick = document.getElementById('sfx-click');
    const sfxWin = document.getElementById('sfx-win');
    const sfxAlert = document.getElementById('sfx-alert');

    let playerName = "PLAYER";
    let gameMode = "multi"; 
    let rulesMode = "classic"; 
    let aiDifficulty = "easy"; 
    let currentPlayer = "X";
    let board = ["", "", "", "", "", "", "", "", ""];
    let isGameActive = false;

    let movesX = [];
    let movesO = [];

    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    function playSound(sound) {
        try {
            sound.currentTime = 0;
            sound.play();
        } catch (e) {
            console.log("Audio not loaded");
        }
    }

    setTimeout(() => {
        loadingScreen.style.display = 'none';
        mainApp.classList.remove('hidden');
    }, 2800);

    nameInput.addEventListener('input', (e) => {
        nextBtn.disabled = e.target.value.trim() === "";
        if(!nextBtn.disabled) playSound(sfxClick);
    });

    nextBtn.addEventListener('click', () => {
        playSound(sfxClick);
        playerName = nameInput.value.trim().toUpperCase();
        loginScreen.classList.add('hidden');
        modeScreen.classList.remove('hidden');
    });

    rulesBtnClassic.addEventListener('click', () => {
        playSound(sfxClick);
        rulesMode = "classic";
        rulesBtnClassic.classList.add('active-mode');
        rulesBtnInfinity.classList.remove('active-mode');
    });

    rulesBtnInfinity.addEventListener('click', () => {
        playSound(sfxClick);
        rulesMode = "infinity";
        rulesBtnInfinity.classList.add('active-mode');
        rulesBtnClassic.classList.remove('active-mode');
    });

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound(sfxClick);
            gameMode = btn.getAttribute('data-mode');
            if (gameMode === 'cpu') {
                modeScreen.classList.add('hidden');
                difficultyScreen.classList.remove('hidden');
            } else {
                initGame();
            }
        });
    });

    diffBtns.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            const d = btn.getAttribute('data-diff');
            if(d === 'easy') diffDesc.innerText = "NO LOGIC. PURE RANDOM.";
            if(d === 'hard') diffDesc.innerText = "UNBEATABLE ALGORITHM.";
        });
        btn.addEventListener('mouseleave', () => {
            diffDesc.innerText = "SELECT DIFFICULTY";
        });
        btn.addEventListener('click', () => {
            playSound(sfxClick);
            aiDifficulty = btn.getAttribute('data-diff');
            initGame();
        });
    });

    backLoginBtn.addEventListener('click', () => {
        playSound(sfxClick);
        modeScreen.classList.add('hidden');
        loginScreen.classList.remove('hidden');
    });

    backModeBtn.addEventListener('click', () => {
        playSound(sfxClick);
        difficultyScreen.classList.add('hidden');
        modeScreen.classList.remove('hidden');
    });

    function initGame() {
        modeScreen.classList.add('hidden');
        difficultyScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        
        p1NameDisp.innerText = playerName;
        if (gameMode === 'cpu') {
            p2NameDisp.innerText = `AI:${aiDifficulty.toUpperCase()}`;
        } else {
            p2NameDisp.innerText = "PLAYER 2";
        }

        if (rulesMode === 'infinity') {
            infinityNotice.classList.remove('hidden');
        } else {
            infinityNotice.classList.add('hidden');
        }

        resetBoard();
    }

    function resetBoard() {
        board = ["", "", "", "", "", "", "", "", ""];
        isGameActive = true;
        currentPlayer = "X";
        turnIndicator.innerText = "X";
        resultScreen.classList.add('hidden');
        
        movesX = [];
        movesO = [];
        
        cells.forEach(cell => {
            cell.innerHTML = "";
            cell.classList.remove('x', 'o', 'winner-cell');
        });
    }

    cells.forEach(cell => {
        cell.addEventListener('click', (e) => {
            const index = parseInt(cell.getAttribute('data-index'));
            handleMove(index, cell);
        });
    });

    function handleMove(index, cellElement) {
        if (board[index] !== "" || !isGameActive) {
            playSound(sfxAlert);
            return;
        }

        playSound(sfxClick);
        placeMark(index, cellElement, currentPlayer);
        
        if (checkWin()) return;
        if (checkDraw()) return;

        swapTurn();

        if (gameMode === 'cpu' && currentPlayer === 'O' && isGameActive) {
            setTimeout(cpuMove, 500);
        }
    }

    function placeMark(index, cell, player) {
        // Infinity Mode Logic
        if (rulesMode === 'infinity') {
            if (player === 'X') {
                movesX.push(index);
                if (movesX.length > 3) {
                    const removeIndex = movesX.shift();
                    clearCell(removeIndex);
                }
            } else {
                movesO.push(index);
                if (movesO.length > 3) {
                    const removeIndex = movesO.shift();
                    clearCell(removeIndex);
                }
            }
        }

        board[index] = player;
        const imgPath = player === 'X' ? 'img/x.png' : 'img/o.png';
        cell.innerHTML = `<img src="${imgPath}" class="mark-img" alt="${player}">`;
    }

    function clearCell(index) {
        board[index] = "";
        const cell = document.querySelector(`.cell[data-index='${index}']`);
        if (cell) cell.innerHTML = "";
    }

    function swapTurn() {
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        turnIndicator.innerText = currentPlayer;
    }

    function cpuMove() {
        if (!isGameActive) return;
        let index;

        if (aiDifficulty === 'easy') {
            index = getRandomMove();
        } else if (aiDifficulty === 'hard') {
            index = getBestMoveMinimax();
        }

        if (index !== null) {
            const targetCell = document.querySelector(`.cell[data-index='${index}']`);
            placeMark(index, targetCell, "O");
            playSound(sfxClick);
            
            if (checkWin()) return;
            if (checkDraw()) return;
            
            swapTurn();
        }
    }

    function getRandomMove() {
        let available = [];
        board.forEach((val, idx) => { if(val === "") available.push(idx); });
        return available.length > 0 ? available[Math.floor(Math.random() * available.length)] : null;
    }

    function getBestMoveMinimax() {
        let bestScore = -Infinity;
        let move = null;
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, 0, false);
                board[i] = "";
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    function minimax(tempBoard, depth, isMaximizing) {
        let result = checkWinner(tempBoard);
        if (result !== null) {
            return result === 'O' ? 10 - depth : (result === 'X' ? depth - 10 : 0);
        }

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === "") {
                    tempBoard[i] = "O";
                    let score = minimax(tempBoard, depth + 1, false);
                    tempBoard[i] = "";
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === "") {
                    tempBoard[i] = "X";
                    let score = minimax(tempBoard, depth + 1, true);
                    tempBoard[i] = "";
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    function checkWinner(b) {
        for (let condition of winConditions) {
            let [a, bVal, c] = condition;
            if (b[a] && b[a] === b[bVal] && b[a] === b[c]) {
                return b[a];
            }
        }
        return b.includes("") ? null : 'tie';
    }

    function checkWin() {
        let roundWon = false;
        let winningLine = [];

        for (let i = 0; i < winConditions.length; i++) {
            const [a, b, c] = winConditions[i];
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                roundWon = true;
                winningLine = [a, b, c];
                break;
            }
        }

        if (roundWon) {
            playSound(sfxWin);
            highlightWinner(winningLine);
            endGame(false);
            return true;
        }
        return false;
    }

    function highlightWinner(indices) {
        indices.forEach(index => {
            const cell = document.querySelector(`.cell[data-index='${index}']`);
            if(cell) cell.classList.add('winner-cell');
        });
    }

    function checkDraw() {
        // In Infinity Mode, Draw is almost impossible unless looping, but standard logic applies
        if (!board.includes("") && rulesMode === 'classic') {
            endGame(true);
            return true;
        }
        return false;
    }

    function endGame(isDraw) {
        isGameActive = false;
        setTimeout(() => {
            gameScreen.classList.add('hidden');
            resultScreen.classList.remove('hidden');

            if (isDraw) {
                resultTitle.innerText = "SYSTEM HALTED";
                resultMsg.innerText = "DRAW GAME";
            } else {
                resultTitle.innerText = "VICTORY";
                let winnerName = currentPlayer === "X" ? playerName : "AI SYSTEM";
                resultMsg.innerText = `>> ${winnerName} <<`;
            }
            
            prepareShare(resultMsg.innerText);
        }, 1500); 
    }

    restartBtn.addEventListener('click', () => {
        playSound(sfxClick);
        resultScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        resetBoard();
    });

    homeBtn.addEventListener('click', () => {
        playSound(sfxClick);
        resultScreen.classList.add('hidden');
        gameScreen.classList.add('hidden');
        playerName = "";
        nameInput.value = "";
        nextBtn.disabled = true;
        loginScreen.classList.remove('hidden');
    });

    function prepareShare(msg) {
        const text = `Protocol: Cyber Tactics. Status: ${msg}. Mode: ${rulesMode.toUpperCase()}. #CyberTicTacToe`;
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        shareBtn.onclick = () => window.open(url, '_blank');
    }
});