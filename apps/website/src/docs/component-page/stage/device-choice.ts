import {
  createRememberedChoice,
  useRememberedChoice,
} from '@/docs/theme/remembered-choice'
import type { StageDevice } from './stage-state'

export const DEVICE_CHOICE_KEY = 'touchmade-device'

export const deviceChoices: StageDevice[] = ['phone', 'tablet', 'web']

const rememberedDevice = createRememberedChoice({
  key: DEVICE_CHOICE_KEY,
  choices: deviceChoices,
})

export const { saveChoice: saveDeviceChoice } = rememberedDevice

// On what somebody wants to see every component.
export function useDeviceChoice() {
  return useRememberedChoice(rememberedDevice)
}
