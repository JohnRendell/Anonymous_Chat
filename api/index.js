const express = require("express");
const http = require("http");
const path = require("path");
const bodyParser = require("body-parser");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

require("dotenv").config({ path: path.resolve(__dirname, "../keys.env") });

app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, "../Public")));
app.use(express.static(path.join(__dirname, "../View")));
app.use(express.static(path.join(__dirname, "../SocketConnectionClient")));
app.use(express.static(path.join(__dirname, "../Style")));
app.use(express.static(path.join(__dirname, "../Script")));

app.use("/Welcome", require("../Server/routePage"));
app.use("/cookieStatus", require("../Server/cookieStatus"));

app.get("/", (req, res) => {
    res.status(200).sendFile(path.join(__dirname, "../Public/index.html"));
});

app.get("*", (req, res) => {
    res.status(404).sendFile(path.join(__dirname, "../Public/404page.html"));
});

if(!global.__anonymousChatSocketServer){
    global.__anonymousChatSocketServer = new Server(server, {
        path: "/socket.io",
        transports: ["polling", "websocket"],
        cors: { origin: true, credentials: true }
    });
    require("../Server/socketServer")(global.__anonymousChatSocketServer);
}

module.exports = (req, res) => app(req, res);
