import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import {
  Send, Paperclip, X, Bot, User, Trash2, ChevronDown,
  Activity, Image as ImageIcon, Loader2, AlertCircle
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { useGetPatientsQuery } from '../services/patientsApi'
import { useUploadImageMutation } from '../services/imagesApi'
import { useRunAnalysisMutation } from '../services/analysesApi'
import { useSendMessageMutation, useGetChatHistoryQuery, useClearChatMutation } from '../services/chatApi'

/* ── Typing indicator ───────────────────────────────────────────── */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-2 h-2 bg-primary/60 rounded-full"
          animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}

/* ── Animated text reveal (typing effect) ───────────────────────── */
function AnimatedText({ content, animate = false }) {
  const [displayed, setDisplayed] = useState(animate ? '' : content)

  useEffect(() => {
    if (!animate) { setDisplayed(content); return }
    let i = 0
    setDisplayed('')
    const interval = setInterval(() => {
      i++
      setDisplayed(content.slice(0, i))
      if (i >= content.length) clearInterval(interval)
    }, 12)
    return () => clearInterval(interval)
  }, [content, animate])

  return (
    <div className="prose prose-invert prose-sm max-w-none
      prose-p:text-white/80 prose-p:leading-relaxed prose-p:my-1
      prose-strong:text-white prose-code:text-primary prose-code:bg-background-50
      prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs
      prose-pre:bg-background-300 prose-pre:border prose-pre:border-surface-border
      prose-ul:text-white/70 prose-li:my-0.5 prose-headings:text-white">
      <ReactMarkdown>{displayed}</ReactMarkdown>
    </div>
  )
}

/* ── Single message bubble ──────────────────────────────────────── */
function MessageBubble({ msg, isNew = false }) {
  const isAI = msg.role === 'assistant'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`flex gap-3 ${isAI ? '' : 'flex-row-reverse'}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5
        ${isAI ? 'bg-primary/20 text-primary' : 'bg-surface-hover text-white/60'}`}>
        {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] space-y-1 ${isAI ? '' : 'items-end flex flex-col'}`}>
        <span className="text-xs text-white/30 px-1">{isAI ? 'MedAI' : 'You'}</span>

        {/* Image attachment preview */}
        {msg.imagePreview && (
          <div className="rounded-xl overflow-hidden border border-surface-border max-w-xs">
            <img src={msg.imagePreview} alt="Uploaded" className="w-full object-cover max-h-48" />
          </div>
        )}

        {/* Analysis badge */}
        {msg.analysisId && (
          <div className="flex items-center gap-1.5 text-xs bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-full">
            <Activity className="w-3 h-3" /> Analysis attached
          </div>
        )}

        {/* Text content */}
        {msg.content && (
          <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
            ${isAI
              ? 'bg-surface border border-surface-border rounded-tl-sm'
              : 'bg-primary/15 border border-primary/20 text-white rounded-tr-sm'
            }`}>
            {isAI ? (
              <AnimatedText content={msg.content} animate={isNew} />
            ) : (
              <p className="text-white/90">{msg.content}</p>
            )}
          </div>
        )}

        {/* Error */}
        {msg.error && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {msg.error}
          </div>
        )}

        <span className="text-xs text-white/20 px-1">
          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
        </span>
      </div>
    </motion.div>
  )
}

/* ── Patient Selector ───────────────────────────────────────────── */
function PatientSelector({ value, onChange }) {
  const { data: patients = [], isLoading } = useGetPatientsQuery()
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="input text-sm max-w-xs"
      disabled={isLoading}
    >
      <option value="">— Select Patient —</option>
      {patients.map(p => (
        <option key={p.id} value={p.id}>{p.name}</option>
      ))}
    </select>
  )
}

