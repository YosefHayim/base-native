import type { CSSProperties, ReactNode } from 'react'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'

interface PageMessageProps {
  id: string
  children: ReactNode
}

// A message of the built page itself. A script shows it while the kit isn't
// there, so it is made without the kit.
export function PageMessage({ id, children }: PageMessageProps) {
  return (
    <div hidden id={id} style={looks.place}>
      <div role="alert" style={looks.message}>
        {children}
      </div>
    </div>
  )
}

const looks: Record<'place' | 'message', CSSProperties> = {
  place: {
    position: 'fixed',
    zIndex: 100,
    insetInline: 16,
    bottom: 24,
  },
  message: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    width: 'fit-content',
    maxWidth: 460,
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: '12px 20px',
    border: `1px solid ${docsColors.hairline}`,
    borderRadius: 20,
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
    color: design.foreground,
    font: '14px/20px var(--site-font)',
  },
}
