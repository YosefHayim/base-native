import { useState } from 'react'
import { ChatInput } from 'touchmade/chat-input'

export function ChatInputPiece() {
  const [message, setMessage] = useState('')

  // Send the text to your own server here.
  function handleSend() {
    setMessage('')
  }

  return (
    <ChatInput
      placeholder="Write a message"
      value={message}
      onChangeText={setMessage}
      onSend={handleSend}
    />
  )
}
