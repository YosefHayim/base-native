import { createElement, type ReactNode } from 'react'

// The sidebar stays put. Web fades the new page in. Native has no stylesheet animation.

interface DocsPageBodyProps {
  children: ReactNode
}

const enterMilliseconds = '200ms'

export function DocsPageBody({ children }: DocsPageBodyProps) {
  return createElement(
    'div',
    {
      style: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        animationName: 'docsPageEnter',
        animationDuration: enterMilliseconds,
        animationTimingFunction: 'ease',
      },
    },
    children,
  )
}
