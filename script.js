const input = document.getElementById("messageInput");
const button = document.getElementById("sendBtn");
const chatBox = document.getElementById("chatBox");
const langSelect = document.getElementById("targetLang");

let messages = [];

// Render messages
function renderMessages() {
  chatBox.innerHTML = "";

  messages.forEach(msg => {
    const div = document.createElement("div");
    div.classList.add("message", msg.type);
    div.innerText = msg.text;
    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

// ✅ SIMPLE WORKING TRANSLATION
async function translateText(text) {
  const targetLang = langSelect.value;

  try {
    const res = await fetch(
      "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text) +
      "&langpair=en|" + targetLang
    );

    const data = await res.json();

    return data.responseData?.translatedText || "⚠️ Translation failed";

  } catch (err) {
    console.error(err);
    return "❌ API error";
  }
}

// Send message
async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;

  // show user msg
  messages.push({ text: text, type: "sent" });
  renderMessages();

  input.value = "";

  // translate
  const translated = await translateText(text);

  // show translated msg
  messages.push({ text: translated, type: "received" });
  renderMessages();
}

// ✅ MAKE SURE BUTTON EXISTS
if (button) {
  button.addEventListener("click", sendMessage);
}

// ✅ ENTER KEY FIX (keypress → keydown)
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});