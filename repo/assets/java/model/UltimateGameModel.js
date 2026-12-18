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

export class UltimateGameModel {
    constructor() {
        this.reset();
    }

    reset() {
        this.boards = Array.from({ length: 9 }, () => Array(9).fill(null));
        this.boardResults = Array(9).fill(null);
        this.activeBoardIndex = null;
        this.currentPlayer = "X";
        this.winner = null;
        this.isDraw = false;
    }

    getState() {
        return {
            boards: this.boards.map((board) => [...board]),
            boardResults: [...this.boardResults],
            activeBoardIndex: this.activeBoardIndex,
            currentPlayer: this.currentPlayer,
            winner: this.winner,
            isDraw: this.isDraw
        };
    }

    playMove(boardIndex, cellIndex) {
        if (this.winner !== null || this.isDraw) {
            return false;
        }

        if (
            !Number.isInteger(boardIndex)
            || boardIndex < 0
            || boardIndex >= 9
            || !Number.isInteger(cellIndex)
            || cellIndex < 0
            || cellIndex >= 9
        ) {
            return false;
        }

        if (
            this.activeBoardIndex !== null
            && this.activeBoardIndex !== boardIndex
        ) {
            return false;
        }

        if (
            this.boardResults[boardIndex] !== null
            || this.boards[boardIndex][cellIndex] !== null
        ) {
            return false;
        }

        const board = this.boards[boardIndex];
        board[cellIndex] = this.currentPlayer;

        const miniBoardWinner = this.findWinner(board);
        if (miniBoardWinner !== null) {
            this.boardResults[boardIndex] = miniBoardWinner;
        } else if (board.every((cell) => cell !== null)) {
            this.boardResults[boardIndex] = "draw";
        }

        this.winner = this.findWinner(this.boardResults);
        this.isDraw = this.winner === null
            && this.boardResults.every((result) => result !== null);

        if (this.winner !== null || this.isDraw) {
            this.activeBoardIndex = null;
            return true;
        }

        this.activeBoardIndex = this.boardResults[cellIndex] === null
            ? cellIndex
            : null;
        this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";

        return true;
    }

    findWinner(cells) {
        const winningLine = WINNING_LINES.find(([first, second, third]) => (
            (cells[first] === "X" || cells[first] === "O")
            && cells[first] === cells[second]
            && cells[first] === cells[third]
        ));

        return winningLine ? cells[winningLine[0]] : null;
    }
}