const WINNING_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

export class GameModel {
    constructor() {
        this.reset();
    }

    reset() {
        this.board = Array(9).fill(null);
        this.currentPlayer = "X";
        this.winner = null;
        this.isDraw = false;
    }

    getState() {
        return {
            board: [...this.board],
            currentPlayer: this.currentPlayer,
            winner: this.winner,
            isDraw: this.isDraw
        };
    }

    getAvailableMoves() {
        return this.board.reduce((moves, cell, index) => {
            if (cell === null) {
                moves.push(index);
            }
            return moves;
        }, []);
    }

    playMove(index) {
        if (
            !Number.isInteger(index)
            || index < 0
            || index >= this.board.length
            || this.board[index] !== null
            || this.winner !== null
            || this.isDraw
        ) {
            return false;
        }

        this.board[index] = this.currentPlayer;
        this.winner = this.findWinner();
        this.isDraw = this.winner === null && this.board.every((cell) => cell !== null);

        if (this.winner === null && !this.isDraw) {
            this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
        }

        return true;
    }

    findWinner() {
        const winningLine = WINNING_LINES.find(([first, second, third]) => (
            this.board[first] !== null
            && this.board[first] === this.board[second]
            && this.board[first] === this.board[third]
        ));

        return winningLine ? this.board[winningLine[0]] : null;
    }
}
