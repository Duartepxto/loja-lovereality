"use client";
import { useState } from "react";
import { Reveal } from "@/components/Reveal";

/* ---- Newsletter ---- */
export function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <section className="news">
      <div className="wrap">
        <Reveal className="news__inner">
          <h2>
            Check in.
            <br />
            Tune out.
          </h2>
          <p>
            Join LoveReality Members for early access to drops, members-only pieces and a little romance in your inbox.
          </p>
          {done ? (
            <p style={{ fontWeight: 600, opacity: 1 }}>You&apos;re in. See you at the coast. ✺</p>
          ) : (
            <form
              className="news__form"
              onSubmit={(e) => {
                e.preventDefault();
                setDone(true);
              }}
            >
              <input type="email" required placeholder="Email address" />
              <button className="btn" type="submit">
                Subscribe
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
