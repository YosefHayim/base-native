import { createContext } from 'react'

// In its own file, because DirectionProvider uses Entrance and Entrance needs
// to know the direction.
export const SharedDirection = createContext<'ltr' | 'rtl'>('ltr')
