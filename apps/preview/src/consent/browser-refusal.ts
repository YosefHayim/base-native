declare global {
  interface Navigator {
    // Not every browser has it, see globalprivacycontrol.org.
    readonly globalPrivacyControl?: boolean
  }
}

// Some visitors told their browser to say no to every website. That is an
// answer, so they are never asked.
export function isRefusedByBrowser(): boolean {
  return navigator.globalPrivacyControl == true || navigator.doNotTrack == '1'
}
