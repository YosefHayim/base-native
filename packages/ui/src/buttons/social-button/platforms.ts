import type { BrandIconName } from '../../icons/brand-icon/registry'

const SOCIAL_PLATFORMS = [
  'google',
  'facebook',
  'apple',
  'twitter',
  'figma',
  'dribble',
  'github',
  'microsoft',
  'discord',
  'slack',
  'linkedin',
  'gitlab',
  'twitch',
  'spotify',
  'dropbox',
  'reddit',
  'notion',
  'amazon',
  'line',
  'tiktok',
  'zoom',
] as const satisfies readonly BrandIconName[]

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export function listSocialPlatforms(): readonly SocialPlatform[] {
  return SOCIAL_PLATFORMS
}
