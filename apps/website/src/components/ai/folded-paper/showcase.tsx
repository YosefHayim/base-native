import { FoldedPaper } from 'touchmade/folded-paper'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function FoldedPaperShowcase() {
  return <VoiceConversation Drawing={FoldedPaper} copy={copy} />
}
