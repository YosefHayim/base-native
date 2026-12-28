declare module 'react-dom' {
  import type { ReactNode, ReactPortal } from 'react'

  export function createPortal(drawing: ReactNode, place: Element): ReactPortal

  export function flushSync(draw: () => void): void
}

declare module 'react-dom/client' {
  import type { ReactNode } from 'react'

  interface Root {
    render: (drawing: ReactNode) => void
    unmount: () => void
  }

  interface RootOptions {
    onRecoverableError?: (problem: unknown) => void
  }

  export function createRoot(place: Element): Root

  export function hydrateRoot(
    builtPage: Element,
    drawing: ReactNode,
    options?: RootOptions,
  ): Root
}
