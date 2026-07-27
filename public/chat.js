if (!localStorage.getItem("username")) {
   window.location.replace("index.html");
}
window.addEventListener("pageshow", function () {

    if (!localStorage.getItem("username")) {

        window.location.replace("index.html");

    }

});

const socket = io();

const sendBtn = document.getElementById("sendBtn");
const emojiBtn = document.getElementById("emojiBtn");
const logoutBtn = document.getElementById("logoutBtn");
const messageInput = document.getElementById("message");
const chatMessages = document.querySelector(".chat-messages");
const username = localStorage.getItem("username");
const typingStatus = document.getElementById("typingStatus");
const ownerBtn = document.getElementById("ownerBtn");
const passwordSection = document.getElementById("passwordSection");
const ownerPopup = document.getElementById("ownerPopup");
const closePopupBtn = document.getElementById("closePopupBtn");
const changePasswordBtn = document.getElementById("changePasswordBtn");
const userSelect = document.getElementById("userSelect");
const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");

// ----------------------
// Owner Panel
// ----------------------
ownerBtn.style.display = "block";

if(username === "Dynamic"){

    passwordSection.style.display = "block";

}else{

    passwordSection.style.display = "none";

}

ownerBtn.addEventListener("click", () => {

    ownerPopup.style.display = "flex";

});

closePopupBtn.addEventListener("click", () => {

    ownerPopup.style.display = "none";

});
// ----------------------
// Auto Scroll
// ----------------------

function isAtBottom() {
    return (
        chatMessages.scrollHeight - chatMessages.scrollTop <=
        chatMessages.clientHeight + 20
    );
}

// ----------------------
// Create Message Box
// ----------------------

function createMessage(data, isMine) {

    // Check BEFORE adding message
    const shouldScroll = isAtBottom();

    const box = document.createElement("div");

    box.dataset.id = data.id;

    box.className = isMine ? "my-message" : "other-message";

    box.innerHTML = `
        <div class="message-top">

            <strong>${isMine ? "You" : data.username}</strong>

            ${
                isMine
                ? `<button class="delete-btn" data-id="${data.id}">🗑️</button>`
                : ""
            }

        </div>

        <p>${data.message}</p>

        <small>
            ${data.time}
            ${
                isMine
                ? ` • <span class="status">${data.status || "Delivered"}</span>`
                : ""
            }
        </small>
    `;

    chatMessages.appendChild(box);

    if (shouldScroll) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// ----------------------
// Send Message
// ----------------------

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keypress", function(e){

    if(e.key==="Enter"){

        sendMessage();

    }

});

function sendMessage(){

    const message = messageInput.value.trim();

    if(message==="") return;

    const time = new Date().toLocaleTimeString([],{

        hour:"2-digit",
        minute:"2-digit"

    });

    socket.emit("chat message",{

        username:username,
        message:message,
        time:time

    });

    messageInput.value="";

}

// ----------------------
// Receive New Message
// ----------------------

socket.on("chat message", (data) => {

    createMessage(
        data,
        data.username === username
    );

    // Agar message mera nahi hai,
    // to main server ko bataunga ki maine dekh liya.

    if (data.username !== username) {

        socket.emit("message seen", data.id);

    }

});

// ----------------------
// Load Chat History
// ----------------------

socket.on("chat history",(messages)=>{

    chatMessages.innerHTML="";

    messages.forEach((msg)=>{

        createMessage(
            msg,
            msg.username===username
        );
        if (msg.username !== username) {

    socket.emit("message seen", msg.id);

}

    });

    chatMessages.scrollTop=chatMessages.scrollHeight;

});

// ----------------------
// Delete Message
// ----------------------

chatMessages.addEventListener("click",function(e){

    if(e.target.classList.contains("delete-btn")){

        const id=e.target.dataset.id;

        if(confirm("Delete this message?")){

            socket.emit("delete message",id);

        }

    }

});

socket.on("message deleted",(id)=>{

    const msg=document.querySelector(`[data-id="${id}"]`);

    if(msg){

        msg.remove();

    }

});

// ----------------------
// Emoji
// ----------------------

emojiBtn.addEventListener("click",function(){

    messageInput.value+="😀";

    messageInput.focus();

});

// ----------------------
// Logout
// ----------------------

logoutBtn.addEventListener("click",function(){

    if(confirm("Are you sure you want to logout?")){

        localStorage.removeItem("username");

        window.location.href="index.html";

    }

});

// ----------------------
// Online Status
// ----------------------

const status=document.getElementById("status");

socket.on("status",(data)=>{

    if(data.online>=2){

        status.innerHTML="🟢 Friend Online";

    }else{

        status.innerHTML="⚫ Friend Offline";

    }

});
let typingTimeout;

messageInput.addEventListener("input", () => {

    socket.emit("typing", username);

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {

        socket.emit("stop typing");

    }, 1000);

});

