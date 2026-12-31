import { BookingShow } from '@/pricing/booking-show'
import { Buy } from '@/pricing/buy'
import { Claim } from '@/pricing/claim'
import { OtherLibraries } from '@/pricing/other-libraries'
import { PiecesShow } from '@/pricing/pieces-show'
import { Questions } from '@/pricing/questions'
import { Shelf } from '@/pricing/shelf'
import { pricingStyleSheet } from '@/pricing/style-sheet'
import { useFilmsMotion } from '@/pricing/use-films-motion'

// What lifetime access holds: every paid part at work, then the price.
export function PricingScreen() {
  const motion = useFilmsMotion()

  return (
    <div id="pricing-page">
      <style>{pricingStyleSheet}</style>
      <Claim />
      <Shelf
        canMove={motion.canMove}
        isPaused={motion.isPaused}
        wantsLessMotion={motion.wantsLessMotion}
        onPauseToggle={motion.handlePauseToggle}
      />
      <BookingShow canMove={motion.canMove} />
      <PiecesShow canMove={motion.canMove} />
      <Buy />
      <OtherLibraries />
      <Questions />
    </div>
  )
}
