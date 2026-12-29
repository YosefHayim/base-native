import {
  createRememberedChoice,
  useRememberedChoice,
} from '@/docs/theme/remembered-choice'

export type PhoneChoice = 'iphone' | 'android' | 'both'

export const PHONE_CHOICE_KEY = 'touchmade-phones'

export const phoneChoices: PhoneChoice[] = ['iphone', 'android', 'both']

const rememberedPhones = createRememberedChoice({
  key: PHONE_CHOICE_KEY,
  choices: phoneChoices,
})

export const { readChoice: readPhoneChoice, saveChoice: savePhoneChoice } =
  rememberedPhones

// Which phones somebody chose. Without a choice, the window decides: see
// pickPhonesThatFit.
export function usePhoneChoice() {
  return useRememberedChoice(rememberedPhones)
}
