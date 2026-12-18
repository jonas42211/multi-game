export class GameView {
    constructor() {
        this.board = document.querySelector("#game-board");
    this.cells = [];
    this.miniBoards = [];
        this.status = document.querySelector("#game-status");
        this.restartButton = document.querySelector("#restart-button");
        this.createRoomButton = document.querySelector("#create-room-button");
        this.joinRoomForm = document.querySelector("#join-room-form");
        this.roomCodeInput = document.querySelector("#room-code");
        this.roomMessage = document.querySelector("#room-message");
    this.createBoard();
}

createBoard() {
    for (let boardIndex = 0; boardIndex < 9; boardIndex += 1) {
        const miniBoard = document.createElement("div");
        miniBoard.className = "game__mini-board";

        for (let cellIndex = 0; cellIndex < 9; cellIndex += 1) {
            const cell = document.createElement("button");
            cell.className = "game__cell";
            cell.type = "button";
            cell.disabled = true;
            cell.dataset.boardIndex = boardIndex;
            cell.dataset.cellIndex = cellIndex;

            miniBoard.append(cell);
            this.cells.push(cell);
        }

        this.board.append(miniBoard);
        this.miniBoards.push(miniBoard);
    }
    }

onCellSelected(handler) {
        this.board.addEventListener("click", (event) => {
        const cell = event.target.closest("[data-board-index][data-cell-index]");
            if (cell) {
            handler(Number(cell.dataset.boardIndex), Number(cell.dataset.cellIndex));
            }
        });
    }

onRestart(handler) {
        this.restartButton.addEventListener("click", handler);
    }

onCreateRoom(handler) {
    this.createRoomButton.addEventListener("click", handler);
}

onJoinRoom(handler) {
    this.joinRoomForm.addEventListener("submit", (event) => {
        event.preventDefault();
        handler(this.roomCodeInput.value);
    });
}

showRoomMessage(message) {
    this.roomMessage.textContent = message;
}

showWaiting(message) {
    this.cells.forEach((cell) => {
        cell.disabled = true;
        cell.textContent = "";
        cell.classList.remove("game__cell--x", "game__cell--o");
    });
    this.status.textContent = message;
}

render(state, playerSymbol = "X") {
    const isMyTurn = state.currentPlayer === playerSymbol;
    const gameEnded = state.winner !== null || state.isDraw;

    this.miniBoards.forEach((miniBoard, boardIndex) => {
        const result = state.boardResults[boardIndex];
        const isOpen = result === null;

        miniBoard.classList.toggle(
            "game__mini-board--active",
            !gameEnded
                && isOpen
                && (state.activeBoardIndex === null || state.activeBoardIndex === boardIndex)
        );
        miniBoard.classList.toggle("game__mini-board--x", result === "X");
        miniBoard.classList.toggle("game__mini-board--o", result === "O");
        miniBoard.classList.toggle("game__mini-board--draw", result === "draw");
    });

    this.cells.forEach((cell) => {
        const boardIndex = Number(cell.dataset.boardIndex);
        const cellIndex = Number(cell.dataset.cellIndex);
        const value = state.boards[boardIndex][cellIndex];
        cell.classList.toggle("game__cell--x", value === "X");
        cell.classList.toggle("game__cell--o", value === "O");
        cell.textContent = value ?? "";
        cell.disabled = value !== null
            || gameEnded
            || !isMyTurn
            || state.boardResults[boardIndex] !== null
            || (state.activeBoardIndex !== null && state.activeBoardIndex !== boardIndex);
    });

    if (state.winner !== null) {
        this.status.textContent = state.winner === playerSymbol
            ? "Du vandt!"
            : "Din modstander vandt!";
    } else if (state.isDraw) {
        this.status.textContent = "Uafgjort!";
    } else {
        const boardInstruction = state.activeBoardIndex === null
            ? "Vælg en åben lille plade."
            : `Spil på lille plade ${state.activeBoardIndex + 1}.`;
        this.status.textContent = isMyTurn
            ? `Din tur (${playerSymbol}). ${boardInstruction}`
            : `Modstanderens tur (${state.currentPlayer}). ${boardInstruction}`;
    }
}
}
