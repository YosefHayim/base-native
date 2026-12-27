import { FoldedPaper } from 'base-native/folded-paper'

import copy from '@/copy/folded-paper.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function FoldedPaperShowcase() {
  return <VoiceConversation Drawing={FoldedPaper} copy={copy} />
}
