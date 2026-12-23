
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");
const welcomeScreen = document.getElementById("welcomeScreen");
const newChat = document.getElementById("newChat");
const mobileMenu = document.getElementById("mobileMenu");
const sidebar = document.querySelector(".sidebar");

let conversation = [];

function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = "message " + sender;

    if (sender === "ai" && typeof marked !== "undefined") {
        div.innerHTML = marked.parse(text);
    } else {
        div.textContent = text;
    }

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendButton.disabled) return;

    welcomeScreen.style.display = "none";
    chatMessages.style.display = "block";

    addMessage(message, "user");

    userInput.value = "";
    userInput.style.height = "auto";

    conversation.push({
        role: "user",
        content: message
    });

    sendButton.disabled = true;

    const typing = document.createElement("div");
    typing.className = "message ai";
    typing.id = "typing";
    typing.textContent = "SAAD AI is thinking... ✨";

    chatMessages.appendChild(typing);

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: conversation
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI connection failed.");
        }

        conversation.push({
            role: "assistant",
            content: data.reply
        });

        document.getElementById("typing")?.remove();

        addMessage(data.reply, "ai");

    } catch (error) {
        document.getElementById("typing")?.remove();
        conversation.pop();

        addMessage(
            "Sorry! AI connection failed. Please try again.",
            "ai"
        );

        console.error(error);

    } finally {
        sendButton.disabled = false;
        userInput.focus();
    }
}

sendButton.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

userInput.addEventListener("input", function() {
    this.style.height = "auto";
    this.style.height = this.scrollHeight + "px";
});

newChat.addEventListener("click", function() {
    chatMessages.innerHTML = "";
    chatMessages.style.display = "none";
    welcomeScreen.style.display = "flex";
    userInput.value = "";
    conversation = [];
    sidebar.classList.remove("open");
});

document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", function() {
        userInput.value = this.dataset.prompt;
        sendMessage();
    });
});

mobileMenu.addEventListener("click", function() {
    sidebar.classList.toggle("open");
});

console.log("SAAD AI Professional Chat Loaded 💜");
