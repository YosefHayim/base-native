import { siteUrl } from '@/docs/shell/docs-urls'
import type { AddressWord } from './stage/page-choices'

const CAMPAIGN_START = 'utm_'

// So that visits from a copied link can be told from all others.
const SHARED_LINK_WORDS: AddressWord[] = [
  ['utm_source', 'share'],
  ['utm_medium', 'copy-link'],
]

interface ChosenWords {
  // Without the address of the site, such as "/components/button".
  path: string
  chosenWords: readonly AddressWord[]
  // The names that belong to the page. Its old words are taken out by them.
  namesOfPage: readonly string[]
}

export function showWordsInAddress({
  path,
  chosenWords,
  namesOfPage,
}: ChosenWords) {
  // The visitor is already on the way to another page.
  if (window.location.pathname != path) {
    return
  }

  const words = new URLSearchParams(window.location.search)

  for (const name of namesOfPage) {
    words.delete(name)
  }

  for (const [name, word] of chosenWords) {
    words.set(name, word)
  }

  replaceWords(words)
}

export function writeSharedLink(
  path: string,
  chosenWords: readonly AddressWord[],
) {
  const words = new URLSearchParams()

  for (const [name, word] of [...chosenWords, ...SHARED_LINK_WORDS]) {
    words.set(name, word)
  }

  return `${siteUrl}${path}?${words}`
}

// Where a visitor came from, such as utm_source. The words leave the address
// bar, so nobody passes them on by copying it.
export function takeCampaignWords(): AddressWord[] {
  const words = new URLSearchParams(window.location.search)

  const campaignWords = [...words].filter(function isOfCampaign([name]) {
    return name.startsWith(CAMPAIGN_START)
  })

  for (const [name] of campaignWords) {
    words.delete(name)
  }

  if (campaignWords.length > 0) {
    replaceWords(words)
  }

  return campaignWords
}

// Not with the router: its setParams draws the whole website again and takes the
// section out of the address. On the way back it reads the address by itself.
function replaceWords(words: URLSearchParams) {
  const { pathname, search, hash } = window.location
  let nextSearch = ''

  if (words.size > 0) {
    nextSearch = `?${words}`
  }

  if (nextSearch != search) {
    const nextAddress = `${pathname}${nextSearch}${hash}`

    window.history.replaceState(window.history.state, '', nextAddress)
  }
}
