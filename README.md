# 🤖 JARVIS AI Voice Assistant

A premium, fully responsive AI voice assistant built with React and Node.js. Features real-time speech recognition, natural language processing via Groq LLM, and lifelike text-to-speech powered by ElevenLabs.

---

## ✨ Features

- **🎤 Voice-First Interface** — Tap the robot to start speaking; JARVIS listens, thinks, and responds naturally.
- **🧠 AI-Powered Conversations** — Powered by Llama 3.1 8B via Groq API for intelligent, context-aware responses.
- **🔊 Lifelike Speech** — ElevenLabs text-to-speech with adjustable speed, stability, similarity, and style.
- **🌙 Dark & Light Mode** — Dark mode by default with instant switching; preference saved to localStorage.
- **📱 Fully Responsive** — Optimized for every screen: phones (320px+), tablets, desktops, and ultrawide monitors.
- **🎨 Premium UI** — Glassmorphism, animated gradients, glow effects, smooth transitions via Framer Motion.
- **⚡ Real-Time Waveform** — Live audio visualization during listening and speaking.
- **🛡️ Voice Interruption** — Speak while JARVIS is talking to interject naturally.
- **💬 Conversation History** — Scrollable chat panel with Markdown rendering and code syntax highlighting.
- **🌐 Multilingual Support** — English, Urdu, and Hindi language detection.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Framer Motion |
| **Backend** | Node.js, Express.js |
| **LLM** | Groq API (Llama 3.1 8B) |
| **TTS** | ElevenLabs API |
| **Icons** | Lucide React |
| **Markdown** | react-markdown, react-syntax-highlighter |
| **Audio** | Web Audio API |

---

## 📦 Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Clone the repository
git clone https://github.com/ahmii19/Jarvis_Assistant.git
cd Jarvis_Assistant

# Install dependencies (client + server)
npm install
cd client && npm install
cd ../server && npm install
cd ..

# Start development
npm run dev
```

The client runs on `http://localhost:3000` and the server on `http://localhost:5000`.

---

## 🔐 Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | API key for Groq cloud (Llama 3.1 8B) |
| `ELEVENLABS_API_KEY` | API key for ElevenLabs text-to-speech |

---

## 📸 Screenshots

> Screenshots coming soon.

| Desktop | Tablet | Mobile |
|---------|--------|--------|
| Three-column layout with sidebar, voice panel, and conversation | Collapsible sidebar with centered voice panel | Full-screen drawer navigation with bottom action bar |

---

## 🚀 Usage

1. **Start the app** — `npm run dev` launches both client and server.
2. **Tap the robot** — Begin a voice conversation. Speak naturally.
3. **Wait for response** — JARVIS processes your speech and responds with voice.
4. **Interrupt** — Speak while JARVIS is talking to interject.
5. **Toggle theme** — Use the sidebar or mobile menu to switch between dark and light mode.
6. **Adjust voice** — Open Voice Settings to change AI voice, speed, stability, and more.

---

## 🔮 Future Improvements

- [ ] Chat history sidebar with saved conversations
- [ ] User authentication and cloud sync
- [ ] Custom wake word detection
- [ ] Multi-language voice support
- [ ] Voice command shortcuts
- [ ] Export conversation transcripts
- [ ] Docker containerization

---

## 📄 License

This project is licensed under the MIT License.
