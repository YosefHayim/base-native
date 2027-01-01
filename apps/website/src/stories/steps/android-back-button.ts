import { BackHandler, Platform } from 'react-native'
import { spyOn } from 'storybook/test'

type BackListener = Parameters<typeof BackHandler.addEventListener>[1]

let listeners: BackListener[] = []

// A browser has no back button of a phone, so a story keeps who listens to it.
export function pretendToBeAndroid() {
  const systemBefore = Platform.OS

  listeners = []
  Platform.OS = 'android'
  spyOn(BackHandler, 'addEventListener').mockImplementation(
    function addListener(_eventName, listener) {
      listeners.push(listener)

      return {
        remove() {
          listeners = listeners.filter(function isAnotherOne(kept) {
            return kept != listener
          })
        },
      }
    },
  )

  return function goBackToTheWeb() {
    Platform.OS = systemBefore
    listeners = []
  }
}

// Android asks the last listener first. Nobody answered: the app goes back.
export function leavesAfterBackPress(): boolean {
  const press = { type: 'hardwareBackPress', timeStamp: 0 }
  const isTaken = listeners.toReversed().some(function takesPress(listener) {
    return listener(press) == true
  })

  return isTaken == false
}
