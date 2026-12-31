import { type GestureResponderEvent, Linking, Platform } from 'react-native'

// React Native Web makes a real link of a row with an address, so it can be
// copied or opened in a new tab. React Native's own types don't know it.
export function describeWebLink(href: string | undefined): object {
  if (Platform.OS != 'web' || href == null) {
    return {}
  }

  return { href }
}

// With one of these keys the browser opens the link beside the page.
export function opensBesidePage({ nativeEvent }: GestureResponderEvent) {
  const click: object = nativeEvent
  const hasCommand = 'metaKey' in click && click.metaKey == true
  const hasControl = 'ctrlKey' in click && click.ctrlKey == true
  const hasShift = 'shiftKey' in click && click.shiftKey == true

  return hasCommand || hasControl || hasShift
}

// A browser follows the link by itself.
export async function openOnPhone(href: string) {
  if (Platform.OS == 'web') {
    return
  }

  try {
    await Linking.openURL(href)
  } catch (error) {
    // The phone may have no app for it.
    console.warn({ error })
  }
}
