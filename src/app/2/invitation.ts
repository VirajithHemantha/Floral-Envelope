/* Wedding details for /2 only. */
export const INVITATION = {
  couple: { first: "Amaya", second: "Ruwan" },
  /* start of the day (first programme item), Sri Lanka time; used by the calendar and countdown */
  startsAt: "2027-05-16T09:00:00+05:30",
  families: [
    { role: "daughter of", parents: ["Mr. Sunil Perera", "Mrs. Kumari Perera"] },
    { role: "son of", parents: ["Mr. Nimal Fernando", "Mrs. Malini Fernando"] },
  ],
  venue: { time: "9.00 AM", hall: "Grand Ballroom", name: "Hilton Colombo", city: "Colombo", country: "Sri Lanka" },
  programme: [
    ["09:00", "Welcoming our guests"],
    ["09:20", "Poruwa ceremony"],
    ["10:30", "Blessings and good wishes"],
    ["11:30", "Photographs"],
    ["11:30", "Wedding feast"],
    ["15:00", "Departure of the couple"],
  ],
  /* Google Apps Script web app URL (ends with /exec), see scripts/rsvp-apps-script.gs */
  rsvpScriptUrl: "",
};
