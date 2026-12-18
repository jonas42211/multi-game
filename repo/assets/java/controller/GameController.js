import { GameView } from "../view/GameView.js";

const socket = window.io();
const view = new GameView();

let roomCode = null;
let playerSymbol = null;
let gameStarted = false;

socket.on("connect", () => {
    console.log("Forbundet til serveren:", socket.id);
});

view.onCreateRoom(() => {
    socket.emit("createRoom");
});

view.onJoinRoom((code) => {
    socket.emit("joinRoom", code);
});

socket.on("roomCreated", (room) => {
    roomCode = room.roomCode;
    playerSymbol = room.player;
    view.showRoomMessage(`Rumkode: ${roomCode}. Du spiller ${playerSymbol}. Send koden til din ven.`);
});

socket.on("roomJoined", (room) => {
    roomCode = room.roomCode;
    playerSymbol = room.player;
    view.showRoomMessage(`Du er tilsluttet rum ${roomCode} som ${playerSymbol}.`);
});

socket.on("roomError", (message) => {
    view.showRoomMessage(message);
});

socket.on("moveRejected", (message) => {
    view.showRoomMessage(message);
});

socket.on("gameStarted", ({ state }) => {
    if (!playerSymbol) {
        view.showRoomMessage("Kunne ikke starte spillet. Prøv at oprette eller tilslutte et rum igen.");
        return;
    }

    gameStarted = true;
    view.showRoomMessage("Spillet er startet!");
    view.render(state, playerSymbol);
});

socket.on("gameState", (state) => {
    if (gameStarted && playerSymbol) {
        view.render(state, playerSymbol);
    }
});

socket.on("opponentDisconnected", () => {
    roomCode = null;
    playerSymbol = null;
    gameStarted = false;
    view.showWaiting("Din modstander har forladt spillet.");
    view.showRoomMessage("Rummet er lukket. Opret eller tilslut dig et nyt rum.");
});

socket.on("disconnect", () => {
    roomCode = null;
    playerSymbol = null;
    gameStarted = false;
    view.showWaiting("Forbindelsen til serveren blev afbrudt.");
    view.showRoomMessage("Forbindelsen til serveren blev afbrudt.");
});

view.onCellSelected((boardIndex, cellIndex) => {
    if (!roomCode || !gameStarted) {
        return;
    }

    socket.emit("makeMove", { roomCode, boardIndex, cellIndex });
});

view.onRestart(() => {
    if (!roomCode || !gameStarted) {
        view.showRoomMessage("Opret eller tilslut dig et spil først.");
        return;
    }

    socket.emit("restartGame", roomCode);
});
