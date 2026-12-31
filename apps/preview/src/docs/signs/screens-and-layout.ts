import { box, circle, dot, fullCircle, line } from 'touchmade/parts/icon-shapes'
import { readKitShapes } from './kit-shapes'
import type { ListSign } from './list-sign'
import { arriveFrom, draw, growFrom, shimmer, slide, turn } from './movements'

const MIDDLE = { x: 12, y: 12 }

// A large padlock, with room for one mark on its front.
const padlock = [
  box({ x: 4.25, y: 8.5, width: 15.5, height: 12, corner: 3.5 }),
  line('M8.25 8.5v-2a3.75 3.75 0 0 1 7.5 0v2'),
]

const personOnTheLeft = readKitShapes('person-add').slice(0, 2)

const screenSigns: Record<string, ListSign> = {
  'sign-up-screen': {
    still: personOnTheLeft,
    moving: readKitShapes('person-add').slice(2),
    movement: turn(90, { x: 18.25, y: 11 }),
  },
  'forgot-password-screen': {
    still: padlock,
    moving: [
      line('M10.25 12.5a1.75 1.75 0 1 1 2.75 1.5c-.65.4-1 .6-1 1.15'),
      dot(12, 17.75),
    ],
    movement: slide({ y: -1.5 }),
  },
  'email-code-screen': {
    still: [
      box({ x: 4.5, y: 3.5, width: 15, height: 10.5, corner: 3 }),
      line('M5.5 5.25L12 9.75l6.5-4.5'),
    ],
    moving: [
      dot(5.25, 18.75),
      dot(9.75, 18.75),
      dot(14.25, 18.75),
      dot(18.75, 18.75),
    ],
    movement: shimmer,
  },
  'new-password-screen': {
    still: padlock,
    moving: [line('M12 12v5M9.5 14.5h5')],
    movement: turn(90, { x: 12, y: 14.5 }),
  },
  'check-email-screen': {
    moving: readKitShapes('mail'),
    movement: slide({ y: -2 }),
  },
  'unlock-screen': {
    moving: readKitShapes('fingerprint'),
    movement: shimmer,
  },
  'two-factor-screen': {
    still: [
      box({ x: 3, y: 3, width: 9.75, height: 18, corner: 3 }),
      line('M7 17.25h1.75'),
    ],
    moving: [
      circle(18, 7.25, 3),
      line('M18 10.25v9.5M18 15.25h-2.5M18 19.75h-2.5'),
    ],
    movement: slide({ x: -2 }),
  },
  'identity-check-screen': {
    still: readKitShapes('scan').slice(0, 2),
    moving: [
      dot(9.25, 10.25),
      dot(14.75, 10.25),
      line('M8.75 14a4 4 0 0 0 6.5 0'),
    ],
    movement: growFrom(MIDDLE),
  },
  'delete-account-screen': {
    still: personOnTheLeft,
    moving: [line('M16 8.75l4.5 4.5M20.5 8.75L16 13.25')],
    movement: growFrom({ x: 18.25, y: 11 }, 0.5),
  },
  'welcome-screen': {
    still: [
      line(
        'M7.5 3.25h9a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-1.75L12 20.75l-2.75-3.5H7.5a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z',
      ),
    ],
    moving: [
      line('M8 7.25v6M8 10.25h4M12 7.25v6'),
      line('M16 10.5v2.75'),
      dot(16, 7.5),
    ],
    movement: slide({ y: -1.25 }),
  },
  'questions-screen': {
    still: [fullCircle],
    moving: readKitShapes('help').slice(1),
    movement: slide({ y: -1.5 }),
  },
  'ask-permission-screen': {
    moving: readKitShapes('shield'),
    movement: growFrom(MIDDLE),
  },
  'privacy-choices-screen': {
    moving: [
      line(
        'M12 3.5a8.5 8.5 0 1 0 8.5 8.5 3.25 3.25 0 0 1-4-4A3.5 3.5 0 0 1 12 3.5z',
      ),
      dot(8.5, 10),
      dot(9.75, 15.75),
      dot(14.5, 14.25),
    ],
    movement: turn(-30),
  },
  'paywall-screen': {
    still: [line('M6 20.25h12')],
    moving: [line('M3.75 6.75l4 4L12 4l4.25 6.75 4-4L18.5 16.5h-13z')],
    movement: slide({ y: -2 }),
  },
  'whats-new-screen': {
    moving: readKitShapes('spark'),
    movement: turn(90),
  },
  'dashboard-screen': {
    still: [box({ x: 4, y: 4, width: 16, height: 6.5, corner: 2.5 })],
    moving: [
      box({ x: 4, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
      box({ x: 13.5, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
    ],
    movement: arriveFrom({ y: 3 }),
  },
  'search-screen': {
    moving: readKitShapes('search'),
    movement: slide({ x: -2, y: -2 }),
  },
  'notifications-screen': {
    moving: readKitShapes('bell'),
    movement: turn(16, { x: 12, y: 4.5 }),
  },
  'settings-screen': {
    moving: readKitShapes('settings'),
    movement: shimmer,
  },
  'profile-screen': {
    moving: readKitShapes('person'),
    movement: slide({ y: -2 }),
  },
  'edit-profile-screen': {
    still: [
      circle(9.5, 8, 3.75),
      line('M3.5 19.5c.4-3.3 2.8-4.75 6-4.75.6 0 1.2.05 1.75.15'),
    ],
    moving: [line('M12.5 20.5l.6-2.6 5.4-5.4a1.4 1.4 0 0 1 2 2l-5.4 5.4z')],
    movement: slide({ x: 1.5, y: -1.5 }),
  },
  'invite-screen': {
    still: readKitShapes('people').slice(0, 2),
    moving: readKitShapes('people').slice(2),
    movement: arriveFrom({ x: 3 }),
  },
  'feedback-screen': {
    still: readKitShapes('chat'),
    moving: [
      dot(9.25, 8.5),
      dot(14.75, 8.5),
      line('M8.5 11.25a4.5 4.5 0 0 0 7 0'),
    ],
    movement: slide({ y: -1.25 }),
  },
  'article-screen': {
    still: [
      line(
        'M16.5 17.25v-11A1.75 1.75 0 0 0 14.75 4.5H5.5a1.75 1.75 0 0 0-1.75 1.75v11a2.25 2.25 0 0 0 2.25 2.25h12.25',
      ),
      line('M16.5 9h2.75a1 1 0 0 1 1 1v7.5a1.875 1.875 0 0 1-3.75 0'),
      box({ x: 7, y: 7.75, width: 6.25, height: 4.25, corner: 1 }),
    ],
    moving: [line('M7 15.5h6.25')],
    movement: draw,
  },
  'help-screen': {
    moving: [
      fullCircle,
      line('M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0z'),
      line('M14.5 9.5L18 6M9.5 9.5L6 6M9.5 14.5L6 18M14.5 14.5L18 18'),
    ],
    movement: turn(45),
  },
  'legal-screen': {
    still: [line('M12 3.75V20M8.5 20h7')],
    moving: [
      line('M5.5 7h13'),
      line('M5.5 7l2.75 7.25a2.75 2.75 0 0 1-5.5 0z'),
      line('M18.5 7l2.75 7.25a2.75 2.75 0 0 1-5.5 0z'),
    ],
    movement: turn(7, { x: 12, y: 7 }),
  },
  'inbox-screen': {
    still: [
      line(
        'M3.75 13.5L6.3 6.6A2.5 2.5 0 0 1 8.65 5h6.7a2.5 2.5 0 0 1 2.35 1.6l2.55 6.9v3a2.5 2.5 0 0 1-2.5 2.5H6.25a2.5 2.5 0 0 1-2.5-2.5z',
      ),
    ],
    moving: [line('M3.75 13.5h4.5l1.25 2.25h5l1.25-2.25h4.5')],
    movement: draw,
  },
  'conversation-screen': {
    still: [
      line(
        'M6.5 3.25h5.75a3 3 0 0 1 3 3V9.5a3 3 0 0 1-3 3H9.5l-3.75 3v-3.1A3 3 0 0 1 3.5 9.5V6.25a3 3 0 0 1 3-3z',
      ),
    ],
    moving: [
      line(
        'M12 9.5h5.5a3 3 0 0 1 3 3v2.75a3 3 0 0 1-2.25 2.9v2.85l-3.5-2.75H12a3 3 0 0 1-3-3V12.5a3 3 0 0 1 3-3z',
      ),
    ],
    movement: arriveFrom({ x: 3, y: 2 }),
    isInFront: true,
  },
  'incoming-call-screen': {
    still: readKitShapes('phone'),
    moving: [
      line('M14 7.5a3.5 3.5 0 0 1 2.5 2.5'),
      line('M14 3.75A7.25 7.25 0 0 1 20.25 10'),
    ],
    movement: shimmer,
  },
  'call-screen': {
    moving: readKitShapes('phone'),
    movement: turn(16),
  },
  'cart-screen': {
    moving: readKitShapes('cart'),
    movement: slide({ x: 2.5 }),
  },
  'checkout-screen': {
    still: [
      line(
        'M5.5 8h13l1 10a2.25 2.25 0 0 1-2.25 2.5H6.75A2.25 2.25 0 0 1 4.5 18z',
      ),
      line('M8.5 8V7a3.5 3.5 0 0 1 7 0v1'),
    ],
    moving: [line('M8.75 14.25L11 16.5l4.25-4.5')],
    movement: draw,
  },
  'order-tracking-screen': {
    moving: [
      line('M5.25 17h-.5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 2 2V17'),
      line('M9.75 17H15'),
      line(
        'M14.25 9.5h3a2 2 0 0 1 1.65.9l2 3a2 2 0 0 1 .35 1.1V15.5A1.5 1.5 0 0 1 19.75 17h-.25',
      ),
      circle(7.5, 17.25, 2.25),
      circle(17.25, 17.25, 2.25),
    ],
    movement: slide({ x: 2 }),
  },
  'success-screen': {
    still: [fullCircle],
    moving: readKitShapes('check-circle').slice(1),
    movement: draw,
  },
  'problem-screen': {
    moving: readKitShapes('warning'),
    movement: turn(9, { x: 12, y: 20 }),
  },
}

const actionSigns: Record<string, ListSign> = {
  'button-group': {
    still: [box({ x: 2.75, y: 7, width: 18.5, height: 10, corner: 3.5 })],
    moving: [line('M9 7v10'), line('M15 7v10')],
    movement: draw,
  },
  'floating-button': {
    still: [line('M8 21h8')],
    moving: [circle(12, 10.5, 7.5), line('M12 7.25v6.5M8.75 10.5h6.5')],
    movement: slide({ y: -1.75 }),
  },
  'speed-dial': {
    still: [circle(15.5, 15.5, 5.25), line('M15.5 13v5M13 15.5h5')],
    moving: [circle(15.5, 5, 2), circle(8, 8, 2), circle(5, 15.5, 2)],
    movement: arriveFrom({ x: 3, y: 3 }),
  },
  'confirm-slider': {
    still: [box({ x: 4, y: 8.25, width: 17.25, height: 7.5, corner: 3.75 })],
    moving: [circle(8.5, 12, 5.75), line('M7.25 9.25L10 12l-2.75 2.75')],
    movement: slide({ x: 6.75 }),
    isInFront: true,
  },
  toggle: {
    still: [box({ x: 4, y: 4, width: 16, height: 16, corner: 4 })],
    moving: [line('M9.5 8h3a2 2 0 0 1 0 4h-3zM9.5 12H13a2 2 0 0 1 0 4H9.5z')],
    movement: growFrom(MIDDLE),
  },
  'toggle-group': {
    still: [
      line('M5.75 8.5h4M5.75 12h2M5.75 15.5h4'),
      line('M15.5 8.5h4.5M16.75 12h2M15.5 15.5h4.5'),
    ],
    moving: [box({ x: 3, y: 4.5, width: 9.5, height: 15, corner: 3 })],
    movement: slide({ x: 9.75 }),
  },
  'theme-toggle': {
    still: [line('M12 3.5a8.5 8.5 0 0 1 0 17z')],
    moving: [
      line('M12 8a4 4 0 0 0 0 8'),
      line('M7 7L5.75 5.75'),
      line('M5 12H3.25'),
      line('M7 17l-1.25 1.25'),
    ],
    movement: shimmer,
  },
  'copy-button': {
    still: readKitShapes('copy').slice(1),
    moving: readKitShapes('copy').slice(0, 1),
    movement: arriveFrom({ x: -4, y: -4 }),
  },
  'utility-buttons': {
    // Copy, close, edit and more.
    moving: [
      line(
        'M4.75 5.75h2.5a1.5 1.5 0 0 1 1.5 1.5v2.5a1.5 1.5 0 0 1-1.5 1.5h-2.5a1.5 1.5 0 0 1-1.5-1.5v-2.5a1.5 1.5 0 0 1 1.5-1.5zM6.25 3h3.5a1.75 1.75 0 0 1 1.75 1.75v3.5',
      ),
      line('M15.25 4.5l5 5M20.25 4.5l-5 5'),
      line('M3.5 20.75l.6-2.6 4.9-4.9 2 2-4.9 4.9z'),
      dot(14, 17.25),
      dot(17.25, 17.25),
      dot(20.5, 17.25),
    ],
    movement: shimmer,
  },
  'social-button': {
    // The letter people know from "Continue with Google".
    moving: [line('M18 6a8.5 8.5 0 1 0 2.5 6h-8')],
    movement: turn(-20),
  },
  'mobile-app-store-buttons': {
    still: [
      line(
        'M8.25 7.5a2.75 2.75 0 0 0-2.75 2.75v7.5A2.75 2.75 0 0 0 8.25 20.5h7.5a2.75 2.75 0 0 0 2.75-2.75v-7.5a2.75 2.75 0 0 0-2.75-2.75',
      ),
      line('M10.75 17.5h2.5'),
    ],
    moving: [line('M12 3v10.5M8.75 10.25L12 13.5l3.25-3.25')],
    movement: arriveFrom({ y: -4 }),
  },
  'play-button': {
    moving: readKitShapes('play'),
    movement: slide({ x: 2 }),
  },
  'menu-button': {
    // Its three lines are one thread, so the pen draws them one after the other.
    moving: [line('M4 7h16'), line('M4 12h16'), line('M4 17h10')],
    movement: draw,
  },
  'undo-button': {
    moving: readKitShapes('undo'),
    movement: turn(-25),
  },
  'thumb-menu': {
    still: [
      line(
        'M9.5 14.75v-5.5a1.75 1.75 0 0 1 3.5 0v3.9l4.4 1a2.5 2.5 0 0 1 1.9 2.9l-.7 3.7H12l-4.4-3.9a1.45 1.45 0 0 1 1.9-2.1z',
      ),
    ],
    moving: [
      dot(5.25, 9.5),
      dot(7, 5.5),
      dot(11.25, 3.75),
      dot(15.5, 5.5),
      dot(17.25, 9.5),
    ],
    movement: arriveFrom({ y: 4 }),
  },
  'selection-bar': {
    still: [
      box({ x: 3.25, y: 3.25, width: 7.5, height: 7.5, corner: 2.25 }),
      line('M5.25 7l1.25 1.25 2.25-2.5'),
      line('M14.5 7h6'),
    ],
    moving: [
      box({ x: 2.75, y: 14, width: 18.5, height: 7, corner: 3.5 }),
      dot(7.5, 17.5),
      dot(12, 17.5),
      dot(16.5, 17.5),
    ],
    movement: arriveFrom({ y: 3 }),
  },
  'split-button': {
    still: [
      box({ x: 2.75, y: 7, width: 9.25, height: 10, corner: 3 }),
      box({ x: 14, y: 7, width: 7.25, height: 10, corner: 2.5 }),
    ],
    moving: [line('M16 11.25l1.625 1.625 1.625-1.625')],
    movement: slide({ y: 1.75 }),
  },
  'morph-button': {
    // The button turns into its menu.
    still: [
      box({ x: 3.5, y: 3.25, width: 17, height: 14.75, corner: 4 }),
      line('M7.5 7.5h9M7.5 11.25h5'),
    ],
    moving: [box({ x: 6.5, y: 15, width: 11, height: 5.75, corner: 2.875 })],
    movement: slide({ y: -5 }),
    isInFront: true,
  },
  'floating-toolbar': {
    still: [line('M7.5 19.5h9')],
    moving: [
      box({ x: 2.75, y: 4.5, width: 18.5, height: 10, corner: 5 }),
      circle(7.25, 9.5, 1.75),
      line('M12 7.5v4'),
      line('M15.5 7.75L17.25 9.5l-1.75 1.75'),
    ],
    movement: slide({ y: -1.5 }),
  },
  'floating-bubble': {
    still: [box({ x: 3, y: 3, width: 12.5, height: 18, corner: 3.5 })],
    moving: [
      line(
        'M15.25 6.25a5.25 5.25 0 1 0 2.5 9.85l3 .9-.9-3a5.25 5.25 0 0 0-4.6-7.75z',
      ),
    ],
    movement: slide({ y: 3 }),
    isInFront: true,
  },
  'add-to-calendar': {
    still: readKitShapes('calendar'),
    moving: [line('M12 12.75v5M9.5 15.25h5')],
    movement: arriveFrom({ y: -4 }),
  },
}

const navigationSigns: Record<string, ListSign> = {
  'tab-bar': {
    still: [
      box({ x: 4, y: 3.5, width: 16, height: 17, corner: 3.5 }),
      line('M4 14h16'),
    ],
    moving: [dot(8, 17.25), dot(12, 17.25), dot(16, 17.25)],
    movement: shimmer,
  },
  'nav-bar': {
    still: [line('M12 9h8.5'), line('M3.5 18h17')],
    moving: [line('M8 5L4 9l4 4')],
    movement: slide({ x: -1.25 }),
  },
  'app-bar': {
    still: [
      // A bar above the page. The section footer is the same from below.
      box({ x: 2.75, y: 3.25, width: 18.5, height: 9.5, corner: 3 }),
      line('M6.5 8h4'),
      line('M4.5 16.75h15M4.5 20.5h8'),
    ],
    moving: [line('M16.25 6v4M14.25 8h4')],
    movement: turn(90, { x: 16.25, y: 8 }),
  },
  sidebar: {
    still: [
      box({ x: 3.5, y: 4.5, width: 17, height: 15, corner: 3.5 }),
      line('M10 4.5v15'),
    ],
    moving: [dot(6.75, 8.5), dot(6.75, 12), dot(6.75, 15.5)],
    movement: arriveFrom({ x: -2.5 }),
  },
  'account-switcher': {
    // A person, and the two ways to another one.
    still: personOnTheLeft,
    moving: [line('M15.75 9l2.75-2.75 2.75 2.75M15.75 14l2.75 2.75 2.75-2.75')],
    movement: slide({ y: 1.5 }),
  },
  'header-navigation': {
    still: [
      box({ x: 3, y: 4.5, width: 18, height: 15, corner: 3.5 }),
      line('M3 10.5h18'),
      dot(6.75, 7.5),
    ],
    moving: [line('M11 7.5h.75'), line('M14 7.5h.75'), line('M17 7.5h.75')],
    movement: shimmer,
  },
  'navigation-menu': {
    still: [line('M4 5h5M13 5h1.5M18.5 5H20')],
    moving: [
      box({ x: 3, y: 9.5, width: 18, height: 11, corner: 3 }),
      line('M12 9.5v11'),
    ],
    movement: arriveFrom({ y: -3 }),
  },
  menubar: {
    moving: readKitShapes('menu'),
    movement: slide({ x: 2 }),
  },
  command: {
    moving: [
      line(
        'M9 6.25A2.75 2.75 0 1 0 6.25 9h11.5A2.75 2.75 0 1 0 15 6.25v11.5A2.75 2.75 0 1 0 17.75 15H6.25A2.75 2.75 0 1 0 9 17.75z',
      ),
    ],
    movement: turn(90),
  },
  breadcrumb: {
    still: [
      line(
        'M2.75 11.25L6.75 7.5l4 3.75v4a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5z',
      ),
      dot(20, 12.5),
    ],
    moving: [line('M13.75 9.5l3 3-3 3')],
    movement: slide({ x: 1.5 }),
  },
  'text-link': {
    // A line of text with underlined words in it, and the way out.
    still: [line('M2.75 18.75h10'), line('M2.75 13.5h4.5l2.25-6 2.25 6')],
    moving: [line('M15 11l5.5-5.5M16 5.5h4.5V10')],
    movement: slide({ x: 1.5, y: -1.5 }),
  },
  pagination: {
    still: [
      box({ x: 7.75, y: 7.5, width: 8.5, height: 9, corner: 2.5 }),
      line('M5 9.25L2.75 12 5 14.75M19 9.25L21.25 12 19 14.75'),
    ],
    moving: [line('M11.25 10.5l1.25-.75v4.5')],
    movement: arriveFrom({ x: 2.5 }),
  },
  'list-footer': {
    still: [line('M3.5 4h17M3.5 8.5h17')],
    moving: [line('M12 12.5a4.25 4.25 0 1 0 4.25 4.25')],
    movement: turn(95, { x: 12, y: 16.75 }),
  },
  stepper: {
    still: [circle(7, 12, 4.25), line('M5.25 12h3.5'), circle(17, 12, 4.25)],
    moving: [line('M17 10.25v3.5M15.25 12h3.5')],
    movement: turn(90, { x: 17, y: 12 }),
  },
  'progress-steps': {
    still: [
      circle(7, 12, 4.25),
      line('M5.25 12.25l1.25 1.25 2.25-2.5'),
      circle(18.25, 12, 2.75),
    ],
    moving: [line('M11.25 12h4.25')],
    movement: draw,
  },
  'index-bar': {
    still: [
      line('M3.5 5.5h7M3.5 12h7M3.5 18.5h7'),
      line('M14.5 9.75l3-6.5 3 6.5M15.5 7.5h4'),
    ],
    moving: [line('M15 14.25h5l-5 6.25h5')],
    movement: arriveFrom({ y: -3 }),
  },
  'scroll-progress': {
    still: [
      box({ x: 3.5, y: 3.5, width: 12.5, height: 17, corner: 3 }),
      line('M7 8h5.5M7 12h5.5M7 16h3'),
    ],
    moving: [line('M20.25 4v9.5')],
    movement: draw,
  },
}

const overlaySigns: Record<string, ListSign> = {
  'alert-dialog': {
    still: [box({ x: 3.5, y: 4, width: 17, height: 16, corner: 4 })],
    moving: [line('M12 8v4.75'), dot(12, 16)],
    movement: growFrom({ x: 12, y: 16 }, 0.6),
  },
  'action-sheet': {
    moving: [
      box({ x: 3.5, y: 3, width: 17, height: 11, corner: 3 }),
      line('M3.5 8.5h17'),
      line('M10 17l4 4M14 17l-4 4'),
    ],
    movement: arriveFrom({ y: 3 }),
  },
  popover: {
    moving: [
      line(
        'M9.25 7L12 3.75 14.75 7H17a3.5 3.5 0 0 1 3.5 3.5v6.25a3.5 3.5 0 0 1-3.5 3.5H7a3.5 3.5 0 0 1-3.5-3.5V10.5A3.5 3.5 0 0 1 7 7z',
      ),
      line('M7.75 11.75h8.5M7.75 15.5h5'),
    ],
    movement: growFrom({ x: 12, y: 3.75 }),
  },
  'hover-card': {
    still: [
      box({ x: 3.5, y: 3.75, width: 15, height: 12.5, corner: 3.5 }),
      line('M7.25 8h6'),
    ],
    moving: [line('M11.75 11.25l9 3.25-4 1.75-1.75 4z')],
    movement: slide({ x: -2.5, y: -2.5 }),
    isInFront: true,
  },
  'dropdown-menu': {
    still: [
      box({ x: 3, y: 3.25, width: 18, height: 6.5, corner: 3.25 }),
      line('M14.75 5.75l1.5 1.5 1.5-1.5'),
      line('M5.25 9.75v8a3 3 0 0 0 3 3h7.5a3 3 0 0 0 3-3v-8'),
    ],
    moving: [line('M9 13.25h6'), line('M9 17h3.5')],
    movement: arriveFrom({ y: -3 }),
  },
  'context-menu': {
    still: [circle(5.25, 5.25, 2.25)],
    moving: [
      box({ x: 9, y: 7, width: 12, height: 13.75, corner: 3 }),
      line('M12.5 11.75h5M12.5 16h3'),
    ],
    movement: growFrom({ x: 9, y: 7 }),
  },
  hint: {
    still: [
      line(
        'M9 16.75c0-1.8-3.25-3.1-3.25-7a6.25 6.25 0 0 1 12.5 0c0 3.9-3.25 5.2-3.25 7z',
      ),
      line('M10 20.5h4'),
    ],
    moving: [line('M12 16.75v-4.25M9.75 10.25L12 12.5l2.25-2.25')],
    movement: draw,
  },
  'feature-tour': {
    still: [line('M12 3v1.75M12 9.75v2.5M12 17.25V21')],
    moving: [
      line('M6 4.75h10.25l3.25 2.5-3.25 2.5H6z'),
      line('M18 12.25H7.75l-3.25 2.5 3.25 2.5H18z'),
    ],
    movement: slide({ x: 2 }),
  },
  'image-viewer': {
    still: [
      box({ x: 3.25, y: 3.25, width: 15, height: 14, corner: 3.5 }),
      dot(8, 7.75),
      line('M3.25 14l3.5-2.75 3.5 2.75'),
    ],
    moving: [circle(14.75, 13.75, 4), line('M17.75 16.75l3 3')],
    movement: slide({ x: -4, y: -1 }),
    isInFront: true,
  },
  'expanding-card': {
    still: [box({ x: 8, y: 8, width: 8, height: 8, corner: 2.25 })],
    moving: [
      line('M16.25 3.5h4.25v4.25M20.5 3.5L18 6'),
      line('M7.75 20.5H3.5v-4.25M3.5 20.5L6 18'),
    ],
    movement: growFrom(MIDDLE),
  },
  'share-sheet': {
    moving: readKitShapes('share'),
    movement: growFrom({ x: 6.5, y: 12 }),
  },
}

const layoutSigns: Record<string, ListSign> = {
  card: {
    still: [
      box({ x: 4, y: 3.5, width: 16, height: 17, corner: 3.5 }),
      line('M4 10.5h16'),
    ],
    moving: [line('M7.75 14h8.5'), line('M7.75 17h4.5')],
    movement: draw,
  },
  'profile-header': {
    still: [
      box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 4 }),
      line('M3.5 14h17'),
      circle(8.5, 8.75, 1.75),
    ],
    moving: [line('M13 8.75h3.75')],
    movement: draw,
  },
  item: {
    still: [
      line('M3 4h18M3 20h18'),
      box({ x: 3, y: 8.25, width: 7.5, height: 7.5, corner: 2.25 }),
    ],
    moving: [line('M14.25 9.75h6.5'), line('M14.25 14.25h3.5')],
    movement: arriveFrom({ x: -3 }),
  },
  'swipe-action': {
    still: [box({ x: 12.75, y: 6, width: 8.5, height: 12, corner: 3.5 })],
    moving: [
      box({ x: 2.75, y: 6, width: 12.5, height: 12, corner: 3.5 }),
      line('M11.5 12H6.25M8.5 9.75L6.25 12l2.25 2.25'),
    ],
    movement: slide({ x: 4 }),
    isInFront: true,
  },
  accordion: {
    still: [
      line('M3.5 5h8M15.5 6.25L18 3.75l2.5 2.5'),
      line('M3.5 19h8M15.5 17.75L18 20.25l2.5-2.5'),
    ],
    moving: [box({ x: 3.5, y: 9, width: 17, height: 6, corner: 2 })],
    movement: arriveFrom({ y: -3 }),
  },
  collapsible: {
    still: [line('M3.5 12h17')],
    moving: [
      line('M8.25 3.75L12 7.5l3.75-3.75'),
      line('M8.25 20.25L12 16.5l3.75 3.75'),
    ],
    movement: growFrom(MIDDLE, 1.25),
  },
  'show-more': {
    still: [line('M3.5 5h17M3.5 10h10')],
    moving: [line('M8 15.25l4 4 4-4')],
    movement: slide({ y: 1.75 }),
  },
  carousel: {
    moving: [
      line('M3.25 7.5v9'),
      box({ x: 7, y: 4.25, width: 10, height: 15.5, corner: 3 }),
      line('M20.75 7.5v9'),
    ],
    movement: arriveFrom({ x: 3 }),
  },
  'page-header': {
    still: [line('M4.25 4.5v9.75M4.25 9.375h7.5M11.75 4.5v9.75')],
    moving: [line('M16 14.25h4.5'), line('M3.5 19h17')],
    movement: draw,
  },
  'section-header': {
    still: [
      line('M3.5 6.5h7'),
      box({ x: 3.5, y: 13, width: 7.25, height: 7.25, corner: 2 }),
      box({ x: 13.25, y: 13, width: 7.25, height: 7.25, corner: 2 }),
    ],
    moving: [line('M14.5 6.5h6M17.75 3.75L20.5 6.5l-2.75 2.75')],
    movement: slide({ x: 1.25 }),
  },
  'section-footer': {
    still: [
      box({ x: 2.75, y: 11.25, width: 18.5, height: 9.5, corner: 3 }),
      line('M4.5 3.5h15M4.5 7.25h8'),
    ],
    moving: [line('M13 16l1.75 1.75 3.25-3.5')],
    movement: draw,
  },
  'inline-cta': {
    still: [
      box({ x: 2.75, y: 5, width: 18.5, height: 14, corner: 4 }),
      line('M6.5 10h3.5M6.5 14h2'),
    ],
    moving: [line('M12.75 12h5M15.25 9.25L18 12l-2.75 2.75')],
    movement: slide({ x: 1.25 }),
  },
  separator: {
    still: [
      box({ x: 5, y: 3, width: 14, height: 5.5, corner: 2 }),
      box({ x: 5, y: 15.5, width: 14, height: 5.5, corner: 2 }),
    ],
    moving: [line('M3 12h18')],
    movement: draw,
  },
  'scroll-area': {
    still: [
      box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 4 }),
      line('M7.5 8h4.5M7.5 12h4.5M7.5 16h4.5'),
    ],
    moving: [line('M16.75 7.5v4')],
    movement: slide({ y: 5 }),
  },
  resizable: {
    still: [box({ x: 3.25, y: 4.5, width: 17.5, height: 15, corner: 3.5 })],
    moving: [
      line('M12 4.5v15'),
      line('M8.75 9.5L6.25 12l2.5 2.5M15.25 9.5l2.5 2.5-2.5 2.5'),
    ],
    movement: slide({ x: 2 }),
  },
  'aspect-ratio': {
    still: [box({ x: 3, y: 5, width: 18, height: 14, corner: 3.5 })],
    moving: [line('M7 11.75V9h2.75M17 12.25V15h-2.75')],
    movement: growFrom(MIDDLE),
  },
  'background-pattern': {
    still: [box({ x: 4, y: 4, width: 16, height: 16, corner: 4 })],
    moving: [
      line('M4 14.5a5.5 5.5 0 0 1 5.5 5.5'),
      line('M4 9.75A10.25 10.25 0 0 1 14.25 20'),
      line('M5.25 5.25A15 15 0 0 1 18.75 18.75'),
    ],
    movement: draw,
  },
  direction: {
    moving: [
      line('M4 7.5h16M16.5 4L20 7.5 16.5 11'),
      line('M20 16.5H4M7.5 13L4 16.5 7.5 20'),
    ],
    movement: shimmer,
  },
  masonry: {
    moving: [
      box({ x: 3.5, y: 3.5, width: 7.25, height: 10, corner: 2.25 }),
      box({ x: 13.25, y: 3.5, width: 7.25, height: 4.5, corner: 2 }),
      box({ x: 3.5, y: 16, width: 7.25, height: 4.5, corner: 2 }),
      box({ x: 13.25, y: 10.5, width: 7.25, height: 10, corner: 2.25 }),
    ],
    movement: arriveFrom({ y: 3 }),
  },
  glass: {
    still: [box({ x: 4, y: 3.5, width: 16, height: 17, corner: 4 })],
    moving: [line('M7.75 11.25l4.5-4.5'), line('M8.25 16.25l7.5-7.5')],
    movement: slide({ x: 3, y: 2 }),
  },
  'parallax-header': {
    still: [circle(5.75, 6, 2.25), line('M9.5 19.5l6-12.5 5.5 12.5z')],
    moving: [line('M3 19.5l5.75-7.75 5.75 7.75z')],
    movement: slide({ x: 2.5 }),
    isInFront: true,
  },
  'sortable-grid': {
    still: [
      box({ x: 3.25, y: 6, width: 6.25, height: 6.25, corner: 2 }),
      box({ x: 3.25, y: 14.75, width: 6.25, height: 6.25, corner: 2 }),
      box({ x: 12, y: 14.75, width: 6.25, height: 6.25, corner: 2 }),
    ],
    moving: [box({ x: 14.5, y: 3, width: 6.25, height: 6.25, corner: 2 })],
    movement: slide({ x: -2.5, y: 3 }),
  },
  'scroll-fade': {
    // The frame gets lost where there is more to see.
    still: [
      line('M4 13V7.25a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4V13'),
      line('M8 8h8M8 12.5h8'),
      dot(4, 16.5),
      dot(20, 16.5),
      dot(4, 20),
      dot(20, 20),
    ],
    moving: [line('M9 17l3 3 3-3')],
    movement: slide({ y: -1.5 }),
  },
  'split-view': {
    still: [box({ x: 2.75, y: 4, width: 6.75, height: 16, corner: 2.5 })],
    moving: [box({ x: 12.25, y: 4, width: 9, height: 16, corner: 3 })],
    movement: arriveFrom({ x: 3 }),
  },
}

// List 1: screens, actions, navigation, overlays and layout.
export const screensAndLayoutSigns: Record<string, ListSign> = {
  ...screenSigns,
  ...actionSigns,
  ...navigationSigns,
  ...overlaySigns,
  ...layoutSigns,
}
