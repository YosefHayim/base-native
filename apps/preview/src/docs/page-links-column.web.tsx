import { createElement, type ReactNode } from 'react'

// React Native styles have no sticky position, so the web version is a plain div.

interface PageLinksColumnProps {
  children: ReactNode
}

export function PageLinksColumn({ children }: PageLinksColumnProps) {
  return createElement(
    'div',
    {
      id: 'page-links-column',
      style: {
        alignSelf: 'flex-start',
        flexShrink: 0,
        position: 'sticky',
        top: 48,
        width: 168,
      },
    },
    children,
  )
}
