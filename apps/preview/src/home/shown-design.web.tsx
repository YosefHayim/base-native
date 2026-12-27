import type { AppDesign, Design } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import { createElement, type ReactNode } from 'react'

interface ShownDesignProps {
  design: AppDesign
  children: ReactNode
}

// A design inside another one normally carries the light or the dark colors
// themselves. A page that is built ahead of time doesn't know which the reader
// chose, so here both sides keep the names that the style sheet below fills in.
export function ShownDesign({ design, children }: ShownDesignProps) {
  const namedDesign = { ...design, light: design.page, dark: design.page }

  return (
    <DesignProvider>
      <DesignProvider design={namedDesign}>
        <style>{writeShownColors(design)}</style>
        {createElement(
          'div',
          { 'data-shown-design': '', style: looks },
          children,
        )}
      </DesignProvider>
    </DesignProvider>
  )
}

function writeShownColors(design: AppDesign): string {
  const lightColors = writeColors(design.light)
  const darkColors = writeColors(design.dark)

  return `[data-shown-design]{${lightColors}}[data-theme=dark] [data-shown-design]{${darkColors}}`
}

function writeColors(design: Design): string {
  const colors = Object.entries(design).filter(function isColor([, setting]) {
    return typeof setting == 'string'
  })

  const lines = colors.map(function writeColor([colorName, color]) {
    return `--bn-${colorName}:${color}`
  })

  return lines.join(';')
}

const looks = { display: 'contents' }
