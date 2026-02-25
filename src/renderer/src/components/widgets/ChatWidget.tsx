import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, Paperclip, StopCircle, Image as ImageIcon } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import WidgetFrame from './WidgetFrame'
import { useChatStore, type ChatMessage } from '../../stores/chat-store'

const ChatWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const {
    messages,
    isStreaming,
    streamingContent,
    currentSessionId,
    addMessage,
    setMessages
  } = useChatStore()

  const [input, setInput] = useState('')
  const [attachedImage, setAttachedImage] = useState<{
    name: string
    data: string
    mimeType: string
  } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load history on mount
  useEffect(() => {
    window.jarvis.getHistory(currentSessionId, 50).then((history) => {
      setMessages(history as ChatMessage[])
    })
  }, [currentSessionId])

  // Listen for chat events
  useEffect(() => {
    const unsubscribe = window.jarvis.onChatEvent((raw) => {
      const event = raw as Record<string, unknown>
      switch (event.type) {
        case 'message-sent':
          useChatStore.getState().updateMessageStatus(event.id as string, 'sent')
          break
        case 'message-error':
          useChatStore.getState().updateMessageStatus(event.id as string, 'error')
          break
        case 'assistant-stream':
          useChatStore.getState().appendStreamDelta(event.delta as string)
          break
        case 'assistant-complete':
          useChatStore.getState().completeStream(event.message as ChatMessage)
          break
      }
    })
    return unsubscribe
  }, [])

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  const handleSend = async (): Promise<void> => {
    const text = input.trim()
    if (!text && !attachedImage) return

    const attachments = attachedImage
      ? [
          {
            type: 'image' as const,
            name: attachedImage.name,
            mimeType: attachedImage.mimeType,
            data: attachedImage.data,
            size: attachedImage.data.length
          }
        ]
      : undefined

    setInput('')
    setAttachedImage(null)

    await window.jarvis.sendMessage(text, currentSessionId, attachments)
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleAttachImage = async (): Promise<void> => {
    const result = await window.jarvis.selectImage()
    if (result) {
      const img = result as { name: string; data: string; mimeType: string }
      setAttachedImage(img)
    }
  }

  const handleAbort = async (): Promise<void> => {
    await window.jarvis.abortResponse()
    useChatStore.getState().resetStream()
  }

  return (
    <WidgetFrame
      id="chat"
      title="OPENCLAW CHAT"
      icon={<MessageSquare size={12} />}
      onClose={onClose}
    >
      <div className="flex flex-col h-full">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.length === 0 && !isStreaming && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare size={32} className="text-jarvis-cyan/20 mb-3" />
              <span className="text-jarvis-text-dim text-xs font-hud uppercase tracking-wider">
                No messages yet
              </span>
              <span className="text-jarvis-text-dim text-xs mt-1">
                Start a conversation with OpenClaw
              </span>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`${msg.role === 'user' ? 'msg-user ml-8' : 'msg-assistant mr-8'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`text-[10px] font-hud uppercase tracking-wider ${
                    msg.role === 'user' ? 'text-jarvis-amber/70' : 'text-jarvis-cyan/70'
                  }`}
                >
                  {msg.role === 'user' ? 'You' : 'Jarvis'}
                </span>
                <span className="text-[9px] text-jarvis-text-dim">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
                {msg.status === 'pending' && (
                  <span className="text-[9px] text-jarvis-amber">sending...</span>
                )}
                {msg.status === 'error' && (
                  <span className="text-[9px] text-jarvis-red">failed</span>
                )}
              </div>

              {/* Attachments */}
              {msg.attachments?.map((att, i) => (
                <div key={i} className="mb-2">
                  {att.type === 'image' && (
                    <img
                      src={`data:${att.mimeType};base64,${att.data}`}
                      alt={att.name}
                      className="max-w-full max-h-48 rounded border border-jarvis-border"
                    />
                  )}
                </div>
              ))}

              <div className="markdown-content text-sm font-hud-body leading-relaxed">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))}

          {/* Streaming response */}
          {isStreaming && (
            <div className="msg-assistant mr-8">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-hud uppercase tracking-wider text-jarvis-cyan/70">
                  Jarvis
                </span>
              </div>
              {streamingContent ? (
                <div className="markdown-content text-sm font-hud-body leading-relaxed">
                  <ReactMarkdown>{streamingContent}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex gap-1 py-2">
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-jarvis-cyan" />
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-jarvis-cyan" />
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-jarvis-cyan" />
                </div>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Attached image preview */}
        {attachedImage && (
          <div className="px-3 py-2 border-t border-jarvis-border flex items-center gap-2">
            <ImageIcon size={12} className="text-jarvis-cyan" />
            <span className="text-xs text-jarvis-text truncate flex-1">
              {attachedImage.name}
            </span>
            <button
              onClick={() => setAttachedImage(null)}
              className="text-jarvis-text-dim hover:text-jarvis-red"
            >
              <X size={12} />
            </button>
          </div>
        )}

        {/* Input area */}
        <div className="p-3 border-t border-jarvis-border">
          <div className="flex items-end gap-2">
            <button
              onClick={handleAttachImage}
              className="p-2 text-jarvis-text-dim hover:text-jarvis-cyan transition-colors"
              title="Attach image"
            >
              <Paperclip size={14} />
            </button>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Jarvis anything..."
              className="hud-input flex-1 resize-none min-h-[36px] max-h-[120px]"
              rows={1}
              style={{
                height: 'auto',
                minHeight: '36px'
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement
                target.style.height = 'auto'
                target.style.height = Math.min(target.scrollHeight, 120) + 'px'
              }}
            />

            {isStreaming ? (
              <button
                onClick={handleAbort}
                className="glow-btn-amber p-2 glow-btn"
                title="Stop"
              >
                <StopCircle size={14} />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!input.trim() && !attachedImage}
                className="glow-btn p-2 disabled:opacity-30 disabled:cursor-not-allowed"
                title="Send (Enter)"
              >
                <Send size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </WidgetFrame>
  )
}

// Need X for the attached image close button
const X_ICON = ({ size }: { size: number }): React.ReactElement => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

export default ChatWidget
