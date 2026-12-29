import type { AppDesign, ColorMode } from './design'

interface DesignColorSheetProps {
  design: AppDesign
  colorMode: ColorMode
}

// Only the web needs a style sheet. On a phone the design holds the colors.
export function DesignColorSheet(_props: DesignColorSheetProps) {
  return null
}
