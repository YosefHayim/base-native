import words from '@/copy/pricing.json'

import { Film } from './film'
import { writeOffer } from './offer-words'

const copy = words.pieces
const shownPieces = [...copy.list, copy.freePiece]

export function PiecesShow({ canMove }: { canMove: boolean }) {
  return (
    <section aria-labelledby="pricing-pieces-title" id="pricing-pieces">
      <header>
        <h2 id="pricing-pieces-title">{writeOffer(copy.title)}</h2>
        <p>{copy.line}</p>
      </header>

      <div id="pricing-bench">
        {shownPieces.map(function showPiece({ slug, name, line }) {
          return (
            <figure data-piece={slug} key={slug}>
              <Film
                canMove={canMove}
                shape="screen"
                slug={slug}
                title={`${name}: ${line}`}
              />
              <figcaption>
                <h3>
                  {name}
                  {slug == copy.freePiece.slug && <span>{copy.free}</span>}
                </h3>
                <p>{line}</p>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
