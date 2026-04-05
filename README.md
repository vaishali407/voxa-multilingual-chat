# 🌍 Voxa – Real-Time Multilingual Chat App

Voxa is a real-time multilingual chat application that allows users to communicate seamlessly in different languages. Each user selects their preferred language, and messages are automatically translated in real-time.

---

## 🚀 Features

* 🌐 Real-time messaging using WebSockets (Socket.io)
* 🔄 Automatic message translation
* 🗣️ Multi-language support (Hindi, English, Japanese, Spanish, etc.)
* ⚡ Instant message delivery
* 🎨 Clean and responsive UI

---

## 🛠️ Tech Stack

**Frontend**

* HTML
* CSS
* JavaScript

**Backend**

* Node.js
* Express.js

**Real-Time Communication**

* Socket.io

**Translation**

* LibreTranslate API

---

## 📂 Project Structure

```
VOXA-multilingual-chat-app/
│
├── index.html        # Frontend UI
├── script.js         # Frontend logic
├── style.css         # Styling
│
└── voxa-server/
    ├── server.js     # Backend server
    ├── package.json  # Dependencies
```

---

## ⚙️ How to Run the Project

### 1️⃣ Start Backend Server

```bash
cd voxa-server
node server.js
```

You should see:

```
Server running on port 3000
```

---

### 2️⃣ Run Frontend

* Open `index.html` in your browser
* Open it in **two tabs** to simulate two users

---

### 3️⃣ Test the App

* Select different languages in both tabs
* Send messages
* Messages will be automatically translated 🎉

---

## 💡 Key Concepts Used

* Asynchronous programming (async/await)
* API integration (translation service)
* WebSockets for real-time communication
* Client-server architecture

---

## 🚧 Future Improvements

* 👤 User authentication (login/signup)
* 🎙️ Voice-to-text translation
* 👥 Group chat support
* 🌍 Deploy on cloud (Render / Vercel)

---

## 💼 Interview Talking Points

* Implemented real-time communication using Socket.io
* Integrated translation API for dynamic language conversion
* Managed per-user language preferences
* Handled asynchronous API calls efficiently

---

## 👩‍💻 Author

**Vaishali Negi**
