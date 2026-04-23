import { useState, useRef, useEffect } from 'react'
import './App.css'

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const [bootText, setBootText] = useState('')
  const [booted, setBooted] = useState(false)
  const bottomRef = useRef(null)

  const bootSequence = [
    '> INITIALIZING CIPHER v2.077...',
    '> CONNECTING TO THE NET...',
    '> BYPASSING ICE PROTOCOLS...',
    '> NEURAL LINK ESTABLISHED...',
    '> WELCOME TO THE GRID.',
  ]

  // Boot animation on load
  useEffect(() => {
    let i = 0
    let current = ''
    const interval = setInterval(() => {
      if (i < bootSequence.length) {
        current += bootSequence[i] + '\n'
        setBootText(current)
        i++
      } else {
        clearInterval(interval)
        setTimeout(() => setBooted(true), 600)
      }
    }, 400)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setLoading(true)

    setMessages(prev => [...prev, { role: 'user', content: userMessage }])

    try {
      const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, conversationId })
      })

      const data = await response.json()

      if (!conversationId) setConversationId(data.conversationId)

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])

    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '> ERROR: Connection to the net lost. Check your neural link.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!booted) {
    return (
      <div className="boot-screen">
        <pre className="boot-text">{bootText}<span className="cursor">█</span></pre>
      </div>
    )
  }

  return (
    <div className="terminal">
      <div className="terminal-header">
        <div className="header-left">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <div className="header-title">CIPHER // NEURAL INTERFACE v2.077</div>
        <div className="header-right">
          <span className="status-dot" />
          <span className="status-text">JACKED IN</span>
        </div>
      </div>

      <div className="scanlines" />

      <div className="messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <p>{'>'} CIPHER ONLINE. AWAITING INPUT...</p>
            <p>{'>'} TYPE YOUR MESSAGE TO JACK IN.</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <span className="msg-prefix">
              {msg.role === 'user' ? '> USER //' : '> CIPHER //'}
            </span>
            <span className="msg-content">{msg.content}</span>
          </div>
        ))}

        {loading && (
          <div className="message assistant">
            <span className="msg-prefix">{'>'}  CIPHER //</span>
            <span className="msg-content typing">PROCESSING<span className="dots">...</span></span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="input-area">
        <span className="input-prefix">{'>'}</span>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ENTER COMMAND..."
          rows={1}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          SEND
        </button>
      </div>
    </div>
  )
}

export default App