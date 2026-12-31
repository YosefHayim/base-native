import { createLateParts } from '@/docs/window/late-parts'
import type { SignInTryProps } from './sign-in-try'

// The build draws all of these, and their scripts come after the part that a
// visitor needs first.
export const lateSections = createLateParts<'assistants' | 'frontSections'>(
  async function loadSections(name) {
    if (name == 'assistants') {
      const { AssistantMarquee } = await import('./assistant-marquee')

      return AssistantMarquee
    }

    const { Sections } = await import('./sections')

    return Sections
  },
)

// The first screen of the phone. It shares the logos of all brands with the row
// of assistants, so the page is only lighter when both come later.
export const firstScreens = createLateParts<'signIn', SignInTryProps>(
  async function loadSignIn() {
    const { SignInTry } = await import('./sign-in-try')

    return SignInTry
  },
)