/* ── Status pill shown during image→analysis→chat chain ────────── */
function ChainStatus({ step }) {
  const steps = [
    { label: 'Uploading image', icon: ImageIcon },
    { label: 'Running analysis', icon: Activity },
    { label: 'Sending message', icon: Send },
  ]
  return (
    <AnimatePresence>
      {step !== null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="flex items-center gap-2 text-xs text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 self-center"
        >
          <Loader2 className="w-3 h-3 animate-spin" />
          {steps[step]?.label}…
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── Main Chat Page ─────────────────────────────────────────────── */
export default function ChatPage() {
  const [searchParams] = useSearchParams()
  const [patientId, setPatientId] = useState(searchParams.get('patientId') || '')
  const [input, setInput] = useState('')
  const [attachedFile, setAttachedFile] = useState(null)
  const [attachPreview, setAttachPreview] = useState(null)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [chainStep, setChainStep] = useState(null) // 0=upload 1=analyze 2=send
  const [newestId, setNewestId] = useState(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)

  const bottomRef = useRef(null)
  const fileRef = useRef(null)
  const listRef = useRef(null)
  const textareaRef = useRef(null)

  const { data: history } = useGetChatHistoryQuery(
    { patientId },
    { skip: !patientId }
  )
  const [uploadImage] = useUploadImageMutation()
  const [runAnalysis] = useRunAnalysisMutation()
  const [sendMessage] = useSendMessageMutation()
  const [clearChat] = useClearChatMutation()

  // Sync server history into local messages on load / patient change
  useEffect(() => {
    if (history) {
      const mapped = history.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timestamp: m.created_at,
        analysisId: m.analysis_id,
      }))
      setMessages(mapped)
    }
  }, [history, patientId])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleScroll = () => {
    const el = listRef.current
    if (!el) return
    setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 120)
  }

  const handleFileAttach = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setAttachedFile(file)
    setAttachPreview(URL.createObjectURL(file))
  }

  const removeAttachment = () => {
    setAttachedFile(null)
    setAttachPreview(null)
  }

  const addMessage = useCallback((msg) => {
    const id = Date.now() + Math.random()
    const full = { id, timestamp: new Date().toISOString(), ...msg }
    setMessages(prev => [...prev, full])
    return full
  }, [])

  const handleSend = async () => {
    if (!patientId) return
    const text = input.trim()
    if (!text && !attachedFile) return

    setInput('')
    const file = attachedFile
    const preview = attachPreview
    removeAttachment()

    // Optimistic user message
    const userMsg = addMessage({
      role: 'user',
      content: text || null,
      imagePreview: preview || null,
    })

    try {
      let analysisId = null

      if (file) {
        // Step 0: upload
        setChainStep(0)
        const uploadRes = await uploadImage({ patientId, file })
        if (uploadRes.error) throw new Error('Image upload failed')
        const imageId = uploadRes.data?.id
        if (!imageId) throw new Error('No image ID returned')

        // Step 1: analyze
        setChainStep(1)
        const analysisRes = await runAnalysis({ patientId, image_id: imageId })
        if (analysisRes.error) throw new Error('Analysis failed')
        analysisId = analysisRes.data?.id
      }

      // Step 2: send chat
      setChainStep(2)
      setIsTyping(true)
      const chatRes = await sendMessage({ patientId, message: text || 'Please summarize the analysis.', analysis_id: analysisId })
      setIsTyping(false)
      setChainStep(null)

      if (chatRes.error) throw new Error('Message send failed')

      const aiContent = chatRes.data?.response || chatRes.data?.content || 'No response received.'
      const aiMsg = addMessage({
        role: 'assistant',
        content: aiContent,
        analysisId,
      })
      setNewestId(aiMsg.id)

    } catch (err) {
      setIsTyping(false)
      setChainStep(null)
      addMessage({
        role: 'assistant',
        content: null,
        error: err.message || 'Something went wrong. Please try again.',
      })
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = async () => {
    if (!patientId) return
    if (!confirm('Clear chat history for this patient?')) return
    await clearChat({ patientId })
    setMessages([])
  }

  const canSend = patientId && (input.trim() || attachedFile) && chainStep === null

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-border bg-surface/40 backdrop-blur-sm flex-shrink-0">
        <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
          <Bot className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1">
          <h1 className="font-display font-bold text-white text-sm">MedAI Chat</h1>
          <p className="text-xs text-white/30">AI-powered medical analysis assistant</p>
        </div>

        <PatientSelector value={patientId} onChange={(id) => { setPatientId(id); setMessages([]) }} />

        {patientId && messages.length > 0 && (
          <button
            onClick={handleClear}
            className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
            title="Clear history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Message list */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-5 relative"
      >
        {/* Empty state */}
        {!patientId && (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-4 border border-primary/20"
            >
              <Bot className="w-10 h-10 text-primary/60" />
            </motion.div>
            <h2 className="font-display text-xl font-bold text-white mb-2">Medical AI Assistant</h2>
            <p className="text-white/40 text-sm max-w-xs leading-relaxed">
              Select a patient above to start an AI-powered diagnostic conversation. You can upload images and run analyses directly in chat.
            </p>
          </div>
        )}

        {patientId && messages.length === 0 && !isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-center py-16"
          >
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-3 border border-primary/20">
              <Bot className="w-7 h-7 text-primary/60" />
            </div>
            <p className="text-white/60 font-medium mb-1">New conversation</p>
            <p className="text-white/30 text-sm">Ask a question or upload a medical image to analyze</p>
          </motion.div>
        )}

        {/* Messages */}
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <MessageBubble key={msg.id} msg={msg} isNew={msg.id === newestId} />
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-primary/20 text-primary flex-shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-surface border border-surface-border rounded-2xl rounded-tl-sm px-4 py-3">
                <TypingDots />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Scroll to bottom button */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="absolute bottom-28 right-6 w-9 h-9 bg-surface border border-surface-border rounded-full flex items-center justify-center text-white/50 hover:text-white shadow-card transition-colors z-10"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input area */}
      <div className="flex-shrink-0 border-t border-surface-border bg-background/80 backdrop-blur-sm px-4 py-3">
        {/* Chain status */}
        <div className="flex justify-center mb-2">
          <ChainStatus step={chainStep} />
        </div>

        {/* Attachment preview */}
        <AnimatePresence>
          {attachPreview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-2 overflow-hidden"
            >
              <div className="relative inline-block">
                <img src={attachPreview} alt="Attachment" className="h-20 rounded-xl object-cover border border-surface-border" />
                <button
                  onClick={removeAttachment}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input row */}
        <div className="flex items-end gap-2">
          {/* File attach */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => handleFileAttach(e.target.files[0])}
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={!patientId}
            className="p-2.5 rounded-xl text-white/40 hover:text-primary hover:bg-primary/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0"
            title="Attach image"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={patientId ? 'Ask about this patient… (Shift+Enter for new line)' : 'Select a patient first…'}
              disabled={!patientId || chainStep !== null}
              rows={1}
              className="input resize-none overflow-hidden py-2.5 pr-12 leading-relaxed min-h-[44px] max-h-36 disabled:opacity-40"
              style={{ height: 'auto' }}
              onInput={e => {
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 144) + 'px'
              }}
            />
          </div>

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-background flex-shrink-0
              hover:bg-primary-400 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-white/20 text-center mt-2">
          MedAI may make mistakes. Always verify with a qualified professional.
        </p>
      </div>
    </div>
  )
}
