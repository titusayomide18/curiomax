"use client";

import { useState } from "react";
import { Check, Download, Share2 } from "lucide-react";

const experiencePath = "/experiences/the-unfiltered-you";
const cardPath = experiencePath + "/opengraph-image";

export default function ShareSnapshot() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function getShareUrl() {
    return window.location.origin + experiencePath;
  }

  async function downloadCard() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(cardPath, { cache: "force-cache" });
      if (!response.ok) throw new Error("The share card is not available yet.");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = "curiomax-the-unfiltered-you.png";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      setMessage("Your spoiler-free share card is ready.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to download the share card.");
    } finally {
      setBusy(false);
    }
  }

  async function shareExperience() {
    setBusy(true);
    setMessage("");
    const url = getShareUrl();
    const title = "The Unfiltered You · curioMax";
    const text = "I tried The Unfiltered You on curioMax. 12 questions, one interesting snapshot. Curious what yours says?";
    try {
      const response = await fetch(cardPath, { cache: "force-cache" });
      if (!response.ok) throw new Error("The share card is not available yet.");
      const blob = await response.blob();
      const file = new File([blob], "curiomax-the-unfiltered-you.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title, text, url, files: [file] });
        setMessage("Share sheet opened.");
      } else if (navigator.share) {
        await navigator.share({ title, text, url });
        setMessage("Share sheet opened.");
      } else {
        await navigator.clipboard.writeText(url);
        await downloadCard();
        setMessage("Link copied. Your share card is downloading.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setMessage("");
      } else {
        setMessage(error instanceof Error ? error.message : "Unable to share right now.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="share-snapshot" aria-label="Share this experience">
      <div className="share-snapshot-copy">
        <span className="panel-eyebrow">KEEP THE CURIOSITY GOING</span>
        <h3>Let someone discover theirs.</h3>
        <p>Your share card reveals the experience, not your answers or personal result.</p>
      </div>
      <div className="share-snapshot-actions">
        <button className="assessment-primary" type="button" onClick={shareExperience} disabled={busy}>
          <Share2 size={15} /> {busy ? "Preparing..." : "Share experience"}
        </button>
        <button className="assessment-back" type="button" onClick={downloadCard} disabled={busy}>
          <Download size={15} /> Download card
        </button>
      </div>
      {message && <p className="share-snapshot-status" role="status"><Check size={13} /> {message}</p>}
    </section>
  );
}
