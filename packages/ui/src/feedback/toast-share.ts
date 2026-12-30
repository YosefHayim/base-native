import { createContext } from 'react'

import type { ToastVariant } from './toast-shelf'
import type { ToastEdge } from './use-swipe-away'
import type { FlightMoves } from './use-toast-flight'

export interface SharedToast {
  variant: ToastVariant
  // Null when the toast has nobody to tell that it was closed.
  dismiss: (() => void) | null
  // How its sign and its words move while it comes out of its button.
  flightMoves: FlightMoves | null
}

export const SharedToastContext = createContext<SharedToast | null>(null)

export const SharedEdge = createContext<ToastEdge>('bottom')
