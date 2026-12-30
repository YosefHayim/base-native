import { sampleColors } from './sample-green'

const rules = [
  // A dark card in both looks of the page. Its own names turn the button white.
  '#next-access-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:64px;align-items:center;justify-content:center;max-width:1040px;margin:0 auto;padding:40px 56px;border:1px solid #2f4a3a;border-radius:36px;background:linear-gradient(150deg,#22382b 0%,#14201a 52%,#0c120f 100%);box-shadow:0 40px 90px -40px rgba(20,50,32,.6);scroll-margin-top:110px}',
  '#next-other-prices{width:100%;max-width:1040px;margin:56px auto 0}',
  '#rows-below #next-other-prices h3{font-size:28px;font-weight:400;line-height:34px;color:var(--tm-foreground)}',
  '#rows-below #next-other-prices p{margin-top:8px;font-size:15px;line-height:22px}',
  '#rows-below #next-other-prices ul{display:grid;gap:6px;margin-top:20px;padding:0;list-style:none}',
  '#next-other-prices li{display:grid;grid-template-columns:280px minmax(0,1fr) 80px;gap:4px 20px;align-items:center;min-height:44px;color:var(--tm-foreground);font-size:16px}',
  '#next-other-prices a{color:inherit;text-underline-offset:4px;line-height:24px}',
  '#next-other-prices li>span{display:block;height:14px}',
  '#next-other-prices i{display:block;height:100%;border-radius:7px;background:var(--tm-border)}',
  '#next-other-prices b{text-align:end;font-variant-numeric:tabular-nums}',
  '#next-other-prices [data-ours] i{background:#3f6b4f}',
  '#next-other-prices [data-ours]{font-weight:600}',
  '@media (width < 860px){#next-other-prices li{grid-template-columns:minmax(0,1fr) auto;padding:6px 0}#next-other-prices li>span{grid-column:1/-1;grid-row:2}#next-other-prices b{grid-column:2;grid-row:1}}',
  '#next-access-words{--tm-foreground:#ffffff;--tm-background:#14201a;display:grid;justify-items:start;align-content:center}',
  '#rows-below #next-access-words h2{color:#ffffff;font-size:44px;line-height:48px}',
  '#rows-below #next-access-words p{margin-top:8px;color:#b9c8bf;font-size:16px;line-height:24px;max-width:460px}',
  '#rows-below #next-access-price{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:14px;margin-top:20px}',
  '#next-access-price strong{font-size:104px;font-weight:600;line-height:104px;letter-spacing:-5px;color:#ffffff}',
  '#rows-below #next-access-words ul{display:grid;gap:14px;margin:22px 0 26px;padding:0;list-style:none}',
  '#next-access-words li{display:flex;gap:14px;color:#b9c8bf;font-size:14px;line-height:20px}',
  '#next-access-words li b{display:block;color:#ffffff;font-size:16px;font-weight:600}',
  '#rows-below #next-access-words #next-access-state{margin-top:14px;font-size:13px;line-height:19px}',
  '#rows-below #next-access-words #next-access-terms{margin-top:6px;font-size:13px;line-height:19px}',

  `#next-booking-phone{${sampleColors};display:grid;justify-items:center;gap:12px}`,
  '#next-booking-phone fieldset,#next-first-parts{margin:0;padding:0;border:0}',
  '#next-booking-phone fieldset{display:flex;gap:6px}',
  '#rows-below #next-booking-phone fieldset button{height:32px;padding:0 12px;border:1px solid #3b5546;border-radius:16px;background:transparent;color:#d7e3dc;font-size:13px;cursor:pointer}',
  '#rows-below #next-booking-phone fieldset button[aria-pressed=true]{background:#ffffff;border-color:#ffffff;color:#14201a}',

  '#rows-below #next-first{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:56px;align-items:center;justify-content:center;max-width:1200px;padding-top:0;padding-bottom:64px;scroll-margin-top:110px}',
  '#next-first-words{display:grid;justify-items:start}',
  '#next-first-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;max-width:480px;margin-top:32px}',
  '#rows-below #next-first-parts button{display:flex;align-items:center;justify-content:space-between;gap:10px;height:52px;padding:0 16px;border:1px solid var(--tm-border);border-radius:14px;background:transparent;color:var(--tm-foreground);font-size:16px;text-align:start;cursor:pointer;transition:background-color .2s,border-color .2s}',
  '#rows-below #next-first-parts button[aria-pressed=true]{background:var(--tm-secondary);border-color:var(--tm-foreground);font-weight:600}',
  // The command keeps the room of its longest form, so nothing below it moves.
  '#next-first-command{display:flex;align-items:center;min-height:96px;margin:16px 0 8px;max-width:100%}',
  `#next-first-phone{${sampleColors};justify-self:center;min-height:620px}`,

  '@media (width < 860px){#next-access-card{grid-template-columns:minmax(0,1fr);gap:32px;padding:32px 20px;border-radius:28px}#next-access-price strong{font-size:88px;line-height:92px}#rows-below #next-first{grid-template-columns:minmax(0,1fr);gap:32px;padding-bottom:56px}}',
  '@media (width < 420px){#next-first-parts{grid-template-columns:minmax(0,1fr)}}',
  '@media (prefers-reduced-motion: reduce){#rows-below #next-first-parts button{transition:none}}',
]

export function OfferRules() {
  return <style>{rules.join('')}</style>
}
