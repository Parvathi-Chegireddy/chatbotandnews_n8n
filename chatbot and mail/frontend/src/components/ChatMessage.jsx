import styles from './ChatMessage.module.css'

function TypingIndicator() {
  return (
    <div className={styles.typingWrap}>
      {[0, 1, 2].map(i => (
        <span key={i} className={styles.dot} style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </div>
  )
}

export default function ChatMessage({ role, content, isTyping }) {
  const isUser = role === 'user'
  return (
    <div className={`${styles.row} ${isUser ? styles.rowUser : styles.rowAI}`}>
      <div className={`${styles.avatar} ${isUser ? styles.avatarUser : styles.avatarAI}`}>
        {isUser ? 'U' : 'AI'}
      </div>
      <div className={`${styles.bubble} ${isUser ? styles.bubbleUser : styles.bubbleAI}`}>
        {isTyping ? <TypingIndicator /> : content}
      </div>
    </div>
  )
}
