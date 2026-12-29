import { createElement, type ReactNode } from 'react'

// React Native styles have no sticky position, so the web version is a plain div.

interface StickyBoxProps {
  place: 'side' | 'top' | 'phone'
  children: ReactNode
}

export function StickyBox({ place, children }: StickyBoxProps) {
  return createElement('div', { style: places[place] }, children)
}

const places = {
  side: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    position: 'sticky',
    top: 24,
    width: 248,
    // Longer than most windows, so it scrolls by itself.
    maxHeight: 'calc(100vh - 48px)',
    overflowY: 'auto',
    scrollbarWidth: 'none',
    paddingBottom: 24,
    boxSizing: 'border-box',
  },
  top: {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  },
  phone: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    position: 'sticky',
    top: 24,
  },
}
