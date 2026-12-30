# Floral Envelope

An English wedding invitation website. A blush and gold envelope opens to a floral lining, and the letter inside unfolds into the invitation: the couple, a calendar and countdown, families, venue, programme and an RSVP card.

- `npm install`, then `npm run dev` to run it locally. The invitation is at `/` and `/2`.
- `npm run build` and `npm start` build it and serve the result.
- Names, families, date, venue and programme are in `src/app/2/invitation.ts`. The calendar and countdown use `startsAt`.
- The page is `src/app/2/LetterInvitation.tsx`, with its styles in `src/app/2/letter.module.css`.
- Personal guest links: `/?to=Guest%20Name`.
- To receive RSVPs, follow `scripts/rsvp-apps-script.gs` and put the web app URL in `rsvpScriptUrl`.
