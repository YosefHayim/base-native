import type { LegalSection } from 'touchmade/legal-screen'

interface LegalText {
  title: string
  updatedOn: string
  sections: LegalSection[]
}

// A sample to show the screen. Put the text of your own lawyer here.
export async function loadLegalText(): Promise<LegalText> {
  return {
    title: 'Privacy',
    updatedOn: '4 January 2027',
    sections: [
      {
        id: 'keep',
        title: 'What we keep',
        short: 'Your name, your email and your orders.',
        paragraphs: [
          'We keep your name and your email, so you can sign in.',
          'We keep your orders for as long as the law asks for it.',
        ],
      },
      {
        id: 'share',
        title: 'Who sees it',
        short: 'Nobody but us and the people who deliver.',
        paragraphs: [
          'The courier gets your name and your address, and nothing else.',
        ],
      },
      {
        id: 'delete',
        title: 'How to delete it',
        short: 'You delete your account in the settings.',
        paragraphs: [
          'Open the settings and press "Delete account". Everything goes with it.',
        ],
      },
    ],
  }
}
