import { GameModel } from "../model/GameModel.js";
import { GameView } from "../view/GameView.js";

const HUMAN_PLAYER = "X";
const COMPUTER_PLAYER = "O";
const COMPUTER_THINKING_TIME = 350;

const model = new GameModel();
const view = new GameView();
let computerMoveTimeout = null;

view.onCellSelected((index) => {
    const state = model.getState();
    if (state.currentPlayer !== HUMAN_PLAYER || !model.playMove(index)) {
        return;
    }

    view.render(model.getState());
    scheduleComputerMove();
});

view.onRestart(() => {
    if (computerMoveTimeout !== null) {
        window.clearTimeout(computerMoveTimeout);
        computerMoveTimeout = null;
    }

    model.reset();
    view.render(model.getState());
});

function scheduleComputerMove() {
    if (model.getState().currentPlayer !== COMPUTER_PLAYER) {
        return;
    }

    computerMoveTimeout = window.setTimeout(() => {
        computerMoveTimeout = null;
        const state = model.getState();
        if (state.currentPlayer !== COMPUTER_PLAYER || state.winner !== null || state.isDraw) {
            return;
        }

        const availableMoves = model.getAvailableMoves();
        const move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        model.playMove(move);
        view.render(model.getState());
    }, COMPUTER_THINKING_TIME);
}

view.render(model.getState());
