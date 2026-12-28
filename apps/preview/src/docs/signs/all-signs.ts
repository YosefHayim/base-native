import { dataAndChatSigns } from './data-and-chat'
import { firstSigns } from './first-signs'
import { formsAndPlaySigns } from './forms-and-play'
import type { ListSign } from './list-sign'
import { screensAndLayoutSigns } from './screens-and-layout'
import { startSigns } from './start-signs'

export const signLists = [
  startSigns,
  firstSigns,
  screensAndLayoutSigns,
  formsAndPlaySigns,
  dataAndChatSigns,
]

const allSigns: Record<string, ListSign> = Object.assign({}, ...signLists)

// The sign of a page in the list, such as "/components/button" or "/design".
export function readSign(href: string): ListSign {
  const sign = allSigns[href.replace('/components/', '')]

  if (sign == null) {
    throw new Error(`Draw a sign for ${href} in src/docs/signs`)
  }

  return sign
}
