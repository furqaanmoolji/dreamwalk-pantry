# Dreamwalk Pantry

A clickable prototype of an office pantry tool that replaces the kitchen whiteboard.

Right now, when something runs low the only way to flag it is to write on the board while
you're standing in the kitchen. This tool moves that onto a phone: staff report "getting low"
or "took the last one" and request extras from wherever they are. The weekly Coles order
(placed Wednesday, delivered Friday) builds itself from the office's ~10 staples at their
standing quantities, so ordering becomes approve-and-adjust rather than list-building. When
Friday's delivery arrives, someone checks it in and anything that didn't turn up carries over
to next week.

Because every report is timestamped, the tool can do the one thing a whiteboard cannot: it
notices protein milk ran out before Friday 3 weeks running and suggests ordering 4 instead of 3.

## For testers (Nat & Ruby)

You'll get a link. There's nothing to install — just open it on your phone or computer.

There are two screens:

- **Kitchen** (`#/r`) — for reporting. Tap your name once, then tap the item that's low or gone.
- **Board** (`#/`) — the weekly order: what's going on this week, placing it, and the Friday
  delivery check-in.

**This is a demo.** The data lives only in your own browser. Nothing is shared between people
yet, and the "Reset demo data" button restores the starting state. Play freely — you cannot
break anything.

When you've had a look, these are the questions we most want answered:

1. Would you actually open this instead of writing on the whiteboard?
2. Is the two-tap report fast enough?
3. Nat — does the Wednesday order screen match how you actually order, and is anything missing
   before you'd trust it?
4. Is the Friday check-in (tap only what DIDN'T arrive) acceptable while you're unpacking?
5. What would make you stop using it after two weeks?

Send anything — good, bad, or half-formed — to furqaan@dreamwalk.com.au.

## Run it locally

```sh
yarn         # install dependencies
yarn dev     # start the dev server, then open the printed URL
```

Other commands:

- `yarn test` — run the store tests
- `yarn build` — produce a production bundle

## Share it with ngrok

To let a tester open the local app from their own phone, tunnel it with ngrok:

1. Install ngrok: `brew install ngrok`
2. Sign up free at https://dashboard.ngrok.com and run the
   `ngrok config add-authtoken <token>` command it shows you.
3. Terminal 1: `yarn dev`
4. Terminal 2: `ngrok http 5173`
5. Send the tester the `https://….ngrok-free.app` URL it prints.

The Vite config already allows tunnelled hosts, so this works out of the box. Free-tier
visitors may see an ngrok interstitial with a "Visit site" button first — that's normal.

## Deploying to the office AI server later

Not needed for the feedback round, but when the time comes:

```sh
yarn build          # outputs a static bundle to dist/
npx serve dist      # or point nginx at dist/
```

The app uses hash routing and relative paths, so it runs from any path with zero config.

## What's real vs faked

**Real:**

- The full order cycle logic — staples build the order → place it → Friday check-in → missing
  items carry over → next week's order auto-opens.
- Quantity advice derived from seeded history.
- Spend numbers.

**Faked or absent:**

- No shared backend — everything is localStorage on your own device.
- No login.
- No emails or nudges.
- Coles integration is deliberately just search deep-links. There is no Coles API — see
  `docs/PRODUCT_OUTLINE.md`, ADR 0001.

The full product plan lives in `docs/PRODUCT_OUTLINE.md`.

---

Built as a Dreamwalk internal prototype.
Stack: Vite · React 18 · TS · Tailwind v4 · Zustand · Cortex design language.
