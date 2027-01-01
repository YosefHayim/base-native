declare module 'react-dom/server' {
  import type { ReactNode } from 'react'

  interface BuiltPageOptions {
    // Goes in front of every id that useId makes.
    identifierPrefix?: string
  }

  export function renderToStaticMarkup(
    drawing: ReactNode,
    options?: BuiltPageOptions,
  ): string
}
