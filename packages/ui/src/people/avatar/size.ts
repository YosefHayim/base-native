import { createContext } from 'react'

import type { AvatarSize } from '../people-look'

export const SharedAvatarSize = createContext<AvatarSize>('md')
