import { BrandWord } from 'touchmade/brand-mark'
import { useDirection } from 'touchmade/direction'
import { Icon } from 'touchmade/icon'

import {
  CloseButton,
  type LookProps,
  SupportButton,
  SupportText,
} from '../look-parts'
import { supportWords } from '../words'

const LONGEST_RECEIPT = 3
const FREE = '0.00'

// A till prints what was copied, line by line, and the total is 0. Whoever
// points at the button gets one more line: a coffee.
export function FreeReceipt({ copiedNames, supportPage, onLeave }: LookProps) {
  const words = supportWords[useDirection()]
  const printedNames = copiedNames.slice(-LONGEST_RECEIPT)

  return (
    <section aria-label={words.invitation} className="receipt">
      <div className="receipt-room">
        <div className="receipt-paper">
          <div className="receipt-sheet">
            <BrandWord label="Touchmade" />

            <ul className="receipt-lines">
              {printedNames.map(function printLine(name) {
                return (
                  <li key={name}>
                    <bdi>{name}</bdi>
                    <span>{FREE}</span>
                  </li>
                )
              })}
            </ul>

            <p className="receipt-total">
              <span>{words.total}</span>
              <span>{FREE}</span>
            </p>

            <SupportText copiedCount={copiedNames.length} />

            {/* Still inside the till, until somebody points at the button. */}
            <p aria-hidden="true" className="receipt-coffee">
              <span>{words.coffee}</span>
              <span className="receipt-thanks">
                {words.thanks}
                <Icon
                  color="currentColor"
                  height={14}
                  name="heart"
                  width={14}
                />
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="receipt-till">
        <div className="receipt-slot" />
        <SupportButton supportPage={supportPage} onOpen={onLeave} />
        <CloseButton onClose={onLeave} />
      </div>
    </section>
  )
}
