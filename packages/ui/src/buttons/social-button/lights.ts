import type { BrandIconName } from '../icons/brand-icon-registry'
import type { BrandLights } from './social-button-light'

// The colors a logo is made of, clockwise as they stand in the logo. Null for a
// logo that is only black or white.
export function readBrandLights(platform: BrandIconName): BrandLights | null {
  switch (platform) {
    case 'google':
      return ['#4285f4', '#ea4335', '#fbbc04', '#34a853']

    case 'microsoft':
      return ['#f25022', '#7fba00', '#ffb900', '#00a4ef']

    case 'slack':
      return ['#36c5f0', '#2eb67d', '#ecb22e', '#e01e5a']

    case 'figma':
      return ['#00b6ff', '#874fff', '#ff3737', '#ff7237', '#24cb71']

    case 'tiktok':
      return ['#25f4ee', '#fe2c55']

    case 'github':
      return ['#238636', '#2ea043']

    case 'gitlab':
      return ['#e24329', '#fc6d26', '#fca326']

    case 'discord':
      return ['#5865f2']

    case 'spotify':
      return ['#1db954']

    case 'facebook':
      return ['#1877f2']

    case 'dribble':
      return ['#ea4c89']

    case 'linkedin':
      return ['#0a66c2']

    case 'twitch':
      return ['#9146ff']

    case 'dropbox':
      return ['#0061ff']

    case 'reddit':
      return ['#ff4500']

    case 'amazon':
      return ['#ff9900']

    case 'line':
      return ['#06c755']

    case 'zoom':
      return ['#0b5cff']

    default:
      return null
  }
}
