# Ollama Chatbot + News Mailer — One Project

One n8n workflow handles everything: the chatbot AND 3 news emails.

## Project Structure
```
project/
├── backend/                         ← Spring Boot (Java 17)
│   ├── pom.xml
│   └── src/main/java/com/chatbot/
│       ├── ChatbotApplication.java
│       └── controller/AskController.java
│   └── src/main/resources/
│       └── application.properties
├── frontend/                        ← React + Vite
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.module.css
│       ├── index.css
│       ├── main.jsx
│       └── components/
│           ├── ChatInput.jsx
│           ├── ChatInput.module.css
│           ├── ChatMessage.jsx
│           └── ChatMessage.module.css
└── n8n/
    └── workflow.json                ← ONE workflow for chatbot + 3 emails
```

## What the One n8n Workflow Does

| Part | Trigger | What happens |
|---|---|---|
| **Chatbot** | POST to webhook `/ollama-ask` | Sends question to Ollama, returns answer to React UI |
| **News Mailer** | Every 30 minutes (schedule) | Fetches 16 RSS feeds → scores urgency → sends 3 emails |

### 3 Emails Sent Automatically
- 🔴 **Breaking News** — urgent stories (urgency ≥ 6/10)
- 💼 **Business News** — Bloomberg, FT, CNBC, Economic Times, Moneycontrol
- 🏆 **Sports News** — ESPN, BBC Sport, Cricbuzz, Sky Sports, Sports Illustrated

### News Channels (16 total, English only — no Telugu)
Breaking: BBC, CNN, Reuters, Al Jazeera, NPR, The Guardian  
Business: Bloomberg, Financial Times, CNBC, Economic Times, Moneycontrol  
Sports: ESPN, BBC Sport, Cricbuzz, Sky Sports, Sports Illustrated

---

## How to Run

### Step 1 — Start Ollama
```bash
ollama pull llama3
ollama serve
```

### Step 2 — Import the n8n Workflow
```bash
npx n8n start
# Open http://localhost:5678
# Go to Workflows → Import from File → select n8n/workflow.json
# Add your Gmail credentials to the 3 Gmail nodes
# Change sendTo email address in all 3 Gmail nodes
# Click ACTIVATE
```

### Step 3 — Start Spring Boot
```bash
cd backend
./mvnw spring-boot:run
# Runs on port 9090
```

### Step 4 — Start React Frontend
```bash
cd frontend
npm install
npm run dev
# Opens on http://localhost:3000
```

---

## Ports
| Service | Port |
|---|---|
| React UI | 3000 |
| Spring Boot | 9090 |
| n8n | 5678 |
| Ollama | 11434 |
