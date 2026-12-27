import type { PromptSuggestion } from 'base-native/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'

export const firstQuestions: readonly PromptSuggestion[] = [
  { ...copy.weekend, id: 'weekend', icon: 'map' },
  { ...copy.dinner, id: 'dinner', icon: 'food' },
  { ...copy.letter, id: 'letter', icon: 'mail' },
  { ...copy.run, id: 'run', icon: 'trend-up' },
]

export const quickQuestions: readonly PromptSuggestion[] = [
  { id: 'translate', title: copy.translate, icon: 'camera' },
  { id: 'explain', title: copy.explain, icon: 'file-text' },
  { id: 'gift', title: copy.gift, icon: 'gift' },
  { id: 'sleep', title: copy.sleep, icon: 'moon' },
]