socket.on("typing", (name) => {

    typingStatus.innerHTML = `✍️ ${name} is typing...`;

});

socket.on("stop typing", () => {

    typingStatus.innerHTML = "";

});
socket.on("message seen", (id) => {

    const messageBox = document.querySelector(`[data-id="${id}"]`);

    if (!messageBox) return;

    const status = messageBox.querySelector(".status");

    if (status) {

        status.textContent = "Seen";

    }

});
// ----------------------
// Change Password
// ----------------------

changePasswordBtn.addEventListener("click", async () => {

    if (newPassword.value !== confirmPassword.value) {

        alert("New passwords do not match.");
        return;

    }

    const response = await fetch("/change-password", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            owner: username,
            targetUser: userSelect.value,
            currentPassword: currentPassword.value,
            newPassword: newPassword.value

        })

    });

    const data = await response.json();

    alert(data.message);

    if (data.success) {

        ownerPopup.style.display = "none";

        currentPassword.value = "";
        newPassword.value = "";
        confirmPassword.value = "";

    }

});
function applyTheme(theme){

    const root = document.documentElement;

    const themes = {

        emerald:{
            bg:"#111317",
            chat:"#1a1d24",
            msg:"#252932",
            primary:"#22c55e",
            primaryDark:"#16a34a",
            header:"#075E54",
            header2:"#0b7a65",
            input:"#2b313d",
            text:"#ffffff",
            secondary:"#a1a1aa",
            border:"rgba(255,255,255,.08)"
        },

        ocean:{
            bg:"#0b1726",
            chat:"#132235",
            msg:"#1b2d45",
            primary:"#38bdf8",
            primaryDark:"#0284c7",
            header:"#0369a1",
            header2:"#0ea5e9",
            input:"#22354d",
            text:"#ffffff",
            secondary:"#9ca3af",
            border:"rgba(56,189,248,.20)"
        },

        purple:{
            bg:"#1b1329",
            chat:"#26183b",
            msg:"#32214d",
            primary:"#a855f7",
            primaryDark:"#7e22ce",
            header:"#6b21a8",
            header2:"#9333ea",
            input:"#3a2956",
            text:"#ffffff",
            secondary:"#c4b5fd",
            border:"rgba(168,85,247,.20)"
        },

        crimson:{
            bg:"#1b1113",
            chat:"#26171a",
            msg:"#3b2026",
            primary:"#ef4444",
            primaryDark:"#b91c1c",
            header:"#991b1b",
            header2:"#dc2626",
            input:"#402126",
            text:"#ffffff",
            secondary:"#fecaca",
            border:"rgba(239,68,68,.20)"
        },

        midnight:{
            bg:"#09090b",
            chat:"#111827",
            msg:"#1f2937",
            primary:"#6b7280",
            primaryDark:"#374151",
            header:"#020617",
            header2:"#111827",
            input:"#1f2937",
            text:"#ffffff",
            secondary:"#9ca3af",
            border:"rgba(255,255,255,.08)"
        },

        light:{
            bg:"#eef2f7",
            chat:"#ffffff",
            msg:"#f3f4f6",
            primary:"#2563eb",
            primaryDark:"#1d4ed8",
            header:"#2563eb",
            header2:"#1e40af",
            input:"#e5e7eb",
            text:"#111827",
            secondary:"#4b5563",
            border:"rgba(0,0,0,.08)"
        }

    };

    const t = themes[theme] || themes.emerald;

    root.style.setProperty("--bg", t.bg);
    root.style.setProperty("--chat-bg", t.chat);
    root.style.setProperty("--message-bg", t.msg);
    root.style.setProperty("--primary", t.primary);
    root.style.setProperty("--primary-dark", t.primaryDark);
    root.style.setProperty("--header", t.header);
    root.style.setProperty("--header2", t.header2);
    root.style.setProperty("--input", t.input);
    root.style.setProperty("--text", t.text);
    root.style.setProperty("--secondary", t.secondary);
    root.style.setProperty("--border", t.border);

    root.style.setProperty("--header-text", t.text);
    root.style.setProperty("--input-text", t.text);
    root.style.setProperty("--message-text", t.text);

}
const themeButtons = document.querySelectorAll(".theme-btn");

const savedTheme = localStorage.getItem("theme") || "emerald";

applyTheme(savedTheme);

themeButtons.forEach(btn => {

    if(btn.dataset.theme === savedTheme){

        btn.classList.add("active");

    }

});

themeButtons.forEach(btn => {

    btn.addEventListener("click", () => {

        const theme = btn.dataset.theme;

        applyTheme(theme);

        localStorage.setItem("theme", theme);

        themeButtons.forEach(b => b.classList.remove("active"));

        btn.classList.add("active");

    });

});