import { sampleColors } from './sample-green'

const rules = [
  // A dark card in both looks of the page. Its own names turn the button white.
  '#front-access-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:64px;align-items:center;justify-content:center;max-width:1040px;margin:0 auto;padding:40px 56px;border:1px solid #2f4a3a;border-radius:36px;background:linear-gradient(150deg,#22382b 0%,#14201a 52%,#0c120f 100%);box-shadow:0 40px 90px -40px rgba(20,50,32,.6);scroll-margin-top:110px}',
  '#front-other-prices{width:100%;max-width:1040px;margin:56px auto 0}',
  '#front-below #front-other-prices h3{font-size:28px;font-weight:400;line-height:34px;color:var(--tm-foreground)}',
  '#front-below #front-other-prices p{margin-top:8px;font-size:15px;line-height:22px}',
  '#front-price-table{margin-top:20px;padding:8px 12px;border:1px solid var(--tm-border);border-radius:24px;box-shadow:0 30px 60px -45px rgba(0,0,0,.45);color:var(--tm-foreground)}',
  '#front-price-table b{font-family:var(--site-font);font-size:19px;font-variant-numeric:tabular-nums}',
  '.front-price-brand{font-family:var(--site-font);display:flex;align-items:center;gap:12px;color:inherit;font-size:15px;font-weight:600;line-height:20px;text-decoration:none}',
  '.front-price-brand:hover span{text-decoration:underline;text-underline-offset:4px}',
  // Every logo stands on the same white tile, so each keeps its own colors in the dark.
  '.front-price-brand img{flex:none;box-sizing:content-box;padding:6px;object-fit:contain;border-radius:11px;background:#ffffff;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 4px 10px -6px rgba(0,0,0,.4)}',
  '.front-price-name{display:grid;justify-items:start;gap:8px}',
  '.front-price-name .front-price-brand{display:grid;justify-items:start;gap:8px;font-size:13px;line-height:17px}',
  '.front-price-facts{margin:0;font-size:14px;line-height:19px}',
  '.front-price-facts dt{margin-top:8px;font-size:12px;color:var(--tm-mutedForeground)}',
  '.front-price-facts dd{margin:0}',
  '#front-access-words{--tm-foreground:#ffffff;--tm-background:#14201a;display:grid;justify-items:start;align-content:center}',
  '#front-below #front-access-words h2{color:#ffffff;font-size:44px;line-height:48px}',
  '#front-below #front-access-words p{margin-top:8px;color:#b9c8bf;font-size:16px;line-height:24px;max-width:460px}',
  '#front-below #front-access-price{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:14px;margin-top:20px}',
  '#front-access-price strong{font-size:104px;font-weight:600;line-height:104px;letter-spacing:-5px;color:#ffffff}',
  '#front-below #front-access-words ul{display:grid;gap:14px;margin:22px 0 26px;padding:0;list-style:none}',
  '#front-access-words li{display:flex;gap:14px;color:#b9c8bf;font-size:14px;line-height:20px}',
  '#front-access-words li b{display:block;color:#ffffff;font-size:16px;font-weight:600}',
  '#front-below #front-access-words #front-access-state{margin-top:14px;font-size:13px;line-height:19px}',
  '#front-below #front-access-words #front-access-terms{margin-top:6px;font-size:13px;line-height:19px}',

  `#front-booking-phone{${sampleColors};display:grid;justify-items:center;gap:12px}`,
  '#front-booking-phone fieldset,#front-first-parts{margin:0;padding:0;border:0}',
  '#front-booking-phone fieldset{display:flex;gap:6px}',
  '#front-below #front-booking-phone fieldset button{height:32px;padding:0 12px;border:1px solid #3b5546;border-radius:16px;background:transparent;color:#d7e3dc;font-size:13px;cursor:pointer}',
  '#front-below #front-booking-phone fieldset button[aria-pressed=true]{background:#ffffff;border-color:#ffffff;color:#14201a}',

  '#front-below #front-first{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:56px;align-items:center;justify-content:center;max-width:1200px;padding-top:0;padding-bottom:64px;scroll-margin-top:110px}',
  '#front-first-words{display:grid;justify-items:start}',
  '#front-first-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;max-width:480px;margin-top:32px}',
  '#front-below #front-first-parts button{display:flex;align-items:center;justify-content:space-between;gap:10px;height:52px;padding:0 16px;border:1px solid var(--tm-border);border-radius:14px;background:transparent;color:var(--tm-foreground);font-size:16px;text-align:start;cursor:pointer;transition:background-color .2s,border-color .2s}',
  '#front-below #front-first-parts button[aria-pressed=true]{background:var(--tm-secondary);border-color:var(--tm-foreground);font-weight:600}',
  // The command keeps the room of its longest form, so nothing below it moves.
  '#front-first-command{display:flex;align-items:center;min-height:96px;margin:16px 0 8px;max-width:100%}',
  `#front-first-phone{${sampleColors};justify-self:center;min-height:620px}`,

  '@media (width < 860px){#front-access-card{grid-template-columns:minmax(0,1fr);gap:32px;padding:32px 20px;border-radius:28px}#front-access-price strong{font-size:88px;line-height:92px}#front-below #front-first{grid-template-columns:minmax(0,1fr);gap:32px;padding-bottom:56px}}',
  '@media (width < 420px){#front-first-parts{grid-template-columns:minmax(0,1fr)}}',
  '@media (prefers-reduced-motion: reduce){#front-below #front-first-parts button{transition:none}}',
]

export function OfferRules() {
  return <style>{rules.join('')}</style>
}
