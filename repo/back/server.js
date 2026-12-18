import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { UltimateGameModel } from "../assets/java/model/UltimateGameModel.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDirectory, "..");

const app = express();
const server = createServer(app);



const io = new Server(server);
const rooms = new Map();

io.on("connection", (socket) => {
    console.log("En spiller er forbundet:", socket.id);

        socket.on("disconnect", () => {
        console.log("En spiller er afbrudt:", socket.id);

        for (const [roomCode, room] of rooms) {
            if (Object.values(room.players).includes(socket.id)) {
                rooms.delete(roomCode);
                socket.to(roomCode).emit("opponentDisconnected");
            }
        }
    });

    socket.on("createRoom", () => {
    let roomCode;

    do {
        roomCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    } while (rooms.has(roomCode));

    const room = {
        players: { X: socket.id, O: null },
        game: new UltimateGameModel()
    };

    rooms.set(roomCode, room);
    socket.join(roomCode);
    socket.emit("roomCreated", { roomCode, player: "X" });
});

    socket.on("joinRoom", (roomCode) => {
        if (typeof roomCode !== "string") {
            socket.emit("roomError", "Rumkoden er ugyldig.");
            return;
        }

        const code = roomCode.trim().toUpperCase();
        const room = rooms.get(code);

        if (!room) {
            socket.emit("roomError", "Rummet findes ikke.");
            return;
        }

        if (room.players.O !== null) {
            socket.emit("roomError", "Rummet er allerede fuldt.");
            return;
        }

        room.players.O = socket.id;
        socket.join(code);

        socket.emit("roomJoined", { roomCode: code, player: "O" });
        io.to(code).emit("gameStarted", {
            state: room.game.getState()
        });
    });

        socket.on("makeMove", (move) => {
        if (
            !move
            || typeof move.roomCode !== "string"
            || !Number.isInteger(move.boardIndex)
            || !Number.isInteger(move.cellIndex)
        ) {
            socket.emit("moveRejected", "Trækket er ugyldigt.");
            return;
        }

        const code = move.roomCode.trim().toUpperCase();
        const room = rooms.get(code);

        if (
            !room
            || room.players.O === null
            || !Object.values(room.players).includes(socket.id)
        ) {
            socket.emit("moveRejected", "Du er ikke med i dette spil.");
            return;
        }

        const currentPlayer = room.game.getState().currentPlayer;
        if (room.players[currentPlayer] !== socket.id) {
            socket.emit("moveRejected", "Det er ikke din tur.");
            return;
        }

        if (!room.game.playMove(move.boardIndex, move.cellIndex)) {
            socket.emit("moveRejected", "Ugyldigt træk, optaget felt eller forkert plade.");
            return;
        }

        io.to(code).emit("gameState", room.game.getState());
    });

        socket.on("restartGame", (roomCode) => {
        if (typeof roomCode !== "string") {
            socket.emit("roomError", "Rumkoden er ugyldig.");
            return;
        }

        const code = roomCode.trim().toUpperCase();
        const room = rooms.get(code);

        if (
            !room
            || room.players.O === null
            || !Object.values(room.players).includes(socket.id)
        ) {
            socket.emit("roomError", "Du er ikke med i dette spil.");
            return;
        }

        room.game.reset();
        io.to(code).emit("gameState", room.game.getState());
    });
});







app.use("/assets", express.static(path.join(projectRoot, "assets")));

app.get("/", (request, response) => {
    response.sendFile(path.join(projectRoot, "index.html"));
});




const port = 3000;

server.listen(port, () => {
    console.log(`Serveren kører på http://localhost:${port}`);
});