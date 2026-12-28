import { type ListSign, listSigns } from '../list/signs'
import { dataAndChatSigns } from './data-and-chat'
import { formsAndPlaySigns } from './forms-and-play'
import { screensAndLayoutSigns } from './screens-and-layout'

type SignListName = 'pilot' | 'screens' | 'forms' | 'data'

export const signLists: Record<SignListName, Record<string, ListSign>> = {
  pilot: listSigns,
  screens: screensAndLayoutSigns,
  forms: formsAndPlaySigns,
  data: dataAndChatSigns,
}

export function isSignListName(name: unknown): name is SignListName {
  return typeof name == 'string' && Object.hasOwn(signLists, name)
}
