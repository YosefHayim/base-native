import { useWords } from '../hooks/use-words'
import type { Guests } from './guest-picker-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    guestPicker: GuestPickerWords
  }
}

export interface GuestPickerWords {
  adults: string
  children: string
  rooms: string
  adultAge: (age: number) => string
  childAge: (age: number) => string
  roomSize: (guests: number) => string
  roomNeedsAdult: string
  neededRooms: (guests: number) => string
  mostGuests: (guests: number) => string
  mostChildren: (children: number) => string
  mostRooms: (rooms: number) => string
  ageOfChild: (child: number) => string
  chooseAge: string
  yearsOld: (age: number) => string
  summary: (adults: number, children: number, rooms: number | null) => string
  removeAdult: string
  addAdult: string
  removeChild: string
  addChild: string
  removeRoom: string
  addRoom: string
}

export const englishGuestPickerWords = {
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
}

// "2 adults, 1 child, 1 room", in the language of the app.
export function useGuestSummary(
  guests: Guests,
  { maxRooms }: { maxRooms?: number } = {},
): string {
  const words = useWords('guestPicker', englishGuestPickerWords)

  return writeGuestSummary(guests, words, maxRooms)
}

export function writeGuestSummary(
  { adults, childAges, rooms }: Guests,
  words: GuestPickerWords,
  maxRooms: number | undefined,
): string {
  if (maxRooms == 1) {
    return words.summary(adults, childAges.length, null)
  }

  return words.summary(adults, childAges.length, rooms)
}
