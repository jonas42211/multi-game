export class GameView {
    constructor() {
        this.board = document.querySelector("#game-board");
        this.cells = [...this.board.querySelectorAll("[data-index]")];
        this.status = document.querySelector("#game-status");
        this.restartButton = document.querySelector("#restart-button");
    }

    onCellSelected(handler) {
        this.board.addEventListener("click", (event) => {
            const cell = event.target.closest("[data-index]");
            if (cell) {
                handler(Number(cell.dataset.index));
            }
        });
    }

    onRestart(handler) {
        this.restartButton.addEventListener("click", handler);
    }

    render(state) {
        this.cells.forEach((cell, index) => {
            const value = state.board[index];
            cell.textContent = value ?? "";
            cell.disabled = value !== null || state.winner !== null || state.isDraw || state.currentPlayer === "O";
        });

        if (state.winner === "X") {
            this.status.textContent = "Du vandt!";
        } else if (state.winner === "O") {
            this.status.textContent = "Computeren vandt!";
        } else if (state.isDraw) {
            this.status.textContent = "Uafgjort!";
        } else if (state.currentPlayer === "O") {
            this.status.textContent = "Computeren tænker...";
        } else {
            this.status.textContent = "Din tur (X)";
        }
    }
}
