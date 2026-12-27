import type { EditorPicture } from './text-editors-letters'

export type CanShowPicture = (address: string) => boolean

// Every loaded picture tells its server who reads the text. The address to load
// it from, or null when only its description is shown.
export function readPictureAddress(
  { address }: EditorPicture,
  canShowPicture: CanShowPicture = isWebAddress,
): string | null {
  if (canShowPicture(address)) {
    return address
  }

  return null
}

function isWebAddress(address: string): boolean {
  const lowerCaseAddress = address.toLowerCase()

  return (
    lowerCaseAddress.startsWith('https://') ||
    lowerCaseAddress.startsWith('http://')
  )
}
