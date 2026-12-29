import type { SuccessFact } from 'touchmade/success-screen'

interface GoodNews {
  title: string
  line: string
  facts: SuccessFact[]
}

// Sample words. Ask your own server here, and give back the same shape.
export async function loadGoodNews(): Promise<GoodNews> {
  return {
    title: 'It worked',
    line: 'We sent the details to your email.',
    facts: [
      { label: 'Plan', value: 'Yearly' },
      { label: 'Number', value: 'A-1042', copyable: true },
    ],
  }
}
