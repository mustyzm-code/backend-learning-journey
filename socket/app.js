import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*"
    }
});

// Kullanıcı bağlandığında
io.on("connection", (socket) => {

    console.log("Kullanıcı bağlandı:", socket.id);

    // İstemciden mesaj gelirse
    socket.on("message", (data) => {

        console.log("Gelen mesaj:", data);

        // Mesajı bütün kullanıcılara gönder
        io.emit("message", data);
        
    });

    // Kullanıcı bağlantıyı keserse
    socket.on("disconnect", () => {

        console.log("Kullanıcı ayrıldı:", socket.id);

    });

});

httpServer.listen(3000, () => {
    console.log("Server çalışıyor: 3000");
});