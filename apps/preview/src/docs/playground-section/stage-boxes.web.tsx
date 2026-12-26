import { createElement, type ReactNode } from 'react'

// React Native styles have no sticky position, so the web version is a plain div.

interface StageBoxProps {
  children: ReactNode
}

// Hidden overflow would stop the drawing inside from sticking, clip doesn't.
export function RoundedFrame({ children }: StageBoxProps) {
  return createElement(
    'div',
    { style: { borderRadius: 16, overflow: 'clip' } },
    children,
  )
}

// The drawing stays on the screen while a long list of settings scrolls by.
export function StickyDrawing({ children }: StageBoxProps) {
  return createElement(
    'div',
    {
      style: {
        alignItems: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        maxWidth: '100%',
        minHeight: 'min(100%, 100vh - 176px)',
        position: 'sticky',
        top: 32,
      },
    },
    children,
  )
}
