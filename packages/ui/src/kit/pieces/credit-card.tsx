import { CreditCard } from 'touchmade/credit-card'

export function CreditCardPiece() {
  return (
    <CreditCard
      company="My bank"
      expiry="04/29"
      holder="Noa Levi"
      lastDigits="4242"
    />
  )
}
