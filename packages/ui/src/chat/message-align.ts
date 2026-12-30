import { createContext } from 'react'

export type MessageAlign = 'start' | 'end'

export interface MessageAlignShare {
  align: MessageAlign
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

export const SharedMessageAlign =
  createContext<MessageAlignShare>(messageAlignStart)
