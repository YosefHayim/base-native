import type { BrandIconName } from 'touchmade/brand-icon'

// How the question gets there. "address": seen in the box after opening the
// address, or promised by the documentation. "unsure": the address is known to
// take it but nobody could check it signed out, so it is copied as well.
// "copy": the address drops it.
type QuestionWay = 'address' | 'unsure' | 'copy'

export interface Assistant {
  name: string
  mark: BrandIconName
  // Other words people type for it.
  otherNames: string
  way: QuestionWay
  // The question is written at the end of it, except for "copy".
  address: string
}

// Every address was opened on 2026-12-28 without signing in.
export const assistants: readonly Assistant[] = [
  {
    name: 'Claude',
    mark: 'claude',
    otherNames: 'Anthropic Opus Sonnet',
    way: 'unsure',
    address: 'https://claude.ai/new?q=',
  },
  {
    name: 'ChatGPT',
    mark: 'chatgpt',
    otherNames: 'OpenAI GPT Codex',
    way: 'unsure',
    address: 'https://chatgpt.com/?q=',
  },
  {
    name: 'Gemini',
    mark: 'gemini',
    otherNames: 'Google Bard',
    way: 'copy',
    address: 'https://gemini.google.com/app',
  },
  {
    name: 'Grok',
    mark: 'grok',
    otherNames: 'xAI X Twitter',
    way: 'address',
    address: 'https://grok.com/?q=',
  },
  {
    name: 'DeepSeek',
    mark: 'deepseek',
    otherNames: 'R1',
    way: 'copy',
    address: 'https://chat.deepseek.com/',
  },
  {
    name: 'Perplexity',
    mark: 'perplexity',
    otherNames: 'Sonar',
    way: 'unsure',
    address: 'https://www.perplexity.ai/search/new?q=',
  },
  {
    name: 'Copilot',
    mark: 'copilot',
    otherNames: 'Microsoft Bing',
    way: 'copy',
    address: 'https://copilot.microsoft.com/',
  },
  // https://cursor.com/docs/reference/deeplinks
  {
    name: 'Cursor',
    mark: 'cursor',
    otherNames: 'Code editor Anysphere',
    way: 'address',
    address: 'https://cursor.com/link/prompt?text=',
  },
  {
    name: 'VS Code',
    mark: 'vscode',
    otherNames: 'Visual Studio Code editor Microsoft',
    way: 'copy',
    address: 'https://vscode.dev/',
  },
  {
    name: 'v0',
    mark: 'v0',
    otherNames: 'Vercel',
    way: 'address',
    address: 'https://v0.app/chat?q=',
  },
  // https://docs.lovable.dev/integrations/build-with-url
  {
    name: 'Lovable',
    mark: 'lovable',
    otherNames: 'App builder',
    way: 'address',
    address: 'https://lovable.dev/#prompt=',
  },
  {
    name: 'Bolt',
    mark: 'bolt',
    otherNames: 'StackBlitz App builder',
    way: 'address',
    address: 'https://bolt.new/?prompt=',
  },
  {
    name: 'Mistral',
    mark: 'mistral',
    otherNames: 'Le Chat Vibe',
    way: 'unsure',
    address: 'https://chat.mistral.ai/chat?q=',
  },
  {
    name: 'Meta AI',
    mark: 'meta-ai',
    otherNames: 'Facebook Llama',
    way: 'copy',
    address: 'https://www.meta.ai/',
  },
  {
    name: 'Qwen',
    mark: 'qwen',
    otherNames: 'Alibaba Tongyi',
    way: 'address',
    address: 'https://chat.qwen.ai/?text=',
  },
  {
    name: 'Kimi',
    mark: 'kimi',
    otherNames: 'Moonshot',
    way: 'address',
    address: 'https://www.kimi.com/_prefill_chat?prefill_prompt=',
  },
]

export function findAssistants(typedText: string, lastName: string | null) {
  const searchedText = typedText.trim().toLowerCase()

  const foundAssistants = assistants.filter(function mentionsText(assistant) {
    const names = `${assistant.name} ${assistant.otherNames}`

    return names.toLowerCase().includes(searchedText)
  })

  return putLastUsedFirst(foundAssistants, lastName)
}

function putLastUsedFirst(
  foundAssistants: readonly Assistant[],
  lastName: string | null,
) {
  const lastUsed = foundAssistants.filter(function isLastUsed({ name }) {
    return name == lastName
  })

  const others = foundAssistants.filter(function isOther({ name }) {
    return name != lastName
  })

  return [...lastUsed, ...others]
}

export function writeAddress({ way, address }: Assistant, question: string) {
  if (way == 'copy') {
    return address
  }

  return `${address}${encodeURIComponent(question)}`
}

const LAST_ASSISTANT_KEY = 'touchmade-last-assistant'

export function readLastAssistant(): string | null {
  try {
    return localStorage.getItem(LAST_ASSISTANT_KEY)
  } catch (error) {
    // A private window can refuse. The list then keeps its usual order.
    console.warn({ error })

    return null
  }
}

export function saveLastAssistant(name: string) {
  try {
    localStorage.setItem(LAST_ASSISTANT_KEY, name)
  } catch (error) {
    console.warn({ error })
  }
}
