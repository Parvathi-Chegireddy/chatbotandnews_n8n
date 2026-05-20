import { useState, useRef, useEffect } from 'react'
import ChatMessage from './components/ChatMessage'
import ChatInput   from './components/ChatInput'
import styles      from './App.module.css'

const API_URL = '/api/ask'

const WELCOME = {
  role: 'assistant',
  content:
    "Hello! I'm running on Ollama (llama3) locally on your machine.\n\n" +
    "Ask me anything — no internet needed, no API keys, 100% private.\n\n" +
    "📰 The News Mailer is also running in the background — it sends 3 emails every 30 minutes:\n" +
    "  🔴 Breaking News\n  💼 Business News\n  🏆 Sports News"
}

export default function App() {
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const question = input.trim()
    if (!question || loading) return

    setMessages(prev => [...prev, { role: 'user', content: question }])
    setInput('')
    setLoading(true)

    const typingId = Date.now()
    setMessages(prev => [...prev, { role: 'assistant', content: '', isTyping: true, id: typingId }])

    try {
      const res = await fetch(API_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ question })
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || `HTTP ${res.status}`)
      }

      const data   = await res.json()
      const answer = data.answer || 'No response received.'

      setMessages(prev =>
        prev.map(m => m.id === typingId ? { role: 'assistant', content: answer } : m)
      )
    } catch (err) {
      setMessages(prev =>
        prev.map(m =>
          m.id === typingId
            ? {
                role: 'assistant',
                content:
                  `⚠️ ${err.message}\n\nMake sure:\n` +
                  `• Ollama is running  →  ollama serve\n` +
                  `• n8n workflow is active  →  http://localhost:5678\n` +
                  `• Spring Boot is running  →  port 9090`
              }
            : m
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => setMessages([WELCOME])

  return (
    <div className={styles.layout}>

      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⬡</span>
          <span className={styles.logoText}>Ollama<br/>Chat</span>
        </div>

        <div className={styles.modelCard}>
          <div className={styles.modelLabel}>MODEL</div>
          <div className={styles.modelName}>llama3</div>
          <div className={styles.modelMeta}>Running locally</div>
          <div className={styles.statusRow}>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>Ollama :11434</span>
          </div>
        </div>

        {/* News Mailer Status */}
        <div className={styles.newsCard}>
          <div className={styles.newsTitle}>📰 NEWS MAILER</div>
          <div className={styles.newsItem}>🔴 Breaking News</div>
          <div className={styles.newsItem}>💼 Business News</div>
          <div className={styles.newsItem}>🏆 Sports News</div>
          <div className={styles.newsFooter}>Sends every 30 min</div>
          <div className={styles.statusRow}>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>n8n :5678</span>
          </div>
        </div>

        <div className={styles.stack}>
          <div className={styles.stackLabel}>STACK</div>
          {[
            { label: 'Frontend',  value: 'React + Vite', port: ':3000'  },
            { label: 'Backend',   value: 'Spring Boot',  port: ':9090'  },
            { label: 'Workflow',  value: 'n8n',          port: ':5678'  },
            { label: 'AI',        value: 'Ollama',       port: ':11434' },
          ].map(s => (
            <div key={s.label} className={styles.stackRow}>
              <span className={styles.stackLabel2}>{s.label}</span>
              <span className={styles.stackVal}>{s.value} <em>{s.port}</em></span>
            </div>
          ))}
        </div>

        <button className={styles.clearBtn} onClick={clearChat}>
          + New Chat
        </button>
      </aside>

      {/* ── Main chat area ── */}
      <main className={styles.main}>

        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>AI Assistant</h1>
            <p className={styles.subtitle}>
              Powered by Ollama · 100% local · News Mailer active
            </p>
          </div>
          <div className={styles.headerStatus}>
            <span className={styles.statusDot} />
            <span>Live</span>
          </div>
        </header>

        <div className={styles.messages}>
          {messages.map((msg, i) => (
            <ChatMessage
              key={msg.id ?? i}
              role={msg.role}
              content={msg.content}
              isTyping={msg.isTyping}
            />
          ))}
          <div ref={bottomRef} />
        </div>

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={sendMessage}
          loading={loading}
        />
      </main>
    </div>
  )
}
