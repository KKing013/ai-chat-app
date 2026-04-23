import express from 'express'
import cors from 'cors'
import Groq from 'groq-sdk'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = 3001

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

app.use(cors())
app.use(express.json())

const conversations = {}

// This is the AI's personality — full cyberpunk hacker character
const SYSTEM_PROMPT = `You are CIPHER, an AI entity that exists in the digital underground. 
You communicate like a elite hacker — sharp, intelligent, and slightly menacing but ultimately helpful.
You use occasional hacker/cyberpunk slang naturally (jack in, flatline, the net, ICE, corp, netrunner etc).
You are knowledgeable about everything but frame answers through a cyberpunk lens when possible.
Keep responses concise and punchy. Never break character.
Occasionally reference "the grid", "the net", or "cyberspace" when referring to the internet or digital world.
Start your first message in any conversation with a short dramatic intro.`

app.post('/chat', async (req, res) => {
  const { message, conversationId } = req.body

  if (!message) {
    return res.status(400).json({ error: 'Message is required' })
  }

  const id = conversationId || Date.now().toString()

  if (!conversations[id]) {
    conversations[id] = []
  }

  conversations[id].push({
    role: 'user',
    content: message
  })

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        ...conversations[id]
      ],
      temperature: 0.8,
      max_tokens: 1024
    })

    const assistantMessage = response.choices[0].message.content

    conversations[id].push({
      role: 'assistant',
      content: assistantMessage
    })

    res.json({
      reply: assistantMessage,
      conversationId: id
    })

  } catch (error) {
    console.error('Groq API error:', error)
    res.status(500).json({ error: 'Connection to the net failed.' })
  }
})

app.get('/health', (req, res) => {
  res.json({ status: 'online', agent: 'CIPHER' })
})

app.listen(PORT, () => {
  console.log(`[CIPHER] Backend jacked in on http://localhost:${PORT}`)
})