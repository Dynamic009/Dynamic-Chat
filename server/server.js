const fs = require("fs");
console.log("Database exists:", fs.existsSync("./database/chat.db"));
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
app.use(express.json());

app.use((req, res, next) => {

    res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, private"
    );

    next();

});

app.use(express.static(path.join(__dirname, "../public")));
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

app.post("/change-password", (req, res) => {

    const { owner, targetUser, currentPassword, newPassword } = req.body;

    if (owner !== "Dynamic") {

        return res.json({
            success: false,
            message: "Access Denied"
        });

    }

    db.get(
        "SELECT * FROM users WHERE username = ?",
        [owner],
        (err, ownerUser) => {

            if (err) {

                return res.json({
                    success: false,
                    message: "Server Error"
                });

            }

            if (!ownerUser) {

                return res.json({
                    success: false,
                    message: "Owner Not Found"
                });

            }

            bcrypt.compare(currentPassword, ownerUser.password, (err, result) => {

                if (err) {

                    return res.json({
                        success: false,
                        message: "Server Error"
                    });

                }

                if (!result) {

                    return res.json({
                        success: false,
                        message: "Current Password Incorrect"
                    });

                }

                bcrypt.hash(newPassword, 10, (err, hash) => {

                    if (err) {

                        return res.json({
                            success: false,
                            message: "Server Error"
                        });

                    }

                    db.run(
                        "UPDATE users SET password = ? WHERE username = ?",
                        [hash, targetUser],
                        function(err) {

                            if (err) {

                                return res.json({
                                    success: false,
                                    message: "Database Error"
                                });

                            }

                            return res.json({
                                success: true,
                                message: `${targetUser}'s password updated successfully`
                            });

                        }
                    );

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