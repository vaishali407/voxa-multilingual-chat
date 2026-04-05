const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// translation function
async function translateText(text, targetLang) {
  const res = await fetch("https://libretranslate.de/translate", {
    method: "POST",
    body: JSON.stringify({
      q: text,
      source: "auto",
      target: targetLang,
      format: "text"
    }),
    headers: { "Content-Type": "application/json" }
  });

  const data = await res.json();
  return data.translatedText;
}

let users = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("setLanguage", (lang) => {
    users[socket.id] = { lang };
  });

  socket.on("sendMessage", async ({ text }) => {
    for (let id in users) {
      if (id !== socket.id) {
        const translated = await translateText(text, users[id].lang);
        io.to(id).emit("receiveMessage", {
          original: text,
          translated
        });
      }
    }
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});