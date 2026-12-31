import { createContext, type ReactNode } from 'react'

// A SkeletonGroup puts its light here. A Skeleton alone gets none, and its app
// doesn't need the code of the light.
export const SharedPlateLight = createContext<ReactNode>(null)
