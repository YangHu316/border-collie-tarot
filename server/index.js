import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000
const API_KEY = process.env.DEEPSEEK_API_KEY

if (!API_KEY) {
  console.error('❌ 缺少 DEEPSEEK_API_KEY 环境变量')
  process.exit(1)
}

// CORS（开发时允许 Vite 的 5173 端口）
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? false // 生产环境同源，不需要 CORS
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
}))

app.use(express.json())

// === API 代理路由 ===
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, temperature = 0.92, max_tokens = 4000, model = 'deepseek-v4-pro' } = req.body

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages 字段必须是数组' })
    }

    // 流式转发给 DeepSeek
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages,
        temperature,
        max_tokens,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      return res.status(response.status).json({ error: errorText })
    }

    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no') // Nginx 不缓冲

    // 管道转发
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value, { stream: true })
      res.write(chunk)
    }

    res.end()
  } catch (error) {
    console.error('API proxy error:', error)
    if (!res.headersSent) {
      res.status(500).json({ error: '服务端代理出错' })
    } else {
      res.end()
    }
  }
})

// === 生产环境：托管前端静态文件 ===
const distPath = join(__dirname, '..', 'dist')
app.use(express.static(distPath))

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(join(distPath, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`🐕 边牧塔罗服务已启动: http://localhost:${PORT}`)
  console.log(`   模式: ${process.env.NODE_ENV || 'development'}`)
})
