import { createContext } from 'react'

export type AvatarSize = 'md' | 'sm' | 'lg' | 'xl'

export const SharedAvatarSize = createContext<AvatarSize>('md')
