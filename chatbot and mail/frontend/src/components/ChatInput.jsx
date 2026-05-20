import { useRef, useEffect } from 'react'
import styles from './ChatInput.module.css'

export default function ChatInput({ value, onChange, onSend, loading }) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto'
      ref.current.style.height = Math.min(ref.current.scrollHeight, 140) + 'px'
    }
  }, [value])

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend() }
  }

  const canSend = value.trim().length > 0 && !loading

  return (
    <div className={styles.wrap}>
      <textarea
        ref={ref}
        className={styles.textarea}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Ask anything… (Enter to send · Shift+Enter for new line)"
        rows={1}
        disabled={loading}
      />
      <button
        className={`${styles.btn} ${canSend ? styles.btnActive : ''}`}
        onClick={onSend}
        disabled={!canSend}
        aria-label="Send message"
      >
        {loading
          ? <span className={styles.spinner} />
          : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )
        }
      </button>
    </div>
  )
}
