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

if (username === "Dynamic") {

    ownerBtn.style.display = "block";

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