import { createElement, type ReactNode } from 'react'

// The sidebar stays put. Web fades the new page in once it has loaded. Native
// has no stylesheet animation.

interface DocsPageBodyProps {
  children: ReactNode
  isPageLoading: boolean
}

const enterMilliseconds = '200ms'

export function DocsPageBody({ children, isPageLoading }: DocsPageBodyProps) {
  if (isPageLoading) {
    return <div>{children}</div>
  }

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
