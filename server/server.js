const bcrypt = require("bcrypt");
const db = require("../database/database");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
let onlineUsers = 0;

// Serve Public Folder
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});
app.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.get(
        "SELECT * FROM users WHERE username = ?",
        [username],
        (err, user) => {

            if (err) {

                return res.json({
                    success: false,
                    message: "Server Error"
                });

            }

            if (!user) {

                return res.json({
                    success: false,
                    message: "Invalid Username or Password"
                });

            }

           bcrypt.compare(password, user.password, (err, result) => {

    if (err) {

        return res.json({
            success: false,
            message: "Server Error"
        });

    }

    if (result) {

        return res.json({
            success: true
        });

    }

    return res.json({
        success: false,
        message: "Invalid Username or Password"
    });

});

        }

    );

});


// Socket Connection
io.on("connection", (socket) => {

    console.log("✅ User Connected");

    // Online Users
    onlineUsers++;

    io.emit("status", {
        online: onlineUsers
    });

    // Send Chat History
    db.all(
        "SELECT * FROM messages ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {

                console.log(err.message);

            } else {

                socket.emit("chat history", rows);

            }

        }
    );

    // New Message
    socket.on("chat message", (data) => {

        db.run(
            "INSERT INTO messages(username, message, time, status) VALUES(?, ?, ?, ?)",
            [
                data.username,
                data.message,
                data.time,
                "Sent"
            ],

            function (err) {

                if (err) {

                    console.log(err.message);
                    return;

                }

               data.id = this.lastID;
                data.status = "Delivered";

                io.emit("chat message", data);

            }

        );

    });

    // Delete Message
    socket.on("message seen", (id) => {

    db.run(
        "UPDATE messages SET status = ? WHERE id = ?",
        ["Seen", id],
        (err) => {

            if (err) {

                console.log(err.message);

            } else {

                io.emit("message seen", id);

            }

        }
    );

});
    socket.on("delete message", (id) => {

        db.run(

            "DELETE FROM messages WHERE id = ?",

            [id],

            (err) => {

                if (err) {

                    console.log(err.message);

                } else {

                    io.emit("message deleted", id);

                }

            }

        );

    });

    // Typing
    socket.on("typing", (username) => {

        socket.broadcast.emit("typing", username);

    });

    socket.on("stop typing", () => {

        socket.broadcast.emit("stop typing");

    });

    // Disconnect
    socket.on("disconnect", () => {

        console.log("❌ User Disconnected");

        onlineUsers--;

        if (onlineUsers < 0) {
            onlineUsers = 0;
        }

        io.emit("status", {
            online: onlineUsers
        });

    });

});

// Start Server
server.listen(PORT, () => {

    console.log(`🚀 Server Running : http://localhost:${PORT}`);

});