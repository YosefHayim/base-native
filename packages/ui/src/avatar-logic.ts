import { theme } from './theme'

export type AvatarSize = 'default' | 'sm' | 'lg'

export function pickAvatarSize(size: AvatarSize): number {
  switch (size) {
    case 'default':
      return theme.controlHeightSmall

    case 'sm':
      return theme.controlHeightExtraSmall

    case 'lg':
      return theme.controlHeightLarge
  }
}
