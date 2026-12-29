import {
  type AppDesign,
  type ColorMode,
  createDesignStyleSheet,
} from './design'

interface DesignColorSheetProps {
  design: AppDesign
  colorMode: ColorMode
}

export function DesignColorSheet({ design, colorMode }: DesignColorSheetProps) {
  return <style>{createDesignStyleSheet(design, colorMode)}</style>
}
