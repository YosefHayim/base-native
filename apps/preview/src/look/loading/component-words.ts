import type { SignName } from '../list/signs'

// The words of a page before the page itself is there.
export const componentWords: Record<SignName, string> = {
  'sign-in-screen':
    'The whole screen, for any backend. Your app gets the email and the password, and answers with nothing or with what is wrong.',
  button: 'Something you press to do an action, in six looks and eight sizes.',
  switch:
    'An on and off toggle for a setting that takes effect as soon as you press it, looking the same on every phone.',
  slider:
    'A thumb you drag along a track between a minimum and a maximum. Pass a list of numbers when the slider has more than one thumb.',
  calendar:
    'A month of days. Press its title to jump to another month or year. The arrows turn the page, and a range works the same way.',
  'date-picker':
    'Pick one day, a day with a time, or a span. Presets fill a span. A month can stand on its own or sit in a card.',
  dial: 'A knob you turn to set a time, a temperature or an amount.',
  'tape-measure': 'A tape you pull to set a height, a weight or any length.',
  'day-ring':
    'A day as a ring with two ends you drag, from bedtime to waking up.',
  'tear-ticket': 'A ticket with a stub you tear off along the dots to use it.',
  'scratch-card':
    'A foil cover you scratch away with your finger to see what is under it.',
  'seat-map': 'Pick places in a hall, a cinema or a plane, alone or together.',
  dialog:
    'A small window over the page for one short question or message. Use it when the person should answer before going on.',
  sheet:
    'A panel that slides in from any side of the screen. It is as large as its content, or rests at heights you choose.',
  tooltip:
    'A short note that appears beside a trigger after a hover or a press.',
  toast:
    'A short message that you can show from anywhere in the app. It comes out of the button that was pressed, and Undo sends it back.',
  tabs: 'Triggers that show one panel at a time.',
  table:
    'Rows and columns that scroll sideways when they need more room. Rows can sit tighter, with a line between them or a striped fill.',
  chart:
    'Amounts over time as a line, an area, bars, stacked bars, steps or dots. The type can change while people look.',
  avatar:
    "A person's photo, or a drawing of their own made from their name. The same name always gets the same drawing.",
  message:
    'One entry in a chat, with a picture or initials, a name, the words and a time.',
  skeleton: 'A pulsing placeholder shown while content is still loading.',
  'voice-orb':
    'A light woven from fine rings. It opens with the voice, turns inward to think and sends rings out to speak.',
  confetti:
    'A shower of paper for the moment something good happens. Put it inside any view and fire it from the press that earned it.',
}
