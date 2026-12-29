// The invitation to support the library: a card in the corner of the page.
// It is no .css file, because the website links every one of those on every
// page. So these rules only come with the invitation itself.
export const invitationStyles = `
.support {
  --support-paper: #ffffff;
  --support-line: rgba(20, 22, 40, 0.1);
  --support-cast:
    0 1px 2px rgba(15, 18, 30, 0.06), 0 12px 24px -8px rgba(15, 18, 30, 0.14),
    0 40px 72px -16px rgba(15, 18, 30, 0.34);
  --china-light: #ffffff;
  --china: #f1efeb;
  --china-dark: #d3cfc8;
  --china-deep: #b9b4ab;

  color: var(--tm-foreground);
  font-family: var(--site-font);
  font-size: 14px;
  line-height: 1.5;
}

:root[data-theme="dark"] .support {
  --support-paper: #222328;
  --support-line: rgba(255, 255, 255, 0.13);
  --support-cast:
    0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 24px -8px rgba(0, 0, 0, 0.5),
    0 44px 80px -12px rgba(0, 0, 0, 0.85);
  --china-light: #f3f0ea;
  --china: #d9d5cd;
  --china-dark: #9f9a91;
  --china-deep: #8b867d;
}

.support *,
.support *::before,
.support *::after {
  box-sizing: border-box;
}

:where(.support) :where(h2, p) {
  margin: 0;
  padding: 0;
}

/* Above the bar of the stage, wherever a page has one. */
:root:has(#stage-dock) {
  --support-lift: 146px;
}

/* The settings of the stage and the open list of components reach the same
   edge, so the invitation waits. */
:root:has(#stage-settings, #close-list) .support {
  visibility: hidden;
}

/* The way back to the ticket stands in the same corner. */
:root:has(.support-place) .offer-tab {
  visibility: hidden;
}

/* A low window has no room to lift it. */
.support-place {
  position: fixed;
  inset-block-end: clamp(24px, 100dvh - 560px, var(--support-lift, 24px));
  inset-inline-end: 24px;
  z-index: 45;
  width: 340px;
}

.support-place[data-leaving="true"] {
  animation: support-leave 0.45s cubic-bezier(0.55, 0, 0.9, 0.5) forwards;
}

@keyframes support-leave {
  to {
    opacity: 0;
    transform: translateY(calc(100% + 40px)) rotate(3deg);
  }
}

.support-card {
  position: relative;
  padding: 108px 24px 24px;
  border: 1px solid var(--support-line);
  border-radius: 28px;
  background: var(--support-paper);
  box-shadow: var(--support-cast);
  animation: support-rise 0.95s
    linear(
      0,
      0.09 6%,
      0.32 14%,
      0.62 24%,
      0.85 34%,
      0.97 43%,
      1.018 52%,
      1.022 62%,
      1.008 76%,
      1
    )
    backwards;
}

@keyframes support-rise {
  from {
    transform: translateY(calc(100% + 180px));
  }
}

.support h2 {
  font-size: 19px;
  font-weight: 600;
  line-height: 26px;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.support p {
  margin-top: 4px;
  color: var(--tm-mutedForeground);
  text-wrap: pretty;
}

.support-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  margin-top: 18px;
  padding-inline: 16px;
  border-radius: 12px;
  background: var(--tm-primary);
  color: var(--tm-primaryForeground);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}

.support-button:hover {
  background: var(--tm-primaryPressed);
}

.support-close {
  position: absolute;
  inset-block-start: 8px;
  inset-inline-end: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: none;
  color: inherit;
  cursor: pointer;
}

.support-close:hover {
  background: var(--docs-fill);
}

.support :is(a, button):focus-visible {
  outline: 2px solid var(--docs-accent);
  outline-offset: 2px;
}

@media (width < 640px) {
  .support-place {
    /* Here the bar of the stage lies in the page, so nothing has to be lifted. */
    inset-inline: 12px;
    inset-block-end: 12px;
    width: auto;
    max-width: 392px;
    margin-inline: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .support-card {
    animation: none;
  }

  .support-place[data-leaving="true"] {
    animation-timing-function: step-end;
  }
}

/* The cup of coffee, half over the edge of the card. */
.latte {
  position: absolute;
  inset-block-start: -132px;
  /* Half of its 340 pixels, so it stands in the middle of a smaller card too. */
  left: 50%;
  margin-left: -170px;
  overflow: visible;
  pointer-events: none;
}

.latte-china-light {
  stop-color: var(--china-light);
}

.latte-china {
  stop-color: var(--china);
}

.latte-china-dark {
  stop-color: var(--china-dark);
}

.latte-china-deep {
  stop-color: var(--china-deep);
}

.latte-cast,
.latte-cup-cast,
.latte-pitcher-cast {
  fill: #14100a;
  opacity: 0.26;
  filter: blur(12px);
}

.latte-cup-cast {
  opacity: 0.34;
  filter: blur(7px);
}

.latte-pitcher-cast {
  opacity: 0.3;
  filter: blur(8px);
}

.latte-saucer-edge {
  fill: none;
  stroke: rgba(60, 50, 35, 0.16);
  stroke-width: 1.5;
}

.latte-saucer-well {
  fill: none;
  stroke: rgba(60, 50, 35, 0.12);
  stroke-width: 3;
  filter: blur(1px);
}

.latte-handle-side {
  fill: var(--china-deep);
}

.latte-crema {
  fill: none;
  stroke: #c98d50;
  stroke-width: 2;
  opacity: 0.55;
}

.latte-ring-milk {
  fill: #fbf2e4;
  stroke: #e2bd90;
  stroke-width: 1.6;
}

.latte-ring-coffee {
  fill: #8f5a30;
  stroke: #b98250;
  stroke-width: 1.2;
}

.latte-shine {
  fill: none;
  stroke: #ffffff;
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0.4;
  filter: blur(1.5px);
}

.latte-splash {
  fill: #fffaf1;
  opacity: 0.9;
}

.latte-stream {
  fill: none;
  stroke: #fffdf8;
  stroke-linecap: round;
  filter: drop-shadow(1px 2px 1px rgba(60, 30, 10, 0.35));
}

.latte-pitcher-milk {
  fill: #fdf8ee;
}

.latte-pitcher-shine {
  fill: none;
  stroke: #ffffff;
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.85;
}

@media (prefers-reduced-motion: no-preference) {
  .latte[data-finished="true"] .latte-milk {
    animation: latte-beat 1.1s;
  }

  .support-card:has(.support-button:is(:hover, :focus-visible)) .latte-milk {
    animation: latte-beat 1.1s infinite;
  }
}

@keyframes latte-beat {
  0%,
  46%,
  100% {
    transform: scale(1);
  }

  14%,
  34% {
    transform: scale(1.07);
  }

  24% {
    transform: scale(1.01);
  }
}

/* A phone that lies down: a smaller cup, so all of it can be seen. */
@media (height < 460px) {
  .support-card {
    padding-top: 64px;
  }

  .latte {
    inset-block-start: -76px;
    transform: scale(0.6);
    transform-origin: 50% 0;
  }
}
`
