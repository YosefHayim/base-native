// Every English word of Touchmade, ready to translate.
//
// - Your editor marks the groups of controls you do not use. Delete them.
// - A word you leave out stays English.
// - Words under "Only heard" are read aloud by a screen reader, never shown.
import { createLanguage } from 'touchmade/language'

export const language = createLanguage({
  locale: 'en-US',
  words: {
    shared: {
      // To the screen before this one.
      back: 'Back',
      cancel: 'Cancel',
      clearSearch: 'Clear search',
      close: 'Close',
      // Shown for a moment after "Copy".
      copied: 'Copied',
      copy: 'Copy',
      // The button that ends something, not a job that is finished.
      done: 'Done',
      loading: 'Loading',
      search: 'Search',
      send: 'Send',
      today: 'Today',
      tryAgain: 'Try again',
      undo: 'Undo',
    },
    accountSwitcher: {
      add: 'Add an account',
      signIn: 'Sign in',
      signedOut: 'Signed out',
      choose: 'Choose an account',
      empty: 'No account yet',
      switchingTo(name: string) {
        return `Opening ${name}`
      },
      notSwitched(name: string) {
        return `${name} did not open. Try again.`
      },
      // Only heard, with a screen reader.
      switchAccount: 'Switch account',
      switchedTo(name: string) {
        return `You are in ${name} now`
      },
      unreadElsewhere(count: number) {
        return `${count} unread in other accounts`
      },
    },
    activityFeed: {
      earlier(count: number) {
        return `${count} earlier`
      },
      newChanges(count: number) {
        return `${count} new`
      },
      showLess: 'Show less',
      // Only heard, with a screen reader.
      unread: 'New',
    },
    addToCalendar: {
      addToCalendar: 'Add to calendar',
      // Only after your app said that the event was saved.
      added: 'Added to calendar',
      // Under the name of a calendar. Nothing is saved yet after the press.
      opensFile: 'Get a file and open it',
      opensPage: 'Save it on the next page',
      opensCalendar: 'Save it on the next screen',
      apple: 'Apple Calendar',
      google: 'Google Calendar',
      outlook: 'Outlook',
      outlookWork: 'Outlook for work',
      phoneCalendar: 'Phone calendar',
      otherCalendar: 'Other calendar',
      didNotOpen(name: string) {
        return `${name} didn't open`
      },
      noTime: 'This event has no valid time yet',
    },
    addressBook: {
      sendTo: 'Send to',
      add: 'Add an address',
      defaultAddress: 'Default',
      edit: 'Edit',
      makeDefault: 'Make default',
      remove: 'Remove',
      empty: 'No saved addresses yet',
      notRemoved: 'This address could not be removed. Try again.',
      removed(name: string) {
        return `${name} removed.`
      },
      nextDefault(name: string) {
        return `${name} is the default now.`
      },
      // Only heard, with a screen reader.
      moreFor(name: string) {
        return `More for ${name}`
      },
    },
    addressSearch: {
      address: 'Address',
      startTyping: 'Start typing your street',
      street: 'Street and number',
      apartment: 'Apartment or floor',
      city: 'City',
      state: 'State',
      zipCode: 'ZIP code',
      byHand: 'Enter it by hand',
      searchAgain: 'Search again',
      optional: 'optional',
      noMatch: 'No address found. Check the spelling, or enter it by hand.',
      failed: 'The search is not working right now.',
      // Only heard, with a screen reader.
      clear: 'Clear',
      searching: 'Searching',
      found(count: number) {
        if (count == 1) {
          return '1 address found'
        }

        return `${count} addresses found`
      },
    },
    approvalCard: {
      hold: 'Hold to approve',
      pressAgain: 'Press again',
      decline: 'Decline',
      approved: 'Approved',
      declined: 'Declined',
      expired: 'Expired',
      before: 'Before',
      after: 'After',
      lowRisk: 'Low risk',
      mediumRisk: 'Medium risk',
      highRisk: 'High risk',
      // Only heard, with a screen reader.
      hint: 'Press and hold to approve',
    },
    articleScreen: {
      minutesLeft(minutes: number) {
        return `${minutes} min left`
      },
      finished: 'Finished',
      next: 'Read next',
      // Only heard, with a screen reader.
      letterSize: 'Letter size',
      letterSizeSmall: 'Small letters',
      letterSizeNormal: 'Normal letters',
      letterSizeLarge: 'Large letters',
      letterSizeHuge: 'Huge letters',
    },
    askPermissionScreen: {
      goOn: 'Continue',
      next: 'Your phone asks next. You can change it later.',
      later: 'Not now',
      blocked: "It's off for this app. To turn it on in Settings:",
      openSettings: 'Open Settings',
      goWithout: 'Go on without it',
      failed: "Your phone didn't ask. Try again.",
    },
    audioPlayer: {
      scrubHint: 'Pull away to refine',
      finer: 'finer',
      // Only heard, with a screen reader.
      play: 'Play',
      pause: 'Pause',
      positionInRecording: 'Place in the recording',
      skipBackBy(seconds: number) {
        return `Back, ${seconds} s`
      },
      skipForwardBy(seconds: number) {
        return `Forward, ${seconds} s`
      },
      previous: 'Previous',
      next: 'Next',
      speedNow(speed: number) {
        return `Speed, ${speed}×`
      },
      chapters: 'Chapters',
      volume: 'Volume',
      mute: 'Mute',
      unmute: 'Unmute',
    },
    avatar: {
      // On the label of the person's own picture, in place of the plan. Keep them short.
      trial: 'Trial',
      unpaid: 'Unpaid',
      ended: 'Ended',
      // Only heard, with a screen reader, after the person's name.
      planOnTrial(plan: string) {
        return `${plan} trial`
      },
      planNotPaid(plan: string) {
        return `${plan}, payment failed`
      },
      planEnded(plan: string) {
        return `${plan}, ended`
      },
      planFromTeam(plan: string) {
        return `${plan}, paid by your team`
      },
    },
    barsWithLine: {
      empty: 'No numbers yet',
      // Only heard, with a screen reader.
      noNumber: 'no number',
    },
    billSplitter: {
      total: 'Total',
      even: 'Even',
      // Only heard, with a screen reader.
      moveMoneyBetween(personBefore: string, personAfter: string) {
        return `Move money between: ${personBefore}, ${personAfter}`
      },
    },
    bodyMap: {
      leftLetter: 'L',
      rightLetter: 'R',
      // Only heard, with a screen reader.
      mapName: 'Body map',
      showBack: 'Show the back',
      showFront: 'Show the front',
      notMarked: 'Not marked',
      marked: 'Marked',
      light: 'Light',
      medium: 'Medium',
      strong: 'Strong',
      areaName(areaId: string) {
        const spokenName = areaId.split('-').join(' ')
        const firstLetter = spokenName.slice(0, 1).toUpperCase()

        return `${firstLetter}${spokenName.slice(1)}`
      },
    },
    breadcrumb: {
      // Only heard, with a screen reader.
      breadcrumb: 'The way to this page',
      earlierPages(count: number) {
        if (count == 1) {
          return '1 earlier page'
        }

        return `${count} earlier pages`
      },
    },
    breathPacer: {
      in: 'In',
      holdFull: 'Hold',
      out: 'Out',
      holdEmpty: 'Hold',
      start: 'Start',
      // Only heard, with a screen reader.
      pause: 'Pause',
    },
    bubbleChoice: {
      chosenCount(count, limit) {
        return `${count} of ${limit}`
      },
      limitReached(limit) {
        return `${limit} at most`
      },
    },
    buyBar: {
      buy: 'Add to cart',
      added: 'Added',
      soldOut: 'Sold out',
      tellMe: "Tell me when it's back",
      willTell: "We'll tell you when it's back",
      failed: 'That did not work. Try again.',
      cartHasAll: 'Your cart has all you can get',
      onlyLeft(count: number) {
        return `Only ${count} left`
      },
      limit(count: number) {
        return `At most ${count} for each customer`
      },
      each(price: string) {
        return `${price} each`
      },
      // Only heard, with a screen reader.
      priceBefore(price: string) {
        return `Before ${price}`
      },
    },
    calendar: {
      // Only heard, with a screen reader.
      chooseMonth: 'Choose a month',
      chooseYear: 'Choose a year',
      backToDays: 'Back to the days',
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      previousYear: 'Previous year',
      nextYear: 'Next year',
      previousYears: 'Previous 12 years',
      nextYears: 'Next 12 years',
      days: 'Days',
      months: 'Months',
      years: 'Years',
    },
    callScreen: {
      calling: 'Calling',
      ended: 'Call ended',
      lasted(time: string) {
        return `You talked for ${time}`
      },
      mute: 'Mute',
      muted: 'Muted',
      speaker: 'Speaker',
      video: 'Video',
      flip: 'Flip',
      end: 'End',
      lost: 'Connecting again',
      lostLine: 'Stay here, it usually takes a few seconds.',
      weak: 'Your connection is weak',
      theirsWeak(name: string) {
        return `${name}'s connection is weak`
      },
      talkingWhileMuted(name: string) {
        return `${name} can't hear you`
      },
      unmute: 'Unmute',
      turnOffVideo: 'Turn off video',
      theirVideoOff(name: string) {
        return `${name}'s video is off`
      },
      callAgain: 'Call again',
      // Only heard, with a screen reader.
      makeSmall: 'Make the call small',
      makeLarge(name: string) {
        return `Back to the call with ${name}`
      },
      yourPicture: 'Your picture. Press to move it.',
      moveToCorner: 'Move to the next corner',
    },
    cameraCapture: {
      photo: 'Photo',
      video: 'Video',
      // Only heard, with a screen reader.
      modes: 'Mode',
      takePicture: 'Take a picture',
      startFilming: 'Start filming',
      stopFilming: 'Stop filming',
      zoom: 'Zoom',
      grid: 'Grid lines',
      flip: 'Turn the camera around',
      lastPicture: 'Last picture',
    },
    candleTimer: {
      // Only heard, with a screen reader.
      timerName: 'Candle timer',
      light: 'Light the candle',
      blowOut: 'Blow out the candle',
      burnedDown: 'The candle has burned down',
      lessThanAMinuteLeft: 'Less than a minute left',
      minutesLeft(minutes: number) {
        if (minutes == 1) {
          return '1 minute left'
        }

        return `${minutes} minutes left`
      },
    },
    candlestickChart: {
      open: 'Open',
      high: 'High',
      low: 'Low',
      closingPrice: 'Close',
      volume: 'Volume',
      empty: 'No prices yet',
      joinedDays(dayCount: number) {
        return `1 candle = ${dayCount} days`
      },
    },
    cardWallet: {
      putBack: 'Put back',
    },
    cartScreen: {
      title: 'Cart',
      remove: 'Remove',
      saveForLater: 'Save for later',
      moveToCart: 'Move to cart',
      removed: '{title} removed',
      soldOut: 'Sold out',
      soldOutLine: "Sold out meanwhile. It isn't in the total.",
      fewerLeft: 'Only {count} left. You had {wanted}.',
      allThereAre: "That's all there are",
      cheaperNow: '{amount} less than when you added it',
      dearerNow: '{amount} more than when you added it',
      savedTitle: 'Saved for later',
      untilFree: '{amount} more and delivery is free',
      freeNow: 'Delivery is free',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      free: 'Free',
      deliveryUnknown: 'Next step',
      total: 'Total',
      addCoupon: 'Add a coupon',
      coupon: 'Coupon code',
      applyCoupon: 'Apply',
      couponRefused: "Your coupon doesn't fit this cart any more.",
      couponUnchecked: 'Not checked yet',
      totalUnchecked: "We couldn't check your coupon, so this total isn't final.",
      checkCoupon: 'Check the coupon again',
      checkOut: 'Check out',
      nothingToBuy: 'Everything in here is sold out or saved for later.',
      failed: "That didn't work. Check your connection and try again.",
      offline: "You're offline. Your cart is safe.",
      offlineCheckout: 'You can check out as soon as you are back online.',
      emptyTitle: 'Nothing in here yet',
      emptyLine: 'What you add waits here for you.',
      shop: 'Look around',
      failedTitle: "Your cart didn't load",
      failedLine: 'Nothing in it is lost.',
      // Only heard, with a screen reader.
      cartLoading: 'Your cart is loading',
      cartLoaded: 'Your cart is here',
      less: 'One less: {title}',
      more: 'One more: {title}',
      removeCoupon: 'Remove {code}',
      removeNamed: 'Remove {title}',
      saveNamed: 'Save for later: {title}',
      moveNamed: 'Move to cart: {title}',
      undoNamed: 'Put {title} back',
    },
    cascadePicker: {
      choose: 'Choose',
      nothingChosen: 'Nothing chosen yet',
      nothingFound: 'Nothing found',
      listFailed: 'This list did not load',
    },
    categoryTree: {
      empty: 'No categories yet',
      pickedOf(pickedCount: number, count: number) {
        return `${pickedCount} of ${count}`
      },
    },
    chatInput: {
      writeAMessage: 'Write a message',
      // Only heard, with a screen reader.
      message: 'Message',
      attachFile: 'Attach a file',
      removeFile(fileName: string) {
        return `Remove ${fileName}`
      },
      stop: 'Stop',
    },
    checkEmailScreen: {
      title: 'Check your email',
      line(email: string) {
        return `We sent a link to ${email}. Open it on this phone and you’re in.`
      },
      lookFor: 'Look for this one',
      openMail: 'Open my email',
      useNewer: 'Use the newer one',
      sendAgain: 'Send it again',
      sendAgainIn(timeLeft: string) {
        return `Send again in ${timeLeft}`
      },
      sentAgain: 'A new link is on its way',
      otherEmail: 'Use another email',
      failed: 'That didn’t go through. Check your connection and try again.',
    },
    checkoutScreen: {
      title: 'Checkout',
      addAddress: 'Add an address',
      addDelivery: 'Choose a delivery',
      addPayment: 'Choose how to pay',
      addressMissing: 'Say where it goes',
      deliveryMissing: 'Say how it gets there',
      paymentMissing: 'Say how you pay',
      order: 'Your order',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      tax: 'Tax',
      taxIncluded: 'Includes tax of',
      total: 'Total',
      free: 'Free',
      deliveryUnknown: 'Not known yet',
      onePiece: '1 thing',
      pieces: '{count} things',
      pay: 'Pay {amount}',
      totalBefore: 'The total was {amount} before',
      paying: 'Paying {amount}',
      payingLine: 'This takes a few seconds.',
      unsure: 'We lost the connection while you paid',
      unsureLine:
        "We're finding out whether your payment arrived. You won't pay twice.",
      checkAgain: 'Ask again',
      notCharged: 'Your payment never arrived, and nothing was charged.',
      declined: 'Your bank said no. Nothing was charged.',
      otherPayment: 'Pay another way',
      offline: "You're offline. Your order is safe.",
      offlinePay: 'You can pay as soon as you are back online.',
      paid: 'Paid. Thank you!',
      paidLine: "You'll hear from us as soon as it is on its way.",
      orderNumber: 'Order',
      arrives: 'Arrives',
      copyOrderNumber: 'Copy the order number',
      track: 'Follow your order',
      failedTitle: "Your order didn't load",
      failedLine: 'Check your connection and try again.',
      failed: "That didn't work. Check your connection and try again.",
      // Only heard, with a screen reader.
      orderLoading: 'Your order is loading',
    },
    chipGroup: {
      more(count) {
        return `${count} more`
      },
      fewer: 'Show fewer',
      chosenCount(count, limit) {
        return `${count} of ${limit}`
      },
      limitReached(limit) {
        return `${limit} at most`
      },
    },
    codeScanner: {
      searching: 'Point the camera at a code',
      found: 'Found',
      invalid: 'This code is not valid here',
      typeCode: 'Type the code',
      // Only heard, with a screen reader.
      scannerName: 'Code scanner',
      light: 'Light',
    },
    combobox: {
      // Only heard, with a screen reader.
      showChoices: 'Show choices',
      clearChoice: 'Clear',
      removeChoice: 'Remove',
    },
    commentThread: {
      // In the empty field of a thread that has comments, and of one that has none.
      reply: 'Your answer',
      firstComment: 'Your comment',
      sendAndResolve: 'Send and resolve',
      edit: 'Edit',
      save: 'Save',
      delete: 'Delete',
      // Behind the time of a changed comment.
      edited: 'edited',
      deleted: 'This comment was deleted',
      sending: 'Sending',
      failed: 'Not sent',
      now: 'Just now',
      resolved: 'Resolved',
      reopen: 'Reopen',
      formatEarlier(count: number) {
        return `Show ${count} earlier answers`
      },
      formatCount(count: number) {
        if (count == 1) {
          return '1 comment'
        }

        return `${count} comments`
      },
      // Only heard, with a screen reader.
      resolve: 'Resolve',
    },
    compareChanges: {
      before: 'Before',
      after: 'After',
      noChanges: 'No changes',
      removedCount(count) {
        return `${count} removed`
      },
      addedCount(count) {
        return `${count} added`
      },
      // The button in place of lines that are the same in both versions.
      unchangedCount(count) {
        return `${count} lines without a change`
      },
      // Only heard, with a screen reader.
      removedLine(text) {
        return `Removed: ${text}`
      },
      addedLine(text) {
        return `Added: ${text}`
      },
    },
    confidenceText: {
      fairlySure: 'Fairly sure',
      lessSure: 'Less sure',
      aGuess: 'A guess',
      check: 'Check',
      dimWhatIsSure: 'Dim what is sure',
    },
    confirmButton: {
      yes: 'Yes',
      no: 'No',
    },
    confirmSlider: {
      pressAgain: 'Press again to confirm',
      // Only heard, with a screen reader.
      holdEnter: 'Press and hold Enter to confirm',
      doubleTap: 'Double tap to confirm',
    },
    conversationScreen: {
      // In the empty field.
      message: 'Message',
      // The reader, over a message that is answered.
      you: 'You',
      answer: 'Answer',
      answerTo(name: string) {
        return `Answer to ${name}`
      },
      answerToSelf: 'Answer to yourself',
      sending: 'Sending',
      // The message left, but nobody read it yet.
      sent: 'Sent',
      // Somebody read the message.
      read: 'Read',
      notSent: 'Not sent',
      resend: 'Try again',
      newMessages(count: number) {
        if (count == 1) {
          return '1 new message'
        }

        return `${count} new messages`
      },
      typing(names: readonly string[]) {
        const [firstName, secondName] = names

        if (names.length == 1) {
          return `${firstName} is typing`
        }

        if (names.length == 2) {
          return `${firstName} and ${secondName} are typing`
        }

        return `${names.length} people are typing`
      },
      earlier: 'Earlier messages',
      earlierFailed: "Earlier messages didn't load",
      offline: "You're offline. What you write goes out when you're back.",
      emptyTitle(name: string) {
        return `Say hello to ${name}`
      },
      emptyLine: 'Nobody wrote anything here yet.',
      failedTitle: "This conversation didn't load",
      failedLine: 'Nothing is lost. What you started to write is still here.',
      stillFailed: 'Still not working',
      // Only heard, with a screen reader.
      call: 'Call',
      videoCall: 'Video call',
      attach: 'Attach a file',
      removeFile: 'Remove',
      stopAnswer: 'Do not answer this',
      goToAnswered: 'Go to the message',
      toNewest: 'Go to the newest message',
      newestSays(name: string, text: string) {
        return `${name}: ${text}`
      },
      loadingMessages: 'Loading the conversation',
    },
    countdown: {
      // Under the figures.
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      // Right behind the figures, such as 02h 15m.
      shortDays: 'd',
      shortHours: 'h',
      shortMinutes: 'm',
      shortSeconds: 's',
      // Only heard, with a screen reader.
      countDays(count: number) {
        if (count == 1) {
          return '1 day'
        }

        return `${count} days`
      },
      countHours(count: number) {
        if (count == 1) {
          return '1 hour'
        }

        return `${count} hours`
      },
      countMinutes(count: number) {
        if (count == 1) {
          return '1 minute'
        }

        return `${count} minutes`
      },
      // The counts from above, such as "1 day, 4 hours".
      timeLeft(counts: string) {
        return `${counts} left`
      },
      lastMinute: 'Less than a minute left',
      timeIsUp: 'Time is up',
    },
    couponField: {
      couponCode: 'Coupon code',
      add: 'Add a coupon',
      apply: 'Apply',
      wrong: 'We don’t know this code. Check the letters and try again.',
      expired: 'This code has ended.',
      failed: 'The code could not be checked. Try again.',
      savings(amount: string) {
        return `You save ${amount}`
      },
      // Only heard, with a screen reader.
      checking: 'Checking the code',
      removeCode(code: string) {
        return `Remove ${code}`
      },
      codeRemoved(code: string) {
        return `${code} removed`
      },
    },
    couponWallet: {
      coupons: 'Your coupons',
      notNow: 'Can’t be used now',
      empty: 'No coupons yet',
      use: 'Use',
      inUse: 'In use',
      used: 'Already used',
      noEnd: 'No end date',
      endsToday: 'Ends today',
      until(day: string) {
        return `Until ${day}`
      },
      ended(day: string) {
        return `Ended ${day}`
      },
      startsOn(day: string) {
        return `Starts ${day}`
      },
      spendMore(amount: string) {
        return `Add ${amount} more to use it`
      },
      replaces(coupons: string) {
        return `Takes the place of ${coupons}`
      },
      // Only heard, with a screen reader.
      nowInUse(coupon: string) {
        return `${coupon} is in use`
      },
      putBack(coupon: string) {
        return `${coupon} is not in use any more`
      },
    },
    dashboardScreen: {
      toDo(count: number) {
        if (count == 1) {
          return '1 thing needs you today'
        }

        return `${count} things need you today`
      },
      nothingToDo: 'Nothing needs you today',
      nothingElse: 'Nothing else needs you today',
      allDone: "That's everything for today",
      doneTasks(count: number) {
        return `${count} done`
      },
      // The button that ticks a task off.
      finishTask: 'Done',
      // The button that opens a task.
      open: 'Open',
      late: 'Late',
      updated(time: string) {
        return `Updated at ${time}`
      },
      offline: "You're offline",
      refreshFailed: "This didn't refresh",
      partFailed(title: string | undefined) {
        if (title == null) {
          return "This part didn't load"
        }

        return `${title} didn't load`
      },
      taskFailed: "That wasn't saved. Try it once more.",
      emptyTitle: 'Nothing here yet',
      emptyLine: 'Your numbers and tasks appear as soon as there are any.',
      start: 'Start',
      // Only heard, with a screen reader.
      periods: 'Time span',
    },
    dataTable: {
      filter: 'Filter',
      clearFilters: 'Clear filters',
      // Between a heading and what it is filtered by, such as Amount from 500.
      contains: 'contains',
      is: 'is',
      atLeast: 'from',
      atMost: 'up to',
      fromDay: 'from',
      byDay: 'by',
      span(from: string, to: string) {
        return `${from} to ${to}`
      },
      oneOf(choices: readonly string[]) {
        const lastChoice = choices.at(-1) ?? ''

        if (choices.length < 2) {
          return lastChoice
        }

        const firstChoices = choices.slice(0, -1).join(', ')

        return `${firstChoices} or ${lastChoice}`
      },
      // Buttons that turn a chosen day into the first or the last one.
      fromDayInstead: 'From this day on',
      byDayInstead: 'By this day',
      // Over the two fields for the least and the most.
      from: 'From',
      to: 'To',
      columns: 'Columns',
      hideColumn: 'Hide column',
      narrower: 'Narrower',
      wider: 'Wider',
      selectMatching(count: string) {
        return `Select all ${count}`
      },
      selected(count: string) {
        return `${count} selected`
      },
      notShown(count: string) {
        return `${count} hidden by filters`
      },
      notOnThisPage(count: string) {
        return `${count} not on this page`
      },
      rows(count: string) {
        if (count == '1') {
          return '1 row'
        }

        return `${count} rows`
      },
      range(from: string, to: string, count: string) {
        return `${from}–${to} of ${count}`
      },
      loadingMore: 'Loading more',
      errorTitle: 'The rows did not arrive',
      errorDescription: 'Check your connection and try again.',
      oldRows: 'The new rows did not arrive',
      emptyTitle: 'Nothing here yet',
      emptyDescription: 'New rows appear here.',
      noMatchTitle: 'No match',
      noMatchDescription: 'No row fits the search and filters.',
      // Only heard, with a screen reader.
      removeFilter(heading: string) {
        return `Remove the filter on ${heading}`
      },
      columnOptions(heading: string) {
        return `Options for ${heading}`
      },
      selectShown: 'Select all rows on this page',
      selectRow: 'Select',
      clearSelection: 'Clear selection',
      ascending: 'Ascending',
      descending: 'Descending',
      previousPage: 'Previous page',
      nextPage: 'Next page',
    },
    datePicker: {
      openCalendar: 'Open calendar',
      placeholder: 'Pick a day',
      timeLabel: 'Time',
      startCaption: 'Start',
      endCaption: 'End',
      emptyDay: 'No day yet',
      lastSevenDays: 'Last 7 days',
      lastThirtyDays: 'Last 30 days',
      // Only heard, with a screen reader: "Chosen preset, None".
      presetCaption: 'Chosen preset',
      noPreset: 'None',
    },
    dayAgenda: {
      add: 'New event',
      // Only heard, with a screen reader.
      keyboardHint: 'The arrow keys move it. With Shift they change its length.',
      end: 'End',
      moveEarlier: 'Move earlier',
      moveLater: 'Move later',
      shorten: 'Make shorter',
      lengthen: 'Make longer',
    },
    dayRing: {
      from: 'From',
      to: 'To',
      lengthMinutes: function writeMinutes(minutes: number) {
        return `${minutes} min`
      },
      lengthHours: function writeHours(hours: number) {
        return `${hours} h`
      },
      lengthHoursAndMinutes: function writeBoth(hours: number, minutes: string) {
        return `${hours} h ${minutes}`
      },
    },
    deepCarousel: {
      position(cardNumber, count) {
        return `${cardNumber} of ${count}`
      },
      // Only heard, with a screen reader.
      previous: 'Previous card',
      next: 'Next card',
    },
    deleteAccountScreen: {
      title: 'Delete your account',
      line: 'This goes with it, for you and for everyone you shared it with.',
      export: 'Take a copy with you',
      exportLine: 'We email you everything as one file',
      why: 'What made you decide?',
      whyNote: 'You don’t have to answer.',
      hold: 'Hold to delete',
      keepHolding: 'Keep holding to delete',
      pressAgain: 'Press again to delete',
      failed: 'Nothing was deleted. Check your connection and try again.',
      deletedTitle: 'Your account is deleted',
      deletedLine: 'Everything is gone, and we won’t email you again.',
      deletedUntilLine: function writeUntil(date: string) {
        return `Changed your mind? Sign in before ${date} and all of it comes back. After that it’s gone for good.`
      },
    },
    detailList: {
      notSet: 'Not set',
    },
    developingPhoto: {
      developed: 'The picture is ready',
      failed: 'The picture didn’t come through',
      // Only heard, with a screen reader.
      shake: 'Shake the print',
      developing: function writeDeveloping(percent: number) {
        return `Still developing, ${percent} percent`
      },
    },
    dictationButton: {
      // Only heard, with a screen reader.
      dictate: 'Dictate',
      stopDictating: 'Stop dictating',
      listening: 'Listening',
    },
    documentViewer: {
      noHits: 'Not found',
      failed: 'The document did not open',
      formatHit: function formatHit(hitNumber: number, hitCount: number) {
        return `${hitNumber} of ${hitCount}`
      },
      formatPage: function formatPage(pageNumber: number, pageCount: number) {
        return `Page ${pageNumber} of ${pageCount}`
      },
      // Only heard, with a screen reader.
      page: 'Page',
      closeSearch: 'Close search',
      previousHit: 'Previous hit',
      nextHit: 'Next hit',
      searching: 'Searching',
      zoomIn: 'Larger',
      zoomOut: 'Smaller',
      zoomBack: 'Fit the width',
      showPages: 'Show small pages',
      hidePages: 'Hide small pages',
      openingDocument: 'Opening the document',
    },
    dotGlobe: {
      // The button that opens the list of all places.
      allPlaces(count: number, shownCount: string) {
        if (count == 1) {
          return '1 place'
        }

        return `${shownCount} places`
      },
      showMore: 'Show more',
      // Only heard, with a screen reader.
      globe: 'Globe, turn it with the arrow keys',
      pause: 'Stop the globe',
      play: 'Turn the globe',
    },
    doubleTapLike: {
      // Only heard, with a screen reader.
      like: 'Like',
      unlike: 'Unlike',
    },
    downloadList: {
      empty: 'No downloads yet',
      emptyNote: 'What you download stays here, also without internet.',
      downloadingCount: function countDownloading(count: number) {
        return `${count} downloading`
      },
      waitingCount: function countWaiting(count: number) {
        return `${count} waiting`
      },
      pausedCount: function countPaused(count: number) {
        return `${count} paused`
      },
      problemCount: function countProblems(count: number) {
        return `${count} not on this phone`
      },
      allDone: function countDone(count: number) {
        if (count == 1) {
          return '1 on this phone'
        }

        return `All ${count} on this phone`
      },
      pauseAll: 'Pause all',
      continueAll: 'Continue all',
      showMore: 'Show more',
      waiting: 'Waiting',
      paused: 'Paused',
      noConnection: 'Waits for a connection',
      noWifi: 'Waits for Wi-Fi',
      pausedByPhone: 'Paused by the phone',
      failed: 'Not downloaded',
      connectionLost: 'The connection was lost',
      noSpace: 'Not enough space on this phone',
      goneOnline: 'No longer available',
      missing: 'The file is no longer on this phone',
      amountOf: function writeAmount(received: string, total: string) {
        return `${received} of ${total}`
      },
      amountSoFar: function writeAmountSoFar(received: string) {
        return `${received} so far`
      },
      used: function writeUsed(amount: string) {
        return `${amount} used`
      },
      toCome: function writeToCome(amount: string) {
        return `${amount} to come`
      },
      // When a file doesn't say its size.
      moreToCome: function writeMoreToCome(amount: string) {
        return `More than ${amount} to come`
      },
      // When none of them does.
      unknownToCome: 'More to come',
      free: function writeFree(amount: string) {
        return `${amount} free`
      },
      tooLittleSpace: function writeTooLittle(amount: string) {
        return `Make room for ${amount} more`
      },
      // Only heard, with a screen reader.
      pause: 'Pause',
      continue: 'Continue',
      open: 'Open',
      remove: 'Remove',
    },
    dropToAdd: {
      hint: 'Drag the plus to where it belongs',
      placeHint: 'Above which row?',
      empty: 'Nothing here yet',
      // Only heard, with a screen reader.
      add: 'Add a row',
      addHere: 'Press again to add it here',
      moveUp: 'One place up',
      moveDown: 'One place down',
      notAdded: 'Nothing added',
      describePlace({ position, count }) {
        return `Place ${position} of ${count}`
      },
      describeAdded({ position, count }) {
        return `Added at place ${position} of ${count}`
      },
    },
    editProfileScreen: {
      title: 'Edit profile',
      line: 'This is what others see',
      choosePicture: 'Change photo',
      name: 'Name',
      userName: 'User name',
      userNameFree: '{userName} is yours if you want it',
      userNameTaken: '{userName} is taken',
      freeIdeas: 'Still free',
      about: 'About you',
      aboutExample: 'What would you tell someone you just met?',
      lettersLeft: '{count} left',
      lettersTooMany: '{count} too many',
      save: 'Save',
      unsaved: "You haven't saved your changes",
      leave: 'Leave without saving',
      nameMissing: 'Type your name',
      userNameShort: 'Use at least 3 letters or numbers',
      aboutTooLong: 'Make this a little shorter',
      failed: "We couldn't save that. Check your connection and try again.",
    },
    editableText: {
      refused: 'That could not be saved. Please try again.',
      // Only heard, with a screen reader.
      saving: 'Saving',
      saved: 'Saved',
    },
    emailCodeScreen: {
      title: 'Enter the code',
      line: function writeLine(email: string) {
        return `We sent it to ${email}`
      },
      code: 'Code from the email',
      check: 'Continue',
      right: 'That’s right',
      sendAgain: 'Send a new code',
      sendAgainIn: function writeSendAgainIn(timeLeft: string) {
        return `New code in ${timeLeft}`
      },
      sentAgain: 'A new code is on its way',
      otherEmail: 'Use another email',
      codeIncomplete: 'The code isn’t complete yet',
      failed: 'That didn’t go through. Check your connection and try again.',
    },
    emojiPicker: {
      searchEmoji: 'Search emoji',
      noEmojiFound: 'No emoji found',
      recent: 'Recently used',
      smileys: 'Smileys',
      people: 'People',
      animals: 'Animals and nature',
      food: 'Food and drink',
      activities: 'Activities',
      travel: 'Travel and places',
      objects: 'Objects',
      symbols: 'Symbols',
      // Only heard, with a screen reader.
      skinTone: 'Skin tone',
      defaultTone: 'Default',
      lightTone: 'Light',
      mediumLightTone: 'Medium light',
      mediumTone: 'Medium',
      mediumDarkTone: 'Medium dark',
      darkTone: 'Dark',
    },
    envelope: {
      putBack: 'Put it back',
      // Only heard, with a screen reader.
      open: 'Open the letter',
    },
    eventCalendar: {
      month: 'Month',
      week: 'Week',
      day: 'Day',
      allDay: 'All day',
      more: function writeMore(count: number) {
        return `${count} more`
      },
      nothing: 'Nothing planned',
      add: 'New event',
      // Only heard, with a screen reader.
      end: 'End',
      keyboardHint: 'The arrow keys move it. With Shift they change its length.',
      previous: 'Back',
      next: 'Forward',
      events: function writeEventCount(count: number) {
        if (count == 1) {
          return '1 event'
        }

        return `${count} events`
      },
      moveEarlier: 'Move earlier',
      moveLater: 'Move later',
      moveDayBefore: 'Move to the day before',
      moveDayAfter: 'Move to the day after',
      shorten: 'Make shorter',
      lengthen: 'Make longer',
    },
    featureTour: {
      next: 'Next',
      skip: 'Skip',
      progress: function writeProgress(stepNumber: number, stepCount: number) {
        return `${stepNumber} of ${stepCount}`
      },
    },
    feedbackScreen: {
      title: 'How is it going?',
      line: 'Your answer goes straight to the people who make this app.',
      mood: 'How it is going',
      moods: ['Awful', 'Not good', 'Okay', 'Good', 'Great'],
      askUnhappy: 'What went wrong?',
      askSoSo: 'What would make it better?',
      askHappy: 'What do you like most?',
      messageExample: 'A few words are enough',
      sendToTeam: 'Send to the team',
      reviewInStore: 'Write a review in the store',
      answerMissing: 'Move the face or write a few words',
      messageTooLong: function writeTooLong(maxLength: number) {
        return `Make it shorter, up to ${maxLength} letters`
      },
      failed: 'It wasn’t sent. Check your connection and try again.',
      sentTitle: 'Thank you, we got it',
      sentLine: 'Someone on our team reads every message.',
    },
    fileBrowser: {
      top: 'Files',
      orderBy: 'Order by',
      byName: 'Name',
      byDate: 'Date',
      bySize: 'Size',
      uploading: 'Uploading',
      uploadFailed: 'Not uploaded',
      emptyTitle: 'Nothing in here yet',
      emptyNote: 'What you upload now lands in this folder.',
      failedTitle: 'This folder did not open',
      more: 'Show more',
      formatItems: function formatItems(count: number) {
        switch (count) {
          case 0:
            return 'Empty'

          case 1:
            return '1 item'

          default:
            return `${count} items`
        }
      },
      formatChosen: function formatChosen(count: number) {
        return `${count} chosen`
      },
      // Only heard, with a screen reader.
      upload: 'Upload',
      choose: 'Choose files',
      stopChoosing: 'Stop choosing',
      showList: 'Show as a list',
      showGrid: 'Show as pictures',
    },
    fileUpload: {
      addFile: 'Add a file',
      uploading: 'Uploading',
      // The file has arrived.
      complete: 'Complete',
      failed: 'Failed',
      // Only heard, with a screen reader.
      removeFile: function writeRemoveFile(fileName: string) {
        return `Remove ${fileName}`
      },
    },
    filterBar: {
      addFilter: 'Add a filter',
      remove: 'Remove',
      clear: 'Clear',
      // Between the last two choices, such as "Travel or Food".
      or(earlier, last) {
        return `${earlier} or ${last}`
      },
    },
    flashcards: {
      showAnswer: 'Show answer',
      // The two answers of a person who learns: not yet, and yes.
      again: 'Again',
      knewIt: 'Knew it',
      known(known: number, total: number) {
        return `${known} of ${total} known`
      },
      missed(times: number) {
        if (times == 1) {
          return 'Missed once'
        }

        return `Missed ${times} times`
      },
      finished(total: number) {
        if (total == 1) {
          return 'You know this card'
        }

        return `You know all ${total} cards`
      },
      knownAtOnce(count: number) {
        return `${count} at the first try`
      },
      practiceHard(count: number) {
        if (count == 1) {
          return 'Practice it again'
        }

        return `Practice ${count} again`
      },
      startOver: 'Start over',
      // Only heard, with a screen reader.
      deck: 'Flashcards',
      showQuestion: 'Show the question',
    },
    flipCard: {
      // Only heard, with a screen reader.
      showBack: 'Show the back',
      showFront: 'Show the front',
    },
    floatingBubble: {
      // Only heard, with a screen reader.
      otherSide: 'Move to the other side',
      higher: 'Move up',
      lower: 'Move down',
      removeBubble: 'Remove',
    },
    floatingToolbar: {
      // Only heard, with a screen reader.
      tools: 'Tools',
      showTools: 'Show tools',
      moreTools: 'More tools',
      fewerTools: 'Fewer tools',
    },
    floorPlan: {
      busy: 'Busy',
      closed: 'Closed',
      // Only heard, with a screen reader.
      floorPlan: 'Floor plan',
      chosen: 'Chosen',
      light: function writeLight(level: number) {
        return `light ${Math.round(level * 100)}%`
      },
    },
    flyingComments: {
      pause: 'Pause',
      goOn: 'Go on',
      showList: 'Show as a list',
      // From the list back to the comments that fly over the picture.
      showFlying: 'Let them fly',
      noComments: 'No comments yet',
      // Only heard, with a screen reader: the name of the list.
      comments: 'Comments',
    },
    flyingProgress: {
      running(count: number) {
        return `${count} in progress`
      },
      percent(percent: number) {
        return `${percent}%`
      },
      ready(count: number) {
        return `${count} ready`
      },
      failed(count: number) {
        return `${count} failed`
      },
      tryAgainHint: 'Tries what failed again',
      jobReady(name: string) {
        return `${name} is ready`
      },
      jobFailed(name: string) {
        return `${name} failed`
      },
    },
    forgotPasswordScreen: {
      title: 'Forgot your password?',
      line: 'Type your email and we’ll send you a link to choose a new one.',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      didYouMean: 'Did you mean',
      sendLink: 'Send the link',
      sentTitle: 'Check your email',
      // Never say whether an account exists. That tells a stranger who uses the app.
      sentLine: function writeSentLine(email: string) {
        return `If there is an account for ${email}, a link is on its way. It can take a minute, and it may be in your spam folder.`
      },
      sendAgain: 'Send it again',
      sendAgainIn: function writeSendAgainIn(timeLeft: string) {
        return `Send again in ${timeLeft}`
      },
      sentAgain: 'Sent once more',
      otherEmail: 'Use another email',
      backToSignIn: 'Back to sign in',
      emailMissing: 'Type your email first',
      emailIncomplete: 'This email isn’t complete, like name@example.com',
      failed: 'That didn’t go through. Check your connection and try again.',
    },
    frozenCard: {
      freeze: 'Freeze card',
      thaw: 'Unfreeze card',
      // Only heard, with a screen reader.
      frozen: 'Frozen',
      thawed: 'No longer frozen',
    },
    funnelChart: {
      ofEveryone: 'of everyone',
      ofStepBefore: 'of the step before',
      leftBeforeThis: 'left before this',
      biggestDrop: 'Biggest drop',
    },
    giftCard: {
      giftCard: 'Gift card',
      open: 'Open',
      scratchForCode: 'Scratch here',
      showCode: 'Show code',
      empty: 'Nothing left',
      forName(name: string) {
        return `For ${name}`
      },
      fromName(name: string) {
        return `From ${name}`
      },
      leftOf(amount: string) {
        return `left of ${amount}`
      },
      until(day: string) {
        return `Until ${day}`
      },
      ended(day: string) {
        return `Ended ${day}`
      },
    },
    goalBar: {
      now: 'Now',
      goal: 'Goal',
      left: 'To go',
      over: 'Over the goal',
      earlier: 'Earlier',
      noGoal: 'No goal yet',
      empty: 'No goals yet',
    },
    gradientPicker: {
      canAdd: 'Press the thread to add',
      canRemove: 'Pull a bead off to remove',
      letGo: 'Let go to remove it',
      twoStay: 'Two beads have to stay',
      // Only heard, with a screen reader.
      add: 'Add a bead',
      bead: 'Bead {number}',
      remove: 'Remove',
      turn: 'Turn the gradient',
      round: 'Round, from the middle',
    },
    groupedBars: {
      empty: 'Nothing to show yet',
      // Only heard, with a screen reader.
      span: 'Shown part',
      spanStart: 'Start of the shown part',
      spanEnd: 'End of the shown part',
    },
    guestPicker: {
      adults: 'Adults',
      children: 'Children',
      rooms: 'Rooms',
      // These lines are short, so that they fit beside the buttons on a small phone.
      adultAge(age: number) {
        return `${age} or older`
      },
      childAge(age: number) {
        return `Up to ${age} years old`
      },
      roomSize(guests: number) {
        if (guests == 1) {
          return '1 guest in each'
        }

        return `Up to ${guests} in each`
      },
      roomNeedsAdult: 'Adult in every room',
      // Under the rooms, when there can't be fewer.
      neededRooms(guests: number) {
        return `Needed for ${guests} guests`
      },
      mostGuests(guests: number) {
        if (guests == 1) {
          return '1 guest at most'
        }

        return `${guests} guests at most`
      },
      mostChildren(children: number) {
        if (children == 1) {
          return '1 child at most'
        }

        return `${children} children at most`
      },
      mostRooms(rooms: number) {
        return `${rooms} rooms at most`
      },
      ageOfChild(child: number) {
        return `Age of child ${child}`
      },
      chooseAge: 'Choose',
      yearsOld(age: number) {
        if (age == 0) {
          return 'Under 1'
        }

        return String(age)
      },
      // For a button that opens the picker. Null leaves the rooms out.
      summary(adults: number, children: number, rooms: number | null) {
        const parts = [`${adults} adults`]

        if (adults == 1) {
          parts[0] = '1 adult'
        }

        if (children == 1) {
          parts.push('1 child')
        }

        if (children > 1) {
          parts.push(`${children} children`)
        }

        if (rooms == 1) {
          parts.push('1 room')
        }

        if (rooms != null && rooms > 1) {
          parts.push(`${rooms} rooms`)
        }

        return parts.join(', ')
      },
      // Only heard, with a screen reader.
      removeAdult: 'One adult fewer',
      addAdult: 'One more adult',
      removeChild: 'One child fewer',
      addChild: 'One more child',
      removeRoom: 'One room fewer',
      addRoom: 'One more room',
    },
    habitGarden: {
      days: function writeDays(count: number) {
        if (count == 1) {
          return '1 day'
        }

        return `${count} days`
      },
      // Only heard, with a screen reader.
      missedDays: function writeMissedDays(count: number) {
        if (count == 1) {
          return '1 day missed'
        }

        return `${count} days missed`
      },
      seed: 'a seed',
      sprout: 'sprouting',
      leaf: 'in leaf',
      bud: 'in bud',
      flower: 'in flower',
    },
    headerNavigation: {
      menu: 'Menu',
      // Only heard, with a screen reader.
      closeMenu: 'Close menu',
      currentSection: 'Current section',
    },
    heatMap: {
      noData: 'No data',
    },
    helpScreen: {
      title: 'How can we help?',
      answers: function writeAnswers(count: number) {
        if (count == 1) {
          return '1 answer'
        }

        return `${count} answers`
      },
      noAnswers: function writeNoAnswers(search: string) {
        return `Nothing about “${search}” yet`
      },
      noAnswersLine: 'Try another word, or ask us. A person reads every message.',
      didItHelp: 'Did this help?',
      yes: 'Yes',
      no: 'No',
      helped: 'Good to hear',
      didNotHelp: "Then write to us, and we'll look at it together",
      contact: 'Write to us',
      passOnSearch: function writeSearch(search: string) {
        return `We'll see that you looked for “${search}”`
      },
      passOnAnswers: function writeAnswersRead(count: number) {
        if (count == 1) {
          return "We'll see which answer you read"
        }

        return `We'll see which ${count} answers you read`
      },
      passOnBoth: function writeBoth(search: string, count: number) {
        if (count == 1) {
          return `We'll see “${search}” and the answer you read`
        }

        return `We'll see “${search}” and the ${count} answers you read`
      },
    },
    hundredSquares: {
      eachSquare: 'Each square is 1%',
      tooSmall: 'Too small for a square',
      belowZero: 'Below zero, so not part of the whole',
      empty: 'Nothing to share yet',
      others(count: number) {
        return `${count} others`
      },
      // Only heard, with a screen reader.
      squares(count: number) {
        if (count == 1) {
          return '1 square'
        }

        return `${count} squares`
      },
    },
    identityCheckScreen: {
      title: 'Check that it’s you',
      purpose: 'What your pictures are for',
      seenBy: 'Who sees them',
      keptUntil: 'How long they’re kept',
      privacy: 'Read the privacy policy',
      start: 'Continue',
      document: 'What do you have with you?',
      documentLine: 'It has to be the real one, not a copy or a screen',
      takeFront: 'The front',
      takeFrontLine: 'Fit all four corners into the frame',
      takeBack: 'Now the back',
      takeBackLine: 'Turn it over and fit it in again',
      takePage: 'The page with your photo',
      takePageLine: 'Fit the whole page into the frame',
      takeFace: 'Now your face',
      takeFaceLine: 'Look straight ahead, without glasses or a cap',
      takePicture: 'Take the picture',
      checkDocument: 'Can you read every word?',
      checkDocumentLine: 'Nothing cut off, no bright spots',
      checkFace: 'Is your face clear?',
      checkFaceLine: 'In the light, with nothing in front of it',
      usePicture: 'Use this picture',
      takeAgain: 'Take it again',
      cameraFailed: 'The camera didn’t answer. Try again.',
      blocked: 'The camera is off for this app',
      blockedLine: 'Turn it on in Settings and come back here',
      openSettings: 'Open Settings',
      front: 'Front',
      backSide: 'Back',
      page: 'Photo page',
      face: 'Your face',
      ready: 'Ready to send',
      readyLine: 'Look once more. Press a picture to take it again.',
      sendPictures: function writeSend(pictureCount: number) {
        if (pictureCount == 1) {
          return 'Send 1 picture'
        }

        return `Send ${pictureCount} pictures`
      },
      sending: 'Sending your pictures',
      sendingLine: 'Keep the app open for a moment',
      sendingFailed:
        'That didn’t go through. Check your connection and try again, your pictures are still here.',
      waiting: 'Your pictures are being checked',
      accepted: 'It’s you',
      goOn: 'Continue',
      rejected: function writeRejected(pictureCount: number) {
        if (pictureCount == 1) {
          return 'One picture is needed again'
        }

        return `${pictureCount} pictures are needed again`
      },
      takeAllAgain: 'Take them again',
      otherDocument: 'Another document is needed',
      chooseDocument: 'Choose another document',
      refused: 'We couldn’t check who you are',
      help: 'Get help',
    },
    imageCropper: {
      // Only heard, with a screen reader.
      photo: 'Photo in the frame',
      hint: 'Arrow keys move the photo, plus and minus bring it closer',
      zoom: 'Closer',
      turn: 'Straighten',
      quarterTurn: 'Turn a quarter',
      reset: 'Start over',
      moveLeft: 'Move left',
      moveRight: 'Move right',
      moveUp: 'Move up',
      moveDown: 'Move down',
    },
    imagePicker: {
      choose: 'Choose a photo',
      light: 'Light',
      contrast: 'Contrast',
      color: 'Color',
      warmth: 'Warmth',
      pickTool: 'Pick what to change',
      pickBand: 'Press what looks right',
      fineTune: 'Slide on the photo to tune',
      original: 'The photo as it was',
      failed: "This photo didn't load",
      // Only heard, with a screen reader.
      chooseAnother: 'Choose another photo',
      showOriginal: 'Show the photo as it was',
    },
    imageViewer: {
      // Stands between two numbers, such as "1 of 3".
      joinWord: 'of',
      // Stands behind a number, such as "2×".
      zoomMark: '×',
      // Only heard, with a screen reader.
      earlier: 'Previous',
      later: 'Next',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
    },
    inboxScreen: {
      title: 'Messages',
      compose: 'New message',
      unread: function writeUnread(count: number) {
        return `Unread ${count}`
      },
      waitedLongest: function writeWaitedLongest(name: string) {
        return `${name} has waited longest`
      },
      allRead: "You're all caught up",
      you: 'You:',
      draft: 'Draft',
      notSent: 'Not sent',
      typing: function writeTyping(names: readonly string[]) {
        const [firstName, secondName] = names

        if (names.length == 1) {
          return `${firstName} is typing`
        }

        if (names.length == 2) {
          return `${firstName} and ${secondName} are typing`
        }

        return `${names.length} people are typing`
      },
      markRead: 'Read',
      markUnread: 'Unread',
      pin: 'Pin',
      unpin: 'Unpin',
      archive: 'Archive',
      archived: function writeArchived(name: string) {
        return `${name} is archived`
      },
      loadingMessages: 'Loading your messages',
      offline: "You're offline. New messages come when you're back.",
      emptyTitle: 'No messages yet',
      emptyLine: 'Write to someone and it starts here.',
      nothingFound: function writeNothingFound(search: string) {
        return `Nothing about “${search}”`
      },
      nothingFoundLine: 'Try a name, or a word from the last message.',
      allReadTitle: "You're all caught up",
      allReadLine: 'Nobody is waiting for an answer.',
      showAll: 'Show everything',
      failedTitle: "Your messages didn't load",
      failedLine: 'They are safe. Only the way here is broken.',
      stillFailed: 'Still not working',
      // Only heard, with a screen reader.
      unreadMessages: function writeUnreadMessages(count: number) {
        if (count == 1) {
          return '1 unread message'
        }

        return `${count} unread messages`
      },
      more: function writeMore(name: string) {
        return `More for ${name}`
      },
    },
    incomingCallScreen: {
      voiceCall: 'Incoming call',
      videoCall: 'Incoming video call',
      accept: 'Accept',
      decline: 'Decline',
      withoutVideo: 'Without video',
      answerWithMessage: 'Message',
      silence: 'Silence',
      silenced: function writeSilenced(name: string) {
        return `Quiet now. For ${name} it still rings.`
      },
      replyTitle: function writeReplyTitle(name: string) {
        return `Decline and write to ${name}`
      },
      replies: [
        "Can't talk right now",
        "I'll call you in 10 minutes",
        'Is it urgent?',
      ],
      ownReply: 'Your own words',
      backToCall: 'Back to the call',
      replySent: function writeReplySent(name: string) {
        return `Sent to ${name}`
      },
      connecting: 'Connecting',
      missed: 'Missed call',
      callBack: 'Call back',
      failed: "The call didn't connect. Try once more.",
    },
    indexBar: {
      // Only heard, with a screen reader.
      letters: 'Letters',
    },
    inlineCta: {
      failed: "That didn't work",
      notNow: 'Not now',
    },
    intervalTimer: {
      prepare: 'Get ready',
      work: 'Work',
      rest: 'Rest',
      round(round: number, rounds: number) {
        return `Round ${round} of ${rounds}`
      },
      rounds(rounds: number) {
        if (rounds == 1) {
          return '1 round'
        }

        return `${rounds} rounds`
      },
      // Before the name of the step that follows.
      next: 'Next',
      // In the place of the next step, while there is none.
      lastOne: 'Last one',
      paused: 'Paused',
      timeLeft(time: string) {
        return `${time} left`
      },
      startOver: 'Start over',
      // Only heard, with a screen reader.
      timer: 'Interval timer',
      start: 'Start',
      pause: 'Pause',
      goOn: 'Continue',
      skipForward: 'Skip to the next step',
      skipBack: 'Back to the start of this step',
      seconds(seconds: number) {
        if (seconds == 1) {
          return '1 second'
        }

        return `${seconds} seconds`
      },
    },
    inviteScreen: {
      title: 'Invite your friends',
      line: 'Send them your link. They’ll land right next to you.',
      joinedLine: function writeWhoCame(names: readonly string[]) {
        const [firstName, secondName, thirdName] = names
        const otherCount = names.length - 2

        if (secondName == null) {
          return `${firstName} is here because of you.`
        }

        if (thirdName == null) {
          return `${firstName} and ${secondName} are here because of you.`
        }

        if (otherCount == 1) {
          return `${firstName}, ${secondName} and ${thirdName} are here because of you.`
        }

        return `${firstName}, ${secondName} and ${otherCount} more are here because of you.`
      },
      link: 'Your link',
      code: 'Or say the code',
      share: 'Share my link',
      friends: 'Friends you invited',
      waiting: 'Not here yet',
      joined: 'Joined',
      failed: 'We couldn’t share it. Copy the link instead.',
      // Only heard, with a screen reader.
      copyLink: 'Copy the link',
      copyCode: 'Copy the code',
    },
    journeyLine: {
      passed: function writePassed(passed: number, total: number) {
        return `${passed} of ${total}`
      },
      delay: function writeDelay(delayMinutes: number) {
        if (delayMinutes == 0) {
          return 'on time'
        }

        const minutes = Math.abs(delayMinutes)
        let unit = 'minutes'

        if (minutes == 1) {
          unit = 'minute'
        }

        if (delayMinutes < 0) {
          return `${minutes} ${unit} early`
        }

        return `${minutes} ${unit} late`
      },
      next: 'Next',
      arrived: 'Arrived',
      skipped: 'Skipped',
      // Only heard, with a screen reader.
      journey: 'Journey',
      spokenStatus: function writeSpokenStatus(status: {
        passed: string
        heading: string
        stop: string
        time: string
        delay: string
      }) {
        const { passed, heading, stop, time, delay } = status

        return `${passed}, ${heading.toLowerCase()} ${stop}, ${time}, ${delay}`
      },
    },
    kanbanBoard: {
      fullColumn: 'Full',
      emptyColumn: 'Nothing here',
      moveUp: 'Move up',
      moveDown: 'Move down',
      moveToColumn(columnLabel: string) {
        return `Move to ${columnLabel}`
      },
      // Only heard, with a screen reader.
      moveCard(cardLabel: string) {
        return `Move ${cardLabel}`
      },
      keyboardHint:
        'Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
      touchHint: 'Hold and drag, or use the actions to move it',
      cardPlace({ label, columnLabel, position, count }) {
        return `${label}, ${columnLabel}, ${position} of ${count}`
      },
      cardPickedUp({ label, columnLabel, position, count }) {
        return `Picked up ${label}, ${columnLabel}, ${position} of ${count}`
      },
      cardMoved({ columnLabel, position, count }) {
        return `Moved to ${columnLabel}, ${position} of ${count}`
      },
      cardPutDown({ label, columnLabel, position, count }) {
        return `Put down ${label}, ${columnLabel}, ${position} of ${count}`
      },
      cardReturned({ label, columnLabel, position, count }) {
        return `${label} is back in ${columnLabel}, ${position} of ${count}`
      },
    },
    keyboardForm: {
      // Only heard, with a screen reader.
      previousField: 'Previous field',
      nextField: 'Next field',
    },
    languagePicker: {
      title: 'Choose your language',
      phoneLanguage: 'Language of this phone',
      allLanguages: 'All languages',
      searchLanguages: 'Search languages',
      nothingFound: 'No language found for “{typed}”',
      // Only for a language that comes without its own word for it.
      goOn: 'Continue',
      leftToRight: 'Written from left to right',
      rightToLeft: 'Written from right to left',
    },
    leaderboard: {
      you: 'You',
      // Only heard, with a screen reader.
      player({ rank, name, points }) {
        return `${rank}, ${name}, ${points} points`
      },
      playerWhoWentUp({ rank, name, points, places }) {
        return `${rank}, ${name}, ${points} points, up ${places}`
      },
      playerWhoWentDown({ rank, name, points, places }) {
        return `${rank}, ${name}, ${points} points, down ${places}`
      },
    },
    legalScreen: {
      contents: 'Contents',
      updated(updatedOn: string) {
        return `Updated ${updatedOn}`
      },
      shortVersion: 'In short',
      fullText: 'Full text',
      minutes(minutes: number) {
        return `${minutes} min`
      },
      whatCounts:
        'Every part starts with what it means in plain words. The text below it is what counts.',
      whatCountsInShort:
        'This is only a summary, and the full text is what counts. Press a part to read all of it.',
      changed: 'Changed',
      ask: 'Ask us about this',
      accept: 'I agree',
      failed: "We couldn't save that. Check your connection and try again.",
      // Only heard, with a screen reader.
      closeContents: 'Close contents',
    },
    lessonPath: {
      start: 'Start',
      // Only heard, with a screen reader.
      doneStep(stepName: string) {
        return `${stepName}, done`
      },
      nextStep(stepName: string) {
        return `${stepName}, next`
      },
      lockedStep(stepName: string) {
        return `${stepName}, locked`
      },
    },
    linkPreview: {
      // Only heard, with a screen reader.
      removePreview: 'Remove the preview',
      loadingPreview: 'Loading the preview',
    },
    listFooter: {
      loadMore: 'Load more',
      loadingFailed: 'Could not load more.',
      endReached: 'You have seen everything',
      // Only heard, with a screen reader.
      loadingMore: 'Loading more',
    },
    liveChart: {
      live: 'Live',
      paused: 'Paused',
      connectionLost: 'Connection lost',
      noData: 'No data',
      now: 'now',
      // Only heard, with a screen reader.
      pause: 'Pause',
      // Only heard, with a screen reader.
      goOn: 'Continue',
      empty: 'Waiting for the first value',
      timeAgo(seconds: number) {
        if (seconds < 60) {
          return `${seconds} s ago`
        }

        const minutes = Math.floor(seconds / 60)
        const restSeconds = seconds % 60

        if (restSeconds == 0) {
          return `${minutes} min ago`
        }

        return `${minutes} min ${restSeconds} s ago`
      },
      newValues(count: number) {
        return `${count} new`
      },
    },
    livePill: {
      // Only heard, with a screen reader.
      details: 'Details',
      progress: 'Progress',
    },
    locationPicker: {
      confirm: 'Use this place',
      noAddress: 'No address here',
      addressFailed: 'The address did not load',
      // Such as when the phone may not tell where it is.
      myPlaceFailed: 'Your place could not be found',
      // Only heard, with a screen reader.
      map: 'Map, move it with the arrow keys',
      myPlace: 'Go to my place',
      findingAddress: 'Finding the address',
      moveNorth: 'Move north',
      moveSouth: 'Move south',
      moveEast: 'Move east',
      moveWest: 'Move west',
    },
    lyrics: {
      backToSong: 'Back to the song',
      // Only heard, with a screen reader.
      lyrics: 'Lyrics',
      musicWithoutWords: 'Music without words',
    },
    mapStops: {
      count(count: number) {
        if (count == 1) {
          return '1 stop'
        }

        return `${count} stops`
      },
      ends(time: string) {
        return `Done at ${time}`
      },
      tooLate(count: number) {
        if (count == 1) {
          return '1 stop too late'
        }

        return `${count} stops too late`
      },
      closes(time: string) {
        return `Closes ${time}`
      },
      away(duration: string) {
        return `${duration} away`
      },
      minutes(minutes: number) {
        return `${minutes} min`
      },
      hours(hours: number) {
        return `${hours} h`
      },
      hoursAndMinutes(hours: number, minutes: number) {
        return `${hours} h ${minutes} min`
      },
      // Only heard, with a screen reader.
      list: 'Stops',
      showList: 'Show all stops',
      hideList: 'Show the map',
      moveUp: 'Move up',
      moveDown: 'Move down',
    },
    markdown: {
      // Only heard, with a screen reader.
      copyCode: 'Copy code',
    },
    matchScore: {
      unknownTeam: 'To be decided',
      live: 'Live',
      // The connection is lost, so the score may be old.
      lastKnown: 'Last known score',
      break: 'Break',
      finished: 'Finished',
      extraTime: 'After extra time',
      walkover: 'Walkover',
      retired: 'Retired',
      shootout: '{home}–{away} on penalties',
      postponed: 'Postponed',
      newTime: 'Postponed to {time}',
      cancelled: 'Cancelled',
      stopped: 'Stopped',
      bye: 'Goes on without a game',
      noTime: 'Time not set',
      // Only heard, with a screen reader.
      teams: '{home} against {away}',
      teamWithScore: '{team} {points}',
      part: '{part}, {home} to {away}',
      winner: '{team} won',
    },
    memoryShelf: {
      pauseAll: 'Pause all',
      resumeAll: 'Use again',
      save: 'Save',
      pause: 'Pause',
      resume: 'Use again',
      remove: 'Throw away',
      removed: 'Thrown away',
      paused: 'Paused',
      newMemory: 'New',
      nothingRemembered: 'Nothing is remembered yet.',
      unsaved: 'Not saved',
      changedTo: 'Changed to',
      discard: 'Discard',
      // Only heard, with a screen reader.
      rememberedField: 'What is remembered',
    },
    mentionInput: {
      writeMessage: 'Write a message, @ for a person',
      // Only heard, with a screen reader.
      messageField: 'Message',
      people: 'People',
    },
    messageScroller: {
      // Only heard, with a screen reader.
      goToFirstMessage: 'Go to the first message',
      goToLatestMessage: 'Go to the latest message',
    },
    miniPlayer: {
      lyrics: 'Lyrics',
      // Only heard, with a screen reader.
      openPlayer: 'Open player',
      closePlayer: 'Close player',
      play: 'Play',
      pause: 'Pause',
      next: 'Next',
    },
    modelSelector: {
      thinking: 'Thinking',
      quick: 'Quick',
      balanced: 'Balanced',
      deep: 'Deep',
      deepest: 'Deepest',
      answersAtOnce: '{model} always answers at once.',
      // About the chosen model, before the reason that the app gives.
      notAvailable: "{model} isn't available",
      takeInstead: 'Use {model}',
      // Only heard, with a screen reader.
      model: 'Model',
      chosenModel: 'Model: {model}',
      speed: 'speed {score} of 4',
      cost: 'cost {score} of 4',
    },
    moneyFlow: {
      moneyIn: 'Money in',
      moneyOut: 'Money out',
      leftOver: 'Left over',
      missing: 'Missing',
      ofEverything: 'of everything',
      // Beside the amounts that are left over and missing.
      moreIn: 'more in than out',
      moreOut: 'more out than in',
      empty: 'No money in or out yet',
      // Under a cost below zero, which is money that came back.
      cameBack: 'This cost is below zero, so it counts as money in',
      // Under income below zero.
      wentBack: 'This income is below zero, so it counts as money out',
      others(count: number) {
        return `${count} others`
      },
    },
    monthPicker: {
      chooseMonth: 'Choose a month',
      chooseMonths: 'Choose the months',
      chooseYear: 'Choose a year',
      chooseLastMonth: 'Choose the last month',
      monthCount(count: number) {
        if (count == 1) {
          return '1 month'
        }

        return `${count} months`
      },
      // Only heard, with a screen reader.
      backToMonths: 'Back to the months',
      previousYear: 'Previous year',
      nextYear: 'Next year',
      previousYears: 'Previous 12 years',
      nextYears: 'Next 12 years',
    },
    moodSlider: {
      awful: 'Awful',
      bad: 'Bad',
      okay: 'Okay',
      good: 'Good',
      great: 'Great',
    },
    moonDial: {
      moon: 'Moon',
      newMoon: 'New moon',
      waxingCrescent: 'Waxing crescent',
      firstQuarter: 'First quarter',
      waxingGibbous: 'Waxing gibbous',
      fullMoon: 'Full moon',
      waningGibbous: 'Waning gibbous',
      lastQuarter: 'Last quarter',
      waningCrescent: 'Waning crescent',
      lit: function writeLit(percent) {
        return `${percent} lit`
      },
      nextFullMoon: function writeNextFullMoon(day) {
        return `Next full moon ${day}`
      },
    },
    multiSelect: {
      selectAll: 'Select all',
      clearAll: 'Clear all',
      nothingFound: 'Nothing found',
      chosenCount(count: number, limit: number | null) {
        if (limit == null) {
          return `${count} chosen`
        }

        return `${count} of ${limit} chosen`
      },
      remove(label: string) {
        return `Remove ${label}`
      },
    },
    newPasswordScreen: {
      title: 'Choose a new password',
      line: 'Three or four words make a strong one.',
      password: 'New password',
      lengthRule: 'At least 8 characters',
      save: 'Save password',
      passwordMissing: 'Type a new password',
      passwordWeak: 'This password needs a little more',
      failed: "We couldn't save it. Check your connection and try again.",
      savedTitle: 'Password changed',
      savedLine: 'Use the new one the next time you sign in.',
      goOn: 'Continue',
    },
    notificationStack: {
      showLess: 'Show less',
      clearAll: 'Clear all',
      // Only heard, with a screen reader.
      remove: 'Remove',
      // How many are in the closed pile, which holds two or more.
      countNotifications(count: number) {
        return `${count} notifications`
      },
    },
    notificationsScreen: {
      title: 'Notifications',
      markAllRead: 'Mark all read',
      markedRead: 'Marked as read',
      markedAllRead: '{count} marked as read',
      removed: 'Removed',
      all: 'All',
      unread: 'Unread',
      waiting: 'Waiting for you',
      allAnswered: 'You answered everyone',
      yesterday: 'Yesterday',
      markRead: 'Read',
      markUnread: 'Unread',
      remove: 'Remove',
      offline: "You're offline. New ones come when you're back.",
      offlineWaiting: "You're offline. You can answer when you're back.",
      emptyTitle: 'Nothing yet',
      emptyLine: 'When something happens, you find it here.',
      allReadTitle: 'You have read everything',
      allReadLine: 'What comes next stands here first.',
      nothingHereTitle: 'Nothing about “{kind}”',
      nothingHereLine: 'Something else may be waiting for you.',
      showAll: 'Show all',
      failedTitle: "Your notifications didn't load",
      failedLine: 'Check your connection and try again.',
      failed: "That didn't work. Check your connection and try again.",
      answerFailed: "Your answer didn't go through. Try again.",
      // Only heard, with a screen reader.
      settings: 'Notification settings',
      filters: 'What to show',
      more: 'More for: {title}',
      loadingNotifications: 'Loading your notifications',
    },
    numberField: {
      lowest: function writeLowest(amount: string) {
        return `Lowest: ${amount}`
      },
      highest: function writeHighest(amount: string) {
        return `Highest: ${amount}`
      },
      // Only heard, with a screen reader.
      decrease: 'Decrease',
      increase: 'Increase',
    },
    numberKeypad: {
      // Only heard, with a screen reader.
      keypad: 'Number keypad',
      decimalSign: 'Decimal sign',
      delete: 'Delete',
      deleteEverything: 'Delete everything',
    },
    offlineOutbox: {
      offline: 'Offline',
      sending: 'Sending',
      waiting: 'Waiting',
      sent: 'Sent',
      notSent: 'Not sent',
      nothingToSend: 'Nothing to send',
      waitingCount: function countWaiting(count: number) {
        return `${count} waiting`
      },
      notSentCount: function countFailed(count: number) {
        return `${count} not sent`
      },
      allSent: function countSent(count: number) {
        return `All ${count} sent`
      },
      // Only heard, with a screen reader.
      remove: 'Remove',
    },
    orderSummary: {
      title: 'Your order',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      tax: 'Tax',
      total: 'Total',
      free: 'Free',
      notKnownYet: 'Next step',
      taxIncluded: 'Includes tax of',
      countPieces: function countInEnglish(pieces: number) {
        if (pieces == 1) {
          return '1 item'
        }

        return `${pieces} items`
      },
    },
    orderTrackingScreen: {
      refreshFailed: "We couldn't look again. This is what we knew last.",
      arrives: 'Arrives',
      arrived: 'Arrived',
      waits: 'Waits for you',
      stopCount: '{number} of {count}',
      placeUnknown: "We don't know where it is right now",
      updated: 'Updated {time}',
      offline: "You're offline",
      offlineSince: "You're offline. This is from {time}.",
      history: 'The whole way',
      order: 'Order {number}',
      help: 'Something is wrong',
      failedTitle: "We can't show your parcel right now",
      failedLine: 'Check your connection and try again.',
      failed: "That didn't work. Check your connection and try again.",
      // Only heard, with a screen reader.
      parcelLoading: 'Looking for your parcel',
      refresh: 'Look again',
      before: 'It was {date} before',
      place: '{stop}, stop {number} of {count}',
      call: 'Call {name}',
      message: 'Write to {name}',
      copyOrderNumber: 'Copy the order number',
    },
    pagination: {
      previous: 'Previous',
      next: 'Next',
      pageOfPages(page: string, lastPage: string) {
        return `Page ${page} of ${lastPage}`
      },
      // Only heard, with a screen reader.
      pagination: 'pagination',
      goToPreviousPage: 'Go to previous page',
      goToNextPage: 'Go to next page',
      morePages: 'More pages',
    },
    passportStamps: {
      stampCount(count: number) {
        if (count == 1) {
          return '1 stamp'
        }

        return `${count} stamps`
      },
      pageOf(page: number, total: number) {
        return `Page ${page} of ${total}`
      },
      noStamps: 'No stamps yet',
      // Only heard, with a screen reader.
      nextPage: 'Next page',
      previousPage: 'Previous page',
      newStamp(stamp: string) {
        return `New stamp: ${stamp}`
      },
    },
    passwordField: {
      password: 'Password',
      weak: 'Weak',
      fair: 'Fair',
      good: 'Good',
      strong: 'Strong',
      capsLockOn: 'Caps Lock is on',
      // Only heard, with a screen reader.
      strength: 'Strength',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      ruleMet: 'done',
      ruleNotMet: 'not yet',
    },
    payInParts: {
      leftToPay: 'Left to pay',
      allPaid: 'All paid',
      empty: 'No payments yet',
      paidOf(paid: string, total: string) {
        return `${paid} of ${total} paid`
      },
      paid: 'Paid',
      paidOn(day: string) {
        return `Paid ${day}`
      },
      paidEarly(day: string) {
        return `Paid early, ${day}`
      },
      processing: 'On its way',
      refunded: 'Refunded',
      refundedInAll(amount: string) {
        return `${amount} refunded`
      },
      hasFee(fee: string) {
        return `With a fee of ${fee}`
      },
      feesInAll(fees: string) {
        return `With ${fees} in fees`
      },
      failed: 'Didn’t go through',
      late(days: number) {
        if (days == 1) {
          return '1 day late'
        }

        return `${days} days late`
      },
      // While the day of the device isn't known yet.
      next: 'Next payment',
      dueIn(days: number) {
        if (days == 0) {
          return 'Due today'
        }

        if (days == 1) {
          return 'Due tomorrow'
        }

        return `Due in ${days} days`
      },
      pay: 'Pay now',
      showAll(count: number) {
        return `Show all ${count} payments`
      },
      showFewer: 'Show fewer',
    },
    paywallScreen: {
      perWeek: 'a week',
      perMonth: 'a month',
      perYear: 'a year',
      free: 'Free',
      reminder: "{date}: we'll remind you",
      startTrial: 'Try {days} days for free',
      subscribe: 'Subscribe',
      afterTrial: 'Then {price} {period}, until you cancel',
      renews: '{price} {period}, until you cancel',
      restore: 'Restore purchase',
      restoring: 'Looking for it…',
      terms: 'Terms',
      privacy: 'Privacy',
      failed: "That didn't go through, and nothing was charged. Try again.",
    },
    peek: {
      // Only heard, with a screen reader.
      hidden: 'Hidden',
      reveal: 'Reveal',
      hide: 'Hide',
    },
    permissionPreview: {
      sees: 'Sees',
      neverSees: 'Never sees',
      approximate: 'Approximate',
      exact: 'Exact',
      approximateCaption: 'The app sees this area, not where you stand in it.',
      exactCaption: 'The app sees the exact spot where you stand.',
      inFrame: 'In the frame: the app sees it',
      outsideFrame: 'Outside: it does not',
      othersHidden: function writeOthersHidden(count: number) {
        return `${count} others stay hidden`
      },
      notificationsInADay: 'notifications in a day',
      continue: 'Continue',
      notNow: 'Not now',
      // Only heard, with a screen reader.
      precision: 'How precise',
    },
    phoneField: {
      searchCountries: 'Search countries',
      noCountryFound: 'No country found',
      // Only heard, with a screen reader.
      country: 'Country',
      closeList: 'Close the list',
    },
    photoGrid: {
      choose: 'Choose',
      chosenCount: function writeChosenCount(count: number) {
        if (count == 0) {
          return 'Choose photos'
        }

        return `${count} chosen`
      },
      noPhotos: 'No photos yet',
      // Only heard, with a screen reader.
      chooseDay: function writeChooseDay(day: string) {
        return `Choose all of ${day}`
      },
      largerPhotos: 'Larger photos',
      smallerPhotos: 'Smaller photos',
    },
    photoPile: {
      // Only heard, with a screen reader.
      opensPhoto: 'Opens the photo',
      putsPhotoBack: 'Puts the photo back',
    },
    picture: {
      broken: "This image didn't load",
      // Only heard, with a screen reader.
      tryAgainNamed: 'Try again: {label}',
    },
    pillPack: {
      taken: 'taken',
      putBack: 'Put back',
      // Only heard, with a screen reader.
      dueNow: 'due now, not taken',
      missed: 'missed, not taken',
      notYetDue: 'not yet due',
    },
    placesMap: {
      // The button that opens the list of what the map shows now.
      placesInView(count: number, shownCount: string) {
        if (count == 1) {
          return '1 place in view'
        }

        return `${shownCount} places in view`
      },
      // Several at one address, or so close that they share one pin.
      placesTogether(count: number, shownCount: string) {
        if (count == 1) {
          return '1 place'
        }

        return `${shownCount} places`
      },
      noPlacesInView: 'No places in view',
      showAllPlaces: 'Show all places',
      showMore: 'Show more',
      // Such as when the phone may not tell where it is.
      myPlaceFailed: 'Your place could not be found',
      // In a browser on a phone, where one finger scrolls the page.
      useTwoFingers: 'Use two fingers to move the map',
      // Only heard, with a screen reader.
      map: 'Map, move it with the arrow keys, zoom with plus and minus',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      myPlace: 'Go to my place',
      youAreHere: 'You are here',
    },
    planComparison: {
      onlyDifferences: 'Only differences',
      // Only heard, with a screen reader.
      included: 'Included',
      notIncluded: 'Not included',
    },
    playButton: {
      // Only heard, with a screen reader.
      play: 'Play',
      pause: 'Pause',
    },
    poll: {
      vote: 'Vote',
      changeVote: 'Change my vote',
      closed: 'Closed',
      votes: function writeVotes(count: number) {
        if (count == 1) {
          return '1 vote'
        }

        return `${count} votes`
      },
      daysLeft: function writeDaysLeft(count: number) {
        return `${count} days left`
      },
      hoursLeft: function writeHoursLeft(count: number) {
        return `${count} h left`
      },
      minutesLeft: function writeMinutesLeft(count: number) {
        return `${count} min left`
      },
      secondsLeft: function writeSecondsLeft(count: number) {
        return `${count} s left`
      },
      // Only heard, with a screen reader.
      describeResult: function writeResult(
        label: string,
        count: { votes: number; percent: number },
      ) {
        if (count.votes == 1) {
          return `${label}, ${count.percent} percent, 1 vote`
        }

        return `${label}, ${count.percent} percent, ${count.votes} votes`
      },
    },
    presenceMark: {
      // Only heard, with a screen reader.
      online: 'Online',
      busy: 'Busy',
      away: 'Away',
      offline: 'Offline',
    },
    priceRange: {
      lowestPrice: 'Lowest price',
      highestPrice: 'Highest price',
    },
    priceTug: {
      yourOffer: 'You offer',
      theirAsk: 'They ask',
      likely: 'Likely',
      // Only heard, with a screen reader.
      price: 'Price',
    },
    privacyChoicesScreen: {
      title: 'Your privacy',
      line: 'You decide what we may keep. Nothing is on until you say so.',
      chosenOn: 'You chose this on {date}. A change counts from now on.',
      sharedWithNobody: 'Only we see it',
      sharedWith: 'Also goes to {companies}',
      alwaysOn: 'Always on',
      details: 'What exactly',
      keeps: 'What we keep',
      keptFor: 'For how long',
      goesTo: 'Who else gets it',
      staysHere: 'Nobody',
      onlyNecessary: 'Only necessary',
      acceptAll: 'Accept all',
      saveChoice: 'Save my choice',
      saved: 'Your choice is saved',
      changeLater: 'Change it here whenever you like',
      policy: 'Read the privacy policy',
      nothingToChoose: 'We keep only what the app needs to work.',
      goOn: 'Continue',
      offline: "You're offline. You can save once you're back.",
      failedTitle: "Your choices didn't load",
      failedLine: 'Until they do, only what is necessary is on.',
      failed: "That didn't save. Check your connection and try again.",
      // Only heard, with a screen reader.
      loadingChoices: 'Loading your choices',
    },
    problemScreen: {
      goBack: 'Go back',
      report: 'Tell us what happened',
      tryingIn: function writeTryingIn(secondsLeft: number) {
        if (secondsLeft == 1) {
          return 'Trying again in 1 second'
        }

        return `Trying again in ${secondsLeft} seconds`
      },
      backAt: function writeBackAt(time: string) {
        return `Back at ${time}`
      },
      minutesLeft: function writeMinutesLeft(minutes: number) {
        if (minutes == 1) {
          return 'about a minute from now'
        }

        return `about ${minutes} minutes from now`
      },
      fixedTitle: "It's working again",
      fixedLine: 'You can go on where you were.',
      goOn: 'Continue',
      reference: 'Reference',
      offlineTitle: "You're offline",
      offlineLine: 'Check your Wi-Fi or mobile data. Nothing you did here is lost.',
      offlineFixedTitle: "You're back online",
      offlineFailed: 'Still no connection',
      updateTitle: 'Time for an update',
      updateLine:
        'This version is too old to work with the newest one. The update takes a minute.',
      updateMain: 'Update the app',
      updateGoBack: 'Not now',
      updateFailed: 'The store did not open',
      maintenanceTitle: "We're working on the app",
      maintenanceLine: 'Everything you saved is safe.',
      maintenanceMain: 'Check again',
      maintenanceFixedTitle: "We're back",
      maintenanceFailed: 'Not ready yet',
      notFoundTitle: "This isn't here anymore",
      notFoundLine: 'It was moved or deleted, or the link has a mistake in it.',
      notFoundFailed: 'Still not there',
      brokenTitle: 'Something broke',
      brokenLine: "It's on our side, not yours. Trying again often helps.",
      brokenFailed: 'Still not working',
      // Only heard, with a screen reader.
      copyReference: 'Copy the reference',
    },
    productOptions: {
      sizeHelp: 'Size help',
      // The lowest price, until everything is chosen.
      from: 'From {price}',
      notChosen: '{option} not chosen yet',
      inStock: 'In stock',
      fewLeft: 'Only {count} left',
      // Such as "Moss, 43 is sold out".
      soldOut: '{choice} is sold out',
      notMade: "{choice} isn't made",
      takeInstead: 'Take {choice}',
      tellMe: "Tell me when it's back",
      willTell: "We'll tell you when it's back",
      // Under the name of a value in a card.
      soldOutValue: 'Sold out like this',
      notMadeValue: "Isn't made like this",
      // Only heard, with a screen reader.
      valueSoldOut: '{value}, sold out',
      valueNotMade: "{value}, isn't made like this",
    },
    profileHeader: {
      // Only heard, with a screen reader.
      stateAt(state: string, step: number, stepCount: number) {
        return `${state}, step ${step} of ${stepCount}`
      },
      moreActions: 'More actions',
      // On the screen, when the app couldn't change the state.
      notChanged: 'Not changed, please try again',
    },
    profileScreen: {
      edit: 'Edit',
      addLine: 'Add a few words about you',
      // Only heard, with a screen reader.
      share: 'Share profile',
      openPicture: 'Open the photo',
    },
    progressSteps: {
      currentStep: 'Current step',
    },
    projectTimeline: {
      days: 'Days',
      weeks: 'Weeks',
      months: 'Months',
      dayCount: function writeDays(count: number) {
        if (count == 1) {
          return '1 day'
        }

        return `${count} days`
      },
      tooEarly: function writeTooEarly(count: number) {
        if (count == 1) {
          return '1 day too early'
        }

        return `${count} days too early`
      },
      followersTooEarly: function writeFollowersTooEarly(count: number) {
        if (count == 1) {
          return '1 task now begins too early'
        }

        return `${count} tasks now begin too early`
      },
      moveFollowers: 'Move too',
      // Only heard, with a screen reader.
      percentDone: function writePercentDone(percent: number) {
        return `${percent}% done`
      },
      waitsFor: function writeWaitsFor(titles: string) {
        return `Waits for ${titles}`
      },
      milestone: 'Milestone',
      showTask: function writeShowTask(title: string) {
        return `Scroll to ${title}`
      },
      moveEarlier: 'Move a day earlier',
      moveLater: 'Move a day later',
      shorten: 'Make a day shorter',
      lengthen: 'Make a day longer',
      keyboardHint:
        'The arrow keys move it by a day. With Shift they change its length.',
    },
    promptSuggestions: {
      // Only heard, with a screen reader.
      suggestionList: 'Suggestions',
    },
    punchCard: {
      punchesLeft(count: number) {
        return `${count} to go`
      },
      cardFull: 'Card full',
      // Only heard, with a screen reader.
      punchesOf(count: number, total: number) {
        return `${count} of ${total} punched`
      },
      howToPunch: 'Punches the next hole',
    },
    questionsScreen: {
      skip: 'Skip',
      next: 'Continue',
      choiceMissing: 'Choose at least one',
      textMissing: 'Type an answer first',
      numberMissing: 'Type a number first',
      ready: 'Ready for you',
      readyLine: 'You can change all of this later',
      start: 'Get started',
      failed: "We couldn't save your answers. Check your connection and try again.",
      // Only heard, with a screen reader.
      less: 'One less',
      more: 'One more',
      progress: 'Question {now} of {all}',
    },
    radioTuner: {
      // Only heard, with a screen reader.
      betweenStations: 'Between stations',
    },
    rankedList: {
      ofEverything: 'of everything',
      behindNext: 'behind the next one up',
      aheadOfNext: 'ahead of the next one',
      empty: 'Nothing to compare yet',
      showFewer: 'Show fewer',
      showAll(count: number) {
        return `Show all ${count}`
      },
      // Only heard, with a screen reader.
      place(place: number) {
        return `Place ${place}`
      },
    },
    rateApp: {
      title: function writeTitle(appName: string) {
        return `Rate ${appName} or write to us`
      },
      rateInAppStore: 'Rate in the App Store',
      rateOnGooglePlay: 'Rate on Google Play',
      rateInGalaxyStore: 'Rate in the Galaxy Store',
      rateInAppGallery: 'Rate in AppGallery',
      rateNote: 'Everybody can read it',
      writeToUs: 'Write to us',
      writeNote: 'Only our team reads it',
      storeFailed: 'The store didn’t open. Check your connection and try again.',
    },
    ratingBadge: {
      // Only heard, with a screen reader.
      ratingOfFive(rating: string) {
        return `${rating} of 5`
      },
    },
    ratingStars: {
      // Only heard, with a screen reader.
      rating: 'Rating',
      starsGiven(rating: number) {
        return `${rating} of 5 stars`
      },
    },
    reactionPicker: {
      // Only heard, with a screen reader.
      react: 'React',
      moreReactions: 'More reactions',
      yours: 'yours',
      yes: 'Yes',
      loveIt: 'Love it',
      funny: 'Funny',
      wow: 'Wow',
      sad: 'Sad',
      thankYou: 'Thank you',
    },
    receiptPrinter: {
      tearOff: 'Tear off',
      tornOff: 'Torn off',
      // Only heard, with a screen reader.
      receipt: 'Receipt',
      printing: 'Printing',
    },
    reorderList: {
      // Only heard, with a screen reader.
      moveUp: 'Move up',
      moveDown: 'Move down',
      keyboardHint:
        'Press it, then press its new place. With keys, Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
      touchHint:
        'Press it, then press its new place. Or hold and drag, or use the actions',
      describeMove({ step, label, position, count }) {
        switch (step) {
          case 'resting':
            return `${label}, ${position} of ${count}`

          case 'lifted':
            return `Picked up ${label}, ${position} of ${count}`

          case 'moved':
            return `Moved to ${position} of ${count}`

          case 'placed':
            return `Put down ${label}, ${position} of ${count}`

          case 'returned':
            return `${label} is back at ${position} of ${count}`
        }
      },
    },
    repeatPicker: {
      repeats: 'Repeats',
      doesNotRepeat: 'Does not repeat',
      // These three start a line that goes on with a choice: "Every 2 weeks",
      // "On the last Friday", "Ends never".
      every: 'Every',
      on: 'On',
      ends: 'Ends',
      unitName(unit: 'day' | 'week' | 'month' | 'year', interval: number) {
        if (interval == 1) {
          return unit
        }

        return `${unit}s`
      },
      never: 'never',
      onADay: 'on a day',
      after: 'after',
      // Behind the number: "after 10 times".
      times(count: number) {
        if (count == 1) {
          return 'time'
        }

        return 'times'
      },
      everyDays(interval: number) {
        if (interval == 1) {
          return 'Every day'
        }

        return `Every ${interval} days`
      },
      everyWeeks(interval: number, days: readonly string[]) {
        const lastDay = days.at(-1) ?? ''
        let dayList = lastDay

        if (days.length > 1) {
          dayList = `${days.slice(0, -1).join(', ')} and ${lastDay}`
        }

        if (interval == 1) {
          return `Every week on ${dayList}`
        }

        return `Every ${interval} weeks on ${dayList}`
      },
      everyMonths(interval: number, place: string) {
        if (interval == 1) {
          return `Every month on ${place}`
        }

        return `Every ${interval} months on ${place}`
      },
      everyYears(interval: number, place: string) {
        if (interval == 1) {
          return `Every year on ${place}`
        }

        return `Every ${interval} years on ${place}`
      },
      untilDay(rhythm: string, day: string) {
        return `${rhythm}, until ${day}`
      },
      forCount(rhythm: string, count: number) {
        if (count == 1) {
          return `${rhythm}, once`
        }

        return `${rhythm}, ${count} times`
      },
      dayNumber(date: number) {
        return `day ${date}`
      },
      lastDay: 'the last day',
      weekdayPlace(place: number, weekday: string) {
        const placeNames = ['first', 'second', 'third', 'fourth', 'fifth']

        return `the ${placeNames[place - 1]} ${weekday}`
      },
      lastWeekday(weekday: string) {
        return `the last ${weekday}`
      },
      inMonth(place: string, month: string) {
        return `${place} of ${month}`
      },
      // When the first day is not one of the chosen weekdays.
      startsOn(day: string) {
        return `Starts on ${day}`
      },
      keepsOneDay: 'It needs at least one day',
      skipsMonths: 'Months without this day are skipped',
      skipsYears: 'Years without this day are skipped',
      endsTooEarly: 'This ends before the first time',
      // Only heard, with a screen reader.
      chooseUnit: 'Days, weeks, months or years',
      choosePlace: 'Which day',
      chooseEnd: 'When it ends',
    },
    replyActions: {
      whatWasWrong: 'What was wrong with it?',
      thanks: 'Thank you. That helps.',
      notCorrect: 'Not correct',
      notWhatIAsked: 'Not what I asked',
      tooLong: 'Too long',
      somethingElse: 'Something else',
      // Only heard, with a screen reader.
      aboutThisAnswer: 'About this answer',
      share: 'Share',
      goodAnswer: 'Good answer',
      badAnswer: 'Bad answer',
    },
    resizable: {
      panelSize: 'Panel size',
      smaller: 'Smaller panel',
      larger: 'Larger panel',
    },
    returnItems: {
      pickItems: 'What goes back?',
      staysTitle: 'Can’t go back',
      empty: 'Nothing in this order can go back',
      until(day: string) {
        return `Until ${day}`
      },
      lastDay: 'Today is the last day',
      ended(day: string) {
        return `The last day was ${day}`
      },
      returned: 'Already returned',
      partlyReturned(returned: number, quantity: number) {
        return `${returned} of ${quantity} already returned`
      },
      howMany(most: number) {
        return `How many of the ${most}?`
      },
      reason: 'Why?',
      note: 'What is wrong with it?',
      addPhoto: 'Add a photo',
      photoHint: 'Show what is wrong with it',
      quantityMissing: 'Write how many',
      reasonMissing: 'Choose a reason',
      noteMissing: 'Write a few words',
      photoMissing: 'Add at least one photo',
      photoUploading: 'Wait until the photo is there',
      refund: 'How do you want your money back?',
      refundMissing: 'Choose how you get your money back',
      itemsTotal: 'Items',
      bonus: 'Extra from the shop',
      fee: 'Return fee',
      // The shop looks at the items first.
      total: 'Expected refund',
      sendRequest: 'Send request',
      pickFirst: 'Pick an item first',
      missing(count: number) {
        if (count == 1) {
          return '1 answer is missing'
        }

        return `${count} answers are missing`
      },
      failed: 'It was not sent',
      sent: 'Request sent',
    },
    reviewSummary: {
      // {count} is the number as the reader's country writes it.
      reviews(count: number) {
        if (count == 1) {
          return '{count} review'
        }

        return '{count} reviews'
      },
      mentions: 'What people mention',
      mentionsNote: 'The line shows how many of them are happy.',
      // After the number of reviews: "41 reviews with 2 stars".
      withStars(stars: number) {
        if (stars == 1) {
          return 'with 1 star'
        }

        return `with ${stars} stars`
      },
      withTopic: 'about {topic}',
      happyShare: '{percent} of them happy',
      showAll: 'Show all',
      helpfulGood: 'Most helpful praise',
      helpfulCritical: 'Most helpful criticism',
      foundHelpful(count: string) {
        return `${count} found this helpful`
      },
      noReviews: 'No reviews yet',
      noReviewsNote: 'The first one appears here.',
      // Only heard, with a screen reader.
      averageStars: '{average} out of 5 stars',
      starsRow(stars: number, reviews: string) {
        if (stars == 1) {
          return `1 star, ${reviews}`
        }

        return `${stars} stars, ${reviews}`
      },
      topicSpoken: '{topic}, {reviews}, {percent} of them happy',
    },
    rippleCode: {
      // Only heard, with a screen reader.
      qrCode: 'QR code',
    },
    runSplits: {
      unit: 'km',
      whole: 'Whole run',
      split(number: number) {
        return `Kilometre ${number}`
      },
      faster(seconds: number) {
        return `${seconds} s faster than average`
      },
      slower(seconds: number) {
        return `${seconds} s slower than average`
      },
      even: 'Right at the average',
      // Only heard, with a screen reader.
      bars: 'Kilometres',
      replay: 'Run it again',
    },
    savedCards: {
      payWith: 'Pay with',
      add: 'Add a card',
      edit: 'Edit',
      remove: 'Remove',
      renew: 'Update',
      notRemoved: 'This card could not be removed. Try again.',
      empty: 'No saved cards yet',
      removed(card: string) {
        return `${card} removed`
      },
      expires(expiry: string) {
        return `Expires ${expiry}`
      },
      expiresSoon(expiry: string) {
        return `Expires soon, ${expiry}`
      },
      expired(expiry: string) {
        return `Expired ${expiry}`
      },
      // Only heard, with a screen reader.
      endingIn(lastDigits: string) {
        return `ending in ${lastDigits}`
      },
    },
    scatterChart: {
      trend: 'Trend',
      empty: 'No points yet',
    },
    scratchCard: {
      scratchHere: 'Scratch here',
      reveal: 'Reveal',
    },
    screenNewPasswordField: {
      strengths: ['Weak', 'Fair', 'Good', 'Strong'] as const,
      // Only heard, with a screen reader.
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      strength: 'Strength',
      ruleMet: 'done',
      ruleNotMet: 'not yet',
    },
    screenOtherWays: {
      or: 'or',
      apple: 'Continue with Apple',
      google: 'Continue with Google',
      passkey: 'Use a passkey',
      'email-link': 'Email me a link',
      phone: 'Text me a code',
      github: 'Continue with GitHub',
      gitlab: 'Continue with GitLab',
      microsoft: 'Continue with Microsoft',
      facebook: 'Continue with Facebook',
      linkedin: 'Continue with LinkedIn',
      discord: 'Continue with Discord',
      slack: 'Continue with Slack',
      spotify: 'Continue with Spotify',
      twitch: 'Continue with Twitch',
      tiktok: 'Continue with TikTok',
      x: 'Continue with X',
    },
    scrollProgress: {
      sections: 'Sections',
      wayBack: 'Back to where you were',
      // Only heard, with a screen reader.
      progress: 'Reading progress',
      percentRead: '{percent}% read',
      sectionNow: 'Section {number} of {count}',
      toTheTop: 'Back to the top',
    },
    searchBar: {
      // Only heard, with a screen reader.
      searching: 'Searching',
    },
    searchScreen: {
      recent: 'Recent',
      clearRecent: 'Clear',
      forgotten: 'Removed',
      ideas: 'Good to start with',
      startTitle: 'What are you looking for?',
      startLine: 'One word is enough.',
      results(count: number) {
        if (count == 1) {
          return '1 result'
        }

        return `${count} results`
      },
      showAll(count: number) {
        return `Show all ${count}`
      },
      noResults(text: string) {
        return `Nothing for “${text}”`
      },
      waysOn: 'Closest matches',
      onlyWords(text: string) {
        return `Only “${text}”`
      },
      withoutFilter(label: string) {
        return `Without “${label}”`
      },
      withoutFilters: 'Without filters',
      noWays: 'Try another word, or a shorter one.',
      ask: 'Ask us',
      failed: "The search didn't work",
      failedLine: 'What you typed is still here.',
      offline: "You're offline",
      offlineLine(text: string) {
        return `We'll look for “${text}” as soon as you're back.`
      },
      // Only heard, with a screen reader.
      filters: 'Filters',
      forget(text: string) {
        return `Forget “${text}”`
      },
    },
    seatMap: {
      stage: 'Stage',
      free: 'free',
      taken: 'taken',
      chosen: 'chosen',
      extraLegroom: 'extra legroom',
      wheelchairPlace: 'wheelchair place',
      closer: 'Closer',
      wholeRoom: 'Whole room',
      noMoreSeats: 'No more seats can be chosen',
      noRoomTogether: 'No free seats together here',
      // Only heard, with a screen reader.
      rowName(row: string) {
        return `Row ${row}`
      },
      seatName(seat: string) {
        return `seat ${seat}`
      },
    },
    sectionFooter: {
      changes(count: number) {
        if (count == 1) {
          return '1 change'
        }

        return `${count} changes`
      },
      save: 'Save',
      saved: 'Saved',
      notSaved: 'Not saved, please try again',
      // Only heard, with a screen reader.
      undoAll: 'Undo all changes',
      undoChange(label: string) {
        return `Undo ${label}`
      },
    },
    sectionHeader: {
      // In place of the count, while somebody searches.
      found(found: number, total: number) {
        return `${found} of ${total}`
      },
      // Only heard, with a screen reader.
      closeSearch: 'Close search',
    },
    sectionList: {
      // Only heard, with a screen reader.
      letters: 'Letters',
      refreshing: 'Refreshing',
    },
    selectionBar: {
      selected(count: number) {
        return `${count} selected`
      },
      // Only heard, with a screen reader.
      clearSelection: 'Clear selection',
    },
    settingsScreen: {
      title: 'Settings',
      searchSettings: 'Search settings',
      nothingFound: 'Nothing here is called “{searched}”',
      failed: "That didn't go through. Check your connection and try again.",
    },
    shapeLoader: {
      finished: 'Done',
    },
    shareSheet: {
      sending: 'Sending',
      sent: 'Sent',
      finished: 'Done',
      // Only heard, with a screen reader.
      sentTo(name: string) {
        return `Sent to ${name}`
      },
    },
    sheet: {
      // Only heard, with a screen reader.
      sheetHeight: 'Sheet height',
    },
    showMore: {
      showMore: 'Show more',
      showLess: 'Show less',
    },
    shredder: {
      hint: 'Hold it, then pull it into the slot',
      letGoToKeep: 'Let go to take it back',
      letGoToShred: 'Let go to shred it',
      takeOut: 'Take it out',
      shred: 'Shred',
      shredded: 'Shredded',
    },
    shutterWheel: {
      // Only heard, with a screen reader.
      start: 'Start',
      stop: 'Stop',
    },
    sidebar: {
      // Only heard, with a screen reader.
      toggleSidebar: 'Toggle sidebar',
    },
    signInScreen: {
      title: 'Welcome back',
      email: 'Email',
      emailExample: 'you@example.com',
      password: 'Password',
      forgot: 'Forgot password?',
      resetFor: 'Reset it for {email}',
      signIn: 'Sign in',
      newHere: 'New here?',
      signUp: 'Create an account',
      emailMissing: 'Type your email',
      emailIncomplete: 'Check your email, it looks unfinished',
      passwordMissing: 'Type your password',
      failed: "That didn't work. Check your connection",
      // Only heard, with a screen reader.
      showPassword: 'Show password',
      hidePassword: 'Hide password',
    },
    signUpScreen: {
      title: 'Create your account',
      haveAccount: 'Already have one?',
      signIn: 'Sign in',
      name: 'Name',
      email: 'Email',
      emailExample: 'you@example.com',
      didYouMean: 'Did you mean',
      password: 'Password',
      lengthRule: 'At least 8 characters',
      create: 'Create account',
      agree: 'By joining you agree to our',
      terms: 'Terms',
      privacy: 'Privacy policy',
      nameMissing: 'Type your name',
      emailMissing: 'Type your email',
      emailIncomplete: 'Check your email, it looks unfinished',
      passwordMissing: 'Choose a password',
      passwordWeak: 'This password needs a little more',
      failed: "That didn't work. Check your connection",
    },
    signaturePad: {
      signHere: 'Sign here',
      clear: 'Clear',
      // Only heard, with a screen reader.
      signed: 'signed',
      notSigned: 'not signed',
    },
    signedInDevices: {
      title: 'Signed-in devices',
      thisDevice: 'This device',
      signOut: 'Sign out',
      signedOut: 'Signed out',
      question(device: string) {
        return `Sign out ${device}?`
      },
      warning: 'To come back, somebody has to sign in there again.',
      notSignedOut:
        'It is not signed out yet. Check your connection and try again.',
      signOutOthers: 'Sign out all other devices',
      othersQuestion(count: number) {
        if (count == 1) {
          return 'Sign out 1 other device?'
        }

        return `Sign out ${count} other devices?`
      },
      othersNotSignedOut:
        'Some devices may still be signed in. Check your connection and try again.',
      placeNote: 'Places come from the internet connection, so they can be wrong.',
      thisDeviceUnknown:
        "We can't tell which of these you are using now. Look twice before you sign one out.",
      unknownPlace: 'Unknown place',
      noOthers: 'You are not signed in anywhere else',
      empty: 'No devices to show',
      failed: 'Your devices did not load',
      activeNow: 'Active now',
      minutesAgo(minutes: number) {
        return `Active ${minutes} minutes ago`
      },
      hoursAgo(hours: number) {
        if (hours == 1) {
          return 'Active 1 hour ago'
        }

        return `Active ${hours} hours ago`
      },
      // The day is yesterday, Monday or December 3.
      lastActive(day: string) {
        return `Last active: ${day}`
      },
      yesterday: 'yesterday',
      unknownTime: 'Last active: unknown',
      // Only heard, with a screen reader.
      signedOutDevice(device: string) {
        return `${device} is signed out`
      },
      othersSignedOut: 'All other devices are signed out',
    },
    sizeGuide: {
      // Above the column with the names of the sizes.
      size: 'Size',
      centimeters: 'cm',
      inches: 'in',
      // In a sentence.
      centimetersInFull: 'cm',
      inchesInFull: 'inches',
      noMeasures: 'Find your size',
      noMeasuresLine: 'Type one measure or more to get a suggestion.',
      // Suggestions, never a promise. Nobody knows the cut from two numbers.
      fits: '{size} is the closest match',
      fitsLine: 'Your measures are in the range of {size}. The cut can differ.',
      between: 'Between {closer} and {looser}',
      betweenLine: '{closer} sits closer and {looser} sits looser.',
      mixed: '{largest} has room for all of them',
      mixedLine: 'Your measures are in sizes {smallest} to {largest}.',
      outside: 'No size for this measure',
      startsAt: '{measure} starts at {limit} {unit} here. Yours is {amount}.',
      endsAt: '{measure} ends at {limit} {unit} here. Yours is {amount}.',
      otherUnit: 'Did you mean {unit}?',
      otherUnitLine:
        '{amount} {unit} would fit this table and {amount} {typedUnit} would not.',
      showCentimeters: 'Change to cm',
      showInches: 'Change to inches',
      choose: 'Choose {size}',
      chosen: '{size} chosen',
      notAvailable: '{size} not available',
      noSizes: 'No sizes in this table yet',
      // Only heard, with a screen reader.
      unit: 'Unit',
      spokenRange: '{measure} {from} to {to} {unit}',
      suggested: 'suggested',
    },
    socialButton: {
      // Only heard, with a screen reader.
      finished: 'Done',
      failed: 'That didn’t work',
    },
    sortDeck: {
      cardsLeft(count: number) {
        return `${count} left`
      },
      // Only heard, with a screen reader.
      cardsToSort: 'Cards to sort',
    },
    sortableGrid: {
      cover: 'Cover',
      add: 'Add',
      countOfMost: function writeCount(count: number, most: number) {
        return `${count} of ${most}`
      },
      // Only heard, with a screen reader.
      moveEarlier: 'Move earlier',
      moveLater: 'Move later',
      makeCover: 'Make it the cover',
      remove: function writeRemove(label: string) {
        return `Remove ${label}`
      },
      removed: function writeRemoved(label: string) {
        return `${label} removed`
      },
      keyboardHint:
        'Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
      removeHint: 'Delete removes it',
      touchHint: 'Hold and drag, or use the actions to move it',
      describeMove: function describeMove({
        step,
        label,
        position,
        count,
      }) {
        switch (step) {
          case 'resting':
            return `${label}, ${position} of ${count}`

          case 'lifted':
            return `Picked up ${label}, ${position} of ${count}`

          case 'moved':
            return `Moved to ${position} of ${count}`

          case 'placed':
            return `Put down ${label}, ${position} of ${count}`

          case 'returned':
            return `${label} is back at ${position} of ${count}`
        }
      },
    },
    sourcePeek: {
      open: 'Open',
      // Only heard, with a screen reader.
      sourceNumber(number: string) {
        return `Source ${number}`
      },
      previousSource: 'Previous source',
      nextSource: 'Next source',
    },
    speedDial: {
      // Only heard, with a screen reader.
      openActions: 'Open the actions',
      closeActions: 'Close the actions',
    },
    splitButton: {
      // Only heard, with a screen reader.
      moreOptions: 'More options',
    },
    splitView: {
      nothingChosen: 'Choose something from the list',
      // Only heard, with a screen reader.
      backTo: 'Back to {list}',
      divider: 'Width of the list',
      narrower: 'Narrower list',
      wider: 'Wider list',
    },
    stackedMeter: {
      free(amount) {
        return `${amount} free`
      },
      over(amount) {
        return `${amount} too much`
      },
      usedOf(used, total) {
        return `${used} of ${total}`
      },
      freeWithout(amount) {
        return `${amount} free without it`
      },
      freeLabel: 'Free',
    },
    statusButton: {
      // Seen for a moment on a button that has the room for it, and heard.
      finished: 'Done',
      // Only heard, with a screen reader.
      failed: 'Failed',
    },
    stepTray: {
      // Only heard, with a screen reader.
      describeStep({ position, count }) {
        return `Step ${position} of ${count}`
      },
    },
    stepper: {
      // Only heard, with a screen reader.
      decrease: 'Decrease',
      increase: 'Increase',
      amount: 'Amount',
    },
    stickerPeel: {
      // Only heard, with a screen reader.
      stickerSheet: 'Sticker sheet',
      howToPlace: 'Press to put it on the page, then move it with the arrow keys',
      placeTopLeft: 'top left',
      placeTop: 'top',
      placeTopRight: 'top right',
      placeLeft: 'left',
      placeMiddle: 'middle',
      placeRight: 'right',
      placeBottomLeft: 'bottom left',
      placeBottom: 'bottom',
      placeBottomRight: 'bottom right',
      stickerOnPage(label: string, place: string) {
        return `${label}, on the page, ${place}`
      },
      stickerBackOnSheet(label: string) {
        return `${label}, back on the sheet`
      },
      putOnPage(place: string) {
        return `Put on the page, ${place}`
      },
      putBackOnSheet: 'Put back on the sheet',
    },
    storyViewer: {
      // Only heard, with a screen reader.
      pause: 'Pause',
      play: 'Play',
      previousSlide: 'Back',
      nextSlide: 'Next',
      slidePlace(slideNumber: number, slideCount: number) {
        return `${slideNumber} of ${slideCount}`
      },
      newStory: 'New',
      seenStory: 'Seen',
    },
    streakMap: {
      noRecordOnDay(date: string) {
        return `No record on ${date}`
      },
      amountOnDay(amount: number, date: string) {
        return `${amount} on ${date}`
      },
      activeDays(count: number) {
        if (count == 1) {
          return '1 active day'
        }

        return `${count} active days`
      },
      lessActivity: 'Less',
      moreActivity: 'More',
      // Only heard, with a screen reader.
      activity: 'Activity',
    },
    successScreen: {
      more: 'See the details',
      // Only heard, with a screen reader.
      copyValue(label: string) {
        return `Copy: ${label}`
      },
    },
    sunPath: {
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      // Only heard, with a screen reader.
      timeOfDay: 'Time of day',
    },
    swipeReply: {
      // Only heard, with a screen reader.
      stopReplying: 'Do not reply to this',
    },
    tag: {
      // Only heard, with a screen reader.
      removeTag(label: string) {
        return `Remove ${label}`
      },
    },
    tagsInput: {
      alreadyOnList(tag: string) {
        return `“${tag}” is already on the list.`
      },
      listIsFull: 'The list is full. Remove one to add another.',
      // Only heard, with a screen reader.
      removeTag(tag: string) {
        return `Remove ${tag}`
      },
    },
    tapeMeasure: {
      // Only heard, with a screen reader.
      length: 'Length',
    },
    taskToHour: {
      openTasks: 'Open tasks',
      howToPlace: 'Drag one onto the day, or press it and pick an hour',
      chooseHour(title: string) {
        return `Pick an hour for ${title}`
      },
      noOpenTasks: 'Every task has its hour',
      backToList: 'Back to the list',
      writeLength(minutes: number) {
        const hours = Math.floor(minutes / 60)
        const minutesLeft = minutes % 60

        if (hours == 0) {
          return `${minutesLeft} min`
        }

        if (minutesLeft == 0) {
          return `${hours} h`
        }

        return `${hours} h ${minutesLeft} min`
      },
      // Only heard, with a screen reader.
      backInList(title: string) {
        return `${title} is back in the list`
      },
    },
    tearTicket: {
      used: 'Used',
      // Only heard, with a screen reader.
      tearOffStub: 'Tear off the stub',
    },
    teleprompter: {
      empty: 'No text yet',
      paceUnit: 'wpm',
      play: 'Play',
      pause: 'Pause',
      startAgain: 'Start again',
      pace: 'Pace',
      spokenPace: function writePace(wordsPerMinute) {
        return `${wordsPerMinute} words per minute`
      },
      place: 'Place in the text',
      timeLeft: function writeTimeLeft(time) {
        return `${time} left`
      },
    },
    textEditors: {
      heading: 'Heading',
      bold: 'Bold',
      italic: 'Italic',
      strike: 'Strikethrough',
      bulletList: 'Bulleted list',
      orderedList: 'Numbered list',
      quote: 'Quote',
      code: 'Code',
      link: 'Link',
      address: 'Web address',
      wrongAddress: 'Type a whole address, like example.com',
      // Only heard, with a screen reader.
      image: 'Add a picture',
      redo: 'Redo',
      read: 'Read it finished',
      write: 'Go on writing',
      addLink: 'Add link',
      removeLink: 'Remove link',
      closeLink: 'Close without a link',
    },
    textLink: {
      // Only heard, with a screen reader, after the words of the link.
      leavesApp: 'opens outside the app',
    },
    themeToggle: {
      // Only heard, with a screen reader.
      lightThemeIsOn: 'Light theme is on',
      darkThemeIsOn: 'Dark theme is on',
    },
    thinkingTrail: {
      stepCount(count: number) {
        if (count == 1) {
          return '1 step'
        }

        return `${count} steps`
      },
      working: 'Working',
      failed: 'Failed',
      // Only heard, with a screen reader.
      waiting: 'Waiting',
    },
    thumbMenu: {
      // Only heard, with a screen reader.
      actions: 'Actions',
    },
    tideChart: {
      highTide: 'High tide',
      lowTide: 'Low tide',
      rising: 'Rising',
      falling: 'Falling',
      steady: 'Steady',
      risingUntil(time: string) {
        return `Rising until ${time}`
      },
      fallingUntil(time: string) {
        return `Falling until ${time}`
      },
      noHeight: 'No reading for this time',
      noTides: 'No tide times for this day',
      // Only heard, with a screen reader.
      tideOfDay: 'Tide of the day',
    },
    timePicker: {
      open: 'Choose a time',
      title: 'Time',
      confirm: 'Done',
      notATime(example: string) {
        return `Type a time like ${example}.`
      },
      movedTime(time: string) {
        return `Set to ${time}, the closest one you can choose.`
      },
    },
    timeSlots: {
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      left: '{count} left',
      fullDay: 'Every time on this day is taken',
      noTimes: 'No times on this day',
      nextFree: 'Next free on {day}',
      earlierFree: 'Still free on {day}',
      nothingFree: 'Nothing else is free at the moment.',
      timesIn: 'Times in {place}',
      failed: "The times didn't load.",
      // Only heard, with a screen reader.
      previousDays: 'Earlier days',
      nextDays: 'Later days',
      days: 'Days',
      freeIn: '{day}, free: {parts}',
      nothingFreeThen: '{day}, nothing free',
      taken: '{time}, taken',
    },
    timeZoneRibbon: {
      everyoneAtWork: 'Everyone is at work',
      dayBefore: 'Day before',
      nextDay: 'Next day',
      morning: 'AM',
      afternoon: 'PM',
      // Only heard, with a screen reader.
      time: 'Time',
    },
    tossBin: {
      emptyBin: 'The bin is empty',
      countInBin(count: number) {
        return `${count} in the bin`
      },
      // Only heard, with a screen reader.
      toss(name: string) {
        return `Toss ${name}`
      },
      takeBack(name: string) {
        return `Take ${name} back out`
      },
      tossedNews(name: string) {
        return `${name} is in the bin`
      },
      backNews(name: string) {
        return `${name} is back`
      },
    },
    tournamentBracket: {
      final: 'Final',
      semiFinals: 'Semi-finals',
      quarterFinals: 'Quarter-finals',
      roundOf: 'Round of {count}',
      thirdPlace: 'Third place',
      // Who can still get this place, such as "HAR or KES".
      eitherTeam: '{home} or {away}',
      noMatches: 'No matches yet',
    },
    treemap: {
      tooSmall: 'Too small for a name',
      empty: 'Nothing to show yet',
      // Only heard, with a screen reader.
      partsInside(count: number) {
        return `${count} parts inside`
      },
    },
    trendLine: {
      // Only heard, with a screen reader.
      up(change: string) {
        return `up ${change}`
      },
      down(change: string) {
        return `down ${change}`
      },
      unchanged: 'unchanged',
    },
    turningMedal: {
      // Only heard, with a screen reader.
      turn: 'Turn the medal over',
    },
    twoFactorScreen: {
      title: 'Add a second step',
      line: 'Then a stolen password is not enough to get into {account}.',
      passkey: 'Passkey',
      passkeyLine: 'Your face, your finger or your screen lock. The safest one.',
      app: 'Authenticator app',
      appLine: 'A new code every 30 seconds, even without a connection.',
      text: 'Text message',
      textLine: 'Easy, but a phone number can be taken over.',
      offline: "You're offline. Setting this up needs a connection.",
      addTitle: 'Add us to your app',
      addLine: 'Where is your authenticator app?',
      thisPhone: 'On this phone',
      otherDevice: 'On another device',
      openApp: 'Open my authenticator app',
      scan: 'Scan this with the app over there.',
      keyHere: 'Or copy this key and paste it into the app',
      keyThere: "Can't scan it? Type this key instead",
      added: "I've added it",
      phoneTitle: 'Where should the code go?',
      phoneLine: 'We use the number only for this.',
      phone: 'Phone number',
      phoneIncomplete: "The number isn't complete yet",
      sendCode: 'Send me a code',
      appCodeTitle: 'Type the code from your app',
      appCodeLine: 'It changes every 30 seconds. Take the one you see now.',
      textCodeTitle: 'Type the code',
      textCodeLine: 'We sent it to {phone}',
      code: 'Code',
      check: 'Turn it on',
      codeIncomplete: "The code isn't complete yet",
      clock:
        'Is the clock of your phone right? Set it to automatic, because the codes follow it.',
      sendAgain: 'Send a new code',
      sendAgainIn: 'New code in {time}',
      sentAgain: 'A new code is on its way',
      otherPhone: 'Use another number',
      recoveryTitle: 'Keep these codes',
      recoveryLine:
        "If you ever lose your phone, each one lets you in once. We can't show them again.",
      copyCodes: 'Copy all',
      saveCodes: 'Save as a file',
      goOn: 'Continue',
      notKept: "You haven't copied or saved them yet.",
      wroteDown: 'I wrote them down',
      doneTitle: 'Your second step is on',
      passkeyDone: 'On a new device we ask for your passkey.',
      appDone: 'On a new device we ask for a code from your app.',
      textDone: 'On a new device we send a code to {phone}.',
      failed: "That didn't go through. Check your connection and try again.",
      // Only heard, with a screen reader.
      place: 'Where your app is',
      qrCode: 'QR code with your key',
      loadingKey: 'Making your key',
      recoveryCodes: 'Recovery codes',
    },
    typingDots: {
      oneIsWriting(name: string) {
        return `${name} is writing`
      },
      twoAreWriting(first: string, second: string) {
        return `${first} and ${second} are writing`
      },
      twoAndOneOtherAreWriting(first: string, second: string) {
        return `${first}, ${second} and 1 other are writing`
      },
      twoAndOthersAreWriting(first: string, second: string, otherCount: number) {
        return `${first}, ${second} and ${otherCount} others are writing`
      },
    },
    undoButton: {
      jobDone: 'Done',
      // Only heard, with a screen reader.
      secondsToUndo(seconds: number) {
        return `${seconds} seconds to undo`
      },
      undone: 'Undone',
    },
    unlockScreen: {
      title: function writeTitle(name: string) {
        return `Welcome back, ${name}`
      },
      face: 'Look at your phone to unlock',
      fingerprint: 'Touch the sensor to unlock',
      passkey: 'Unlock with your passkey',
      pin: 'Enter your PIN',
      useFace: 'Use Face ID',
      useFingerprint: 'Use my fingerprint',
      usePasskey: 'Use my passkey',
      usePassword: 'Use my password',
      notMe: function writeNotMe(name: string) {
        return `Not ${name}?`
      },
      open: 'Unlocked',
      failed: 'That didn’t go through. Check your connection and try again.',
      // Only heard, with a screen reader.
      typed: function writeTyped(typedCount: number, pinLength: number) {
        return `${typedCount} of ${pinLength}`
      },
      keypad: 'PIN',
      deleteDigit: 'Delete',
      deletePin: 'Delete everything',
    },
    unreadCount: {
      // Only heard, with a screen reader.
      unread(count: number | null) {
        if (count == null) {
          return 'new'
        }

        return `${count} unread`
      },
    },
    utilityButton: {
      // Only heard, with a screen reader.
      edit: 'Edit',
      expand: 'Expand',
      more: 'More',
      settings: 'Settings',
    },
    videoFeed: {
      // Only heard, with a screen reader.
      play: 'Play',
      pause: 'Pause',
      positionInClip: 'Place in the clip',
      clipBefore: 'Clip before',
      nextClip: 'Next clip',
    },
    videoPlayer: {
      // Only heard, with a screen reader.
      play: 'Play',
      mute: 'Mute',
      unmute: 'Unmute',
      seek: 'Seek',
      volume: 'Volume',
      fullScreen: 'Full screen',
    },
    videoTrimmer: {
      start: 'Start',
      end: 'End',
      length: '{seconds} s',
      atLeast: 'at least {seconds} s',
      atMost: 'at most {seconds} s',
      fine: 'small steps',
      // Only heard, with a screen reader.
      playhead: 'Playhead',
      frameEarlier: 'One frame earlier',
      frameLater: 'One frame later',
      chooseHandle: 'Which end to move',
    },
    voiceDrawing: {
      tapToTalk: 'Tap to talk',
      listening: 'Listening',
      thinking: 'Thinking',
      speaking: 'Speaking',
      // Only heard, with a screen reader.
      stopTalking: 'Stop',
    },
    voiceNote: {
      holdHint: 'Hold to record',
      slideHint: 'Slide to cancel',
      releaseHint: 'Release to cancel',
      tooShortHint: 'Keep holding to record',
      recording: 'Recording',
      recordingCancelled: 'Recording cancelled',
      noteSent: 'Voice note sent',
      // Only heard, with a screen reader.
      record: 'Record a voice note',
      stopRecording: 'Stop recording',
      cancelRecording: 'Cancel recording',
      deleteNote: 'Delete',
      play: 'Play',
      pause: 'Pause',
      positionInNote: 'Place in the note',
      trimStart: 'Start of the note',
      trimEnd: 'End of the note',
    },
    waitingShutter: {
      question(name: string) {
        return `Do you still want ${name}?`
      },
      opensIn(seconds: number) {
        return `Opens in ${seconds} s`
      },
      notNow: 'Not now',
      pullHint: 'Or pull the shutter down',
      pushHint: 'Or push the shutter up',
      staysClosed(name: string) {
        return `${name} stays closed`
      },
      closedNote: 'Take your time',
      waitAgain: 'Open after a wait',
      // Only heard, with a screen reader.
      openNews(name: string) {
        return `${name} is open`
      },
    },
    waterfallChart: {
      end: 'End',
      change: 'Change',
      sinceStart: 'Since the start',
      // Only heard, with a screen reader.
      balance: 'balance',
      empty: 'No changes yet',
    },
    waveProgress: {
      // Only heard, with a screen reader.
      progress: 'Progress',
      paused: 'Paused',
    },
    weekStrip: {
      // Only heard, with a screen reader.
      previousWeek: 'Previous week',
      nextWeek: 'Next week',
      marked: function writeMarked(count: number) {
        return `${count} marked`
      },
    },
    weeklyHours: {
      closed: 'Closed',
      wholeDay: 'Open 24 hours',
      addHours: 'Add hours',
      copyHours: 'Copy to other days',
      copyTo(day: string) {
        return `Copy ${day} to`
      },
      closesNextDay(nextDay: string) {
        return `Closes on ${nextDay}`
      },
      sameTime: 'Opens and closes at the same time',
      overlap: 'Overlaps other hours of this day',
      runsIntoNextDay(nextDay: string) {
        return `Still open when ${nextDay} opens`
      },
      openUntil(time: string) {
        return `Open until ${time}`
      },
      openUntilDay(day: string, time: string) {
        return `Open until ${day}, ${time}`
      },
      opensToday(time: string) {
        return `Closed, opens at ${time}`
      },
      opensOnDay(day: string, time: string) {
        return `Closed, opens ${day} at ${time}`
      },
      alwaysOpen: 'Always open',
      alwaysClosed: 'Closed all week',
      // Only heard, with a screen reader.
      week: 'Opening hours',
      dayCopied(day: string) {
        return `${day} is copied`
      },
      opens(day: string, place: number) {
        return `${day}, hours ${place}, opens`
      },
      closes(day: string, place: number) {
        return `${day}, hours ${place}, closes`
      },
      removeHours(day: string, hours: string) {
        return `Remove ${hours} from ${day}`
      },
    },
    weighingScale: {
      empty: 'Nothing on the scale',
      level: 'Both sides weigh the same',
      heavier: function writeHeavier(sideName, amount) {
        return `${sideName} weighs ${amount} more`
      },
      scale: 'Scale',
      block: function writeBlock({ label, amount, sideName, otherSideName }) {
        return `${label}, weighs ${amount}, on ${sideName}. Move to ${otherSideName}`
      },
    },
    welcomeScreen: {
      start: 'Get started',
      signIn: 'I already have an account',
      // Only heard, with a screen reader.
      progress: 'Page {now} of {all}',
    },
    whatsNewScreen: {
      title: "What's new",
      version: 'Version {version}',
      open: 'Show me',
      opened: 'Seen',
      goOn: 'Continue',
    },
    wheelPicker: {
      title: 'Choose',
      confirm: 'Confirm',
    },
  },
})
