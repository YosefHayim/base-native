import { Platform } from 'react-native'

export type CopyForApp = (text: string) => void | Promise<void>

interface BrowserClipboardHost {
  navigator: {
    clipboard: {
      writeText: (text: string) => Promise<void>
    }
  }
}

// Without onCopy a phone can't copy, so a button for it would always fail.
export function canCopyText(onCopy: CopyForApp | undefined) {
  return Platform.OS == 'web' || onCopy != null
}

// React Native has no clipboard of its own, so on a phone the app copies in onCopy.
export async function copyText(
  text: string,
  onCopy?: CopyForApp,
): Promise<boolean> {
  const host: object = globalThis

  if (hasBrowserClipboard(host)) {
    try {
      await host.navigator.clipboard.writeText(text)

      return true
    } catch (error) {
      // The browser can refuse, so the handler still gets its turn.
      console.error({ error })
    }
  }

  if (onCopy == null) {
    return false
  }

  try {
    await onCopy(text)

    return true
  } catch (error) {
    console.error({ error })

    return false
  }
}

function hasBrowserClipboard(host: object): host is BrowserClipboardHost {
  if (Platform.OS != 'web') {
    return false
  }

  if ('navigator' in host == false) {
    return false
  }

  const browser = host.navigator

  if (typeof browser != 'object' || browser == null) {
    return false
  }

  if ('clipboard' in browser == false) {
    return false
  }

  const clipboard = browser.clipboard

  if (typeof clipboard != 'object' || clipboard == null) {
    return false
  }

  return 'writeText' in clipboard && typeof clipboard.writeText == 'function'
}
