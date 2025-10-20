const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const playerTurn = document.getElementById('player-turn');
const gameStatus = document.getElementById('game-status');
const resetBtn = document.getElementById('reset');
const modeRadios = document.querySelectorAll('input[name="mode"]');

let gameActive = true;
let currentPlayer = "X";
let gameState = ["", "", "", "", "", "", "", "", ""];
let mode = "two";

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

modeRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    mode = document.querySelector('input[name="mode"]:checked').value;
    resetGame();
  });
});

function handleCellClick(e) {
  const idx = Number(e.target.dataset.index);
  if (!gameActive || gameState[idx]) return;
  gameState[idx] = currentPlayer;
  e.target.textContent = currentPlayer;
  let winner = checkWinner();
  if (winner) {
    endGame(`Player ${winner} wins! 🎉`);
    highlightWinningCells(winner);
    return;
  } else if (!gameState.includes("")) {
    endGame("It's a Draw!");
    return;
  }
  if (mode === "two") {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    playerTurn.textContent = `Player ${currentPlayer}'s turn`;
  } else if (mode === "computer") {
    if (currentPlayer === "X") {
      currentPlayer = "O";
      playerTurn.textContent = "Computer's turn";
      setTimeout(computerMove, 500);
    }
  }
}

function checkWinner() {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (
      gameState[a] &&
      gameState[a] === gameState[b] &&
      gameState[a] === gameState[c]
    ) {
      return gameState[a];
    }
  }
  return null;
}

function highlightWinningCells(winner) {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (
      gameState[a] &&
      gameState[a] === gameState[b] &&
      gameState[a] === gameState[c]
    ) {
      cells[a].classList.add('winner');
      cells[b].classList.add('winner');
      cells[c].classList.add('winner');
      break;
    }
  }
}

function endGame(msg) {
  gameActive = false;
  playerTurn.textContent = "";
  gameStatus.textContent = msg;
}

function resetGame() {
  gameActive = true;
  currentPlayer = "X";
  gameState = ["", "", "", "", "", "", "", "", ""];
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove('winner');
  });
  gameStatus.textContent = "";
  if (mode === "two") {
    playerTurn.textContent = "Player X's turn";
  } else if (mode === "computer") {
    playerTurn.textContent = "Your turn (X)";
  }
}

function minimax(newBoard, player) {
  const availSpots = newBoard
    .map((val, idx) => val === "" ? idx : null)
    .filter(idx => idx !== null);
  if (checkWinnerBoard(newBoard) === "O") {
    return { score: 10 };
  } else if (checkWinnerBoard(newBoard) === "X") {
    return { score: -10 };
  } else if (availSpots.length === 0) {
    return { score: 0 };
  }
  const moves = [];
  for (let i = 0; i < availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];
    newBoard[availSpots[i]] = player;
    let result;
    if (player === "O") {
      result = minimax(newBoard, "X");
      move.score = result.score;
    } else {
      result = minimax(newBoard, "O");
      move.score = result.score;
    }
    newBoard[availSpots[i]] = "";
    moves.push(move);
  }
  let bestMove;
  if (player === "O") {
    let bestScore = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }
  return moves[bestMove];
}

function checkWinnerBoard(boardArr) {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (
      boardArr[a] &&
      boardArr[a] === boardArr[b] &&
      boardArr[a] === boardArr[c]
    ) {
      return boardArr[a];
    }
  }
  return null;
}

function computerMove() {
  if (!gameActive) return;
  const best = minimax([...gameState], "O");
  if (best !== undefined && best.index !== undefined) {
    gameState[best.index] = "O";
    cells[best.index].textContent = "O";
  }
  let winner = checkWinner();
  if (winner) {
    endGame(`Player ${winner === "O" ? "Computer" : winner} wins! 🎉`);
    highlightWinningCells(winner);
    return;
  } else if (!gameState.includes("")) {
    endGame("It's a Draw!");
    return;
  }
  currentPlayer = "X";
  playerTurn.textContent = `Your turn (X)`;
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
document.addEventListener('keydown', e => {
  if (e.key === 'r' || e.key === 'R') resetGame();
});

resetGame();
