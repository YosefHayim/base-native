// The fonts a phone or a computer brings along, so nothing has to be loaded.
export const PHONE_FONTS =
  '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif'

type Script = 'latin' | 'hebrew' | 'arabic'

export interface FontFile {
  address: string
  script: Script
  // One weight such as "400", or a range such as "300 600". A browser only joins
  // scripts with the same weights, so every script of a font has the same ones.
  weights: string
}

export interface LoadedLetters {
  files: readonly FontFile[]
  // The height of a capital letter, as a part of the font size.
  capitalHeight: number
  // How wide the letters are next to Arial, which stands in while they load.
  widthNextToArial: number
  titleWeight: number
  // The space between the letters of a title, as a part of the font size.
  titleSpacing: number
}

export interface SiteFont {
  id: string
  name: string
  // Null is the font of the phone or the computer.
  letters: LoadedLetters | null
}
