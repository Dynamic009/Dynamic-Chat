const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(
    path.join(__dirname, "chat.db"),
    (err) => {
        if (err) {
            console.log("Database Error:", err.message);
        } else {
            console.log("✅ SQLite Connected");
        }
    }
);

db.run(`
CREATE TABLE IF NOT EXISTS messages(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    message TEXT,
    time TEXT,
    status TEXT DEFAULT 'Sent'
    
)

`);
db.run(`
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
)
`);
db.run(
    "INSERT OR IGNORE INTO users(username,password) VALUES(?,?)",
    [
        "Sid",
        "$2b$10$W6YXfTexh1IEm9S0qIAlb.m3Ei9Fvxi/fhjHMOODJH.ensNGNQXXe"
    ]
);

db.run(
    "INSERT OR IGNORE INTO users(username,password) VALUES(?,?)",
    [
        "Dynamic",
        "$2b$10$GseSoqRwIplcGDgwgQ2DG.qQjVh1.HNJpGqWQguWQombHtvlBnVnW"
    ]
);

module.exports = db;