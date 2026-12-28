import { type ReactNode, useMemo } from 'react'
import {
  type AppDesign,
  type Corners,
  createDesign,
  type Design,
} from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

interface RowsDesignProps {
  design: AppDesign
  corners: Corners
  children: ReactNode
}

// Both rows wear the design the reader chose, one its light and one its dark
// side. A part carries its side with it wherever it stands.
export function RowsDesign({ design, corners, children }: RowsDesignProps) {
  // Every color is only the name of a color here, and the ground around a part
  // fills it in. So a new color changes one style sheet and draws no part again.
  const namedDesign = useMemo(
    function nameColors() {
      const { page } = createDesign({ corners })

      // Without choices of its own, a design inside this one is taken as it is.
      return { choices: {}, light: page, dark: page, page }
    },
    [corners],
  )

  const lightColors = writeColors(design.light)
  const darkColors = writeColors(design.dark)
  const rules = [
    `[data-rows-design][data-theme-scope=light]{${lightColors}}`,
    `[data-rows-design][data-theme-scope=dark]{${darkColors}}`,
  ].join('')

  return (
    <DesignProvider>
      <DesignProvider design={namedDesign}>
        <style>{rules}</style>
        {children}
      </DesignProvider>
    </DesignProvider>
  )
}

function writeColors(design: Design): string {
  const colors = Object.entries(design).filter(function isColor([, setting]) {
    return typeof setting == 'string'
  })

  const lines = colors.map(function writeColor([colorName, color]) {
    return `--tm-${colorName}:${color}`
  })

  return lines.join(';')
}
