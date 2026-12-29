import type { HelpQuestion } from 'touchmade/help-screen'

// Sample answers. Write your own here, or ask your server for them.
export async function loadHelpQuestions(): Promise<HelpQuestion[]> {
  return [
    {
      id: 'delivery',
      topic: 'Orders',
      question: 'When does my order arrive?',
      answer: 'Two to four days after you ordered. You can follow it here.',
      otherWords: ['parcel', 'shipping'],
    },
    {
      id: 'return',
      topic: 'Orders',
      question: 'Can I send something back?',
      answer: 'Yes, within 30 days. We pay for the way back.',
      otherWords: ['refund', 'money'],
    },
    {
      id: 'password',
      topic: 'Your account',
      question: 'I forgot my password',
      answer: 'Press "Forgot password" when you sign in. We send you a link.',
    },
  ]
}

// Tell your own server which answers help here.
export async function rateAnswer(_questionId: string, _didHelp: boolean) {}
