import { FoldedPaper } from 'touchmade/folded-paper'

import copy from '@/copy/folded-paper.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function FoldedPaperShowcase() {
  return <VoiceConversation Drawing={FoldedPaper} copy={copy} />
}
