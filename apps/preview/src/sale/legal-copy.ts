import license from '@/copy/license.json'
import privacy from '@/copy/privacy.json'
import refunds from '@/copy/refunds.json'
import terms from '@/copy/terms.json'

// The legal sentences that stop being true on the day of the first sale, each
// beside the sentence it replaces.
export function readTermsCopy(isOnSale: boolean) {
  if (isOnSale == false) {
    return terms
  }

  const points = terms.buying.points.map(function writeForSale(point) {
    if (point.name == '20% off for subscribers') {
      return {
        ...point,
        text: 'Newsletter subscribers get a code for 20% off lifetime access by email. One code for one purchase.',
      }
    }

    return point
  })

  return {
    ...terms,
    searchDescription:
      'What you may expect from touchmade.dev: free components without an account, and lifetime access to the paid ones for one payment.',
    description:
      'The website and the components are free, and you need no account. For lifetime access to our paid templates and components you pay once, and you have {refundDays} days to change your mind.',
    buying: {
      ...terms.buying,
      line: 'These are the rules when you buy lifetime access.',
      points,
    },
  }
}

export function readRefundsCopy(isOnSale: boolean) {
  if (isOnSale == false) {
    return refunds
  }

  return {
    ...refunds,
    changed: 'Last changed on 31 December 2026',
    searchDescription:
      'Write to us within {refundDays} days and you get all your money back, without giving a reason.',
    description:
      'Write to us within {refundDays} days and you get all your money back, without giving a reason.',
    steps: { ...refunds.steps, line: 'One email is enough.' },
  }
}

export function readLicenseCopy(isOnSale: boolean) {
  if (isOnSale == false) {
    return license
  }

  return {
    ...license,
    searchDescription:
      'Use the free components anywhere, in paid work too. What lifetime access to the paid templates and components covers, and what you may not pass on.',
    description:
      'Use the free components anywhere, in paid work too. One purchase of lifetime access covers one person and as many apps as you like, but you may not pass the paid code on.',
    uses: {
      ...license.uses,
      line: 'The last column shows what you may do with paid code once you have bought lifetime access.',
    },
    booking: {
      ...license.booking,
      line: 'This counts for every paid template and paid component, also the later ones.',
    },
  }
}

export function readPrivacyCopy(isOnSale: boolean) {
  if (isOnSale == false) {
    return privacy
  }

  const points = privacy.waitingList.points.map(function writeForSale(point) {
    if (point.name == 'Why') {
      return {
        ...point,
        text: 'To write to you when you join. After that the newsletter brings new components, app templates and your code for 20% off lifetime access. If you joined the waiting list, we tell you once that you can buy lifetime access. We don’t use the address for anything else.',
      }
    }

    return point
  })

  return {
    ...privacy,
    waitingList: {
      ...privacy.waitingList,
      line: 'Only if you type your address: on the front page or at the end of a page for the newsletter. The waiting list for lifetime access takes no new addresses. Our own server keeps both lists.',
      points,
    },
  }
}

export const buyingPrivacy = {
  title: 'Buying through Polar',
  line: 'Nothing of Polar is loaded until you press the button to buy.',
  points: [
    {
      name: 'The checkout window',
      text: 'It is a page of Polar Software, Inc., shown over ours. Polar then sees your internet address and your browser, and may set cookies of its own. Without scripts, or if the window fails, the link opens Polar’s page instead.',
    },
    {
      name: 'What you type there',
      text: 'It goes to Polar, which sells you the access, takes the payment and gives you the invoice. We see your email address and your order, so that we can give you the code and help you. We never see your card number.',
    },
    {
      name: 'Your order',
      text: 'Our own server keeps the numbers Polar gave to your order, your checkout and you as a customer, with the amount, the dates and whether it was paid or given back. No email address and no card stand beside them. We keep these for as long as we need them for our accounts and for your access.',
    },
    {
      name: 'Your first name',
      text: 'Our own server keeps it for about a day, to greet you on the page you see after paying. Then it is deleted, and the database’s backups forget it within 30 days. That page keeps your checkout’s number in this browser tab until you close it.',
    },
  ],
}
