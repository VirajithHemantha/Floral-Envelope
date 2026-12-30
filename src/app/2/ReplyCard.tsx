import { useState, type FormEvent } from "react";

import { INVITATION } from "./invitation";
import css from "./letter.module.css";

type Status = "idle" | "sending" | "success" | "error";

export default function ReplyCard({ guest }: { guest: string }) {
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fail = (message: string) => { setError(message); setStatus("error"); };
    const name = String(form.get("name")).trim();
    if (!name) return fail("Please enter your name.");
    if (!INVITATION.rsvpScriptUrl) return fail("Replies are not connected yet. Please contact the couple directly.");

    setStatus("sending");
    try {
      const res = await fetch(INVITATION.rsvpScriptUrl, {
        method: "POST",
        body: new URLSearchParams({
          action: "rsvp",
          name,
          attending,
          guests: attending === "yes" ? String(form.get("guests")) : "0",
          invitee: guest,
          userAgent: navigator.userAgent,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json().catch(() => ({ ok: true }))) as { ok?: boolean };
      if (data.ok === false) throw new Error("rejected");
      setStatus("success");
    } catch {
      fail("Your reply was not sent. Please try again.");
    }
  };

  if (status === "success") {
    return <p className={css.thanks} role="status">
      <span className={css.script}>Thank you</span>
      {attending === "yes" ? "We can't wait to celebrate with you." : "You will be missed. Thank you for letting us know."}
    </p>;
  }

  return <form className={css.form} onSubmit={submit} noValidate>
    <label>Name
      <input name="name" defaultValue={guest} autoComplete="name" />
    </label>
    <fieldset>
      <legend>Will you join us?</legend>
      {([["yes", "Joyfully accept"], ["no", "Regretfully decline"]] as const).map(([value, label]) =>
        <label key={value}>
          <input type="radio" name="attending" checked={attending === value} onChange={() => setAttending(value)} />
          {label}
        </label>
      )}
    </fieldset>
    {attending === "yes" && <label>Number of guests
      <select name="guests">{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select>
    </label>}
    {status === "error" && <p className={css.error} role="alert">{error}</p>}
    <button className={css.button} disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send reply"}</button>
  </form>;
}
