import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import AffiliateFooter from "@/components/AffiliateFooter";
import { supabase } from "@/integrations/supabase/client";
import styles from "./holidayScamIphoneParents.module.css";

const URL_CANONICAL = "https://moderntech.store/free-downloads/holiday-scam-iphone-parents";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@ModernTech944";
const PDF_FILENAME = "Dont_Unwrap_a_Scam_iPhone_Checklist.pdf";
const CONSENT_LINE = "Enter your email to get the free guide. You'll also get The Edit, our weekly tech picks. Unsubscribe anytime.";

const bullets = [
  "The 15-minute phone checkup, step by step",
  "Screen Unknown Callers and Screen Unknown Senders settings",
  "The four scams we see most, with red flags and what to do",
  "What to do if it already happened, plus a family safe word and key numbers page",
];

function isValidEmail(value: string) {
  const normalized = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized.length <= 255;
}

const HolidayScamIphoneParents = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address, then try again.");
      emailRef.current?.focus();
      return;
    }

    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("get-holiday-scam-iphone-parents", {
        body: {
          email: email.trim().toLowerCase(),
          name: name.trim(),
        },
      });
      if (invokeError || typeof data?.downloadUrl !== "string") {
        setError("Your checklist is temporarily unavailable. Please try again.");
        return;
      }
      setDownloadUrl(data.downloadUrl);
    } catch {
      setError("Your checklist is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`min-h-screen vogue-theme ${styles.page}`}>
      <Helmet>
        <title>Don't Unwrap a Scam: Free iPhone Checklist | Modern Tech LLC</title>
        <meta name="description" content="A free iPhone safety checklist for Mom and Dad, with a 15-minute phone checkup, holiday scam red flags, and steps to take if a scam already happened." />
        <meta property="og:title" content="Don't Unwrap a Scam: Free iPhone Safety Checklist" />
        <meta property="og:description" content="A free printable checklist to help protect an older parent from scam texts and calls, step by step." />
        <link rel="canonical" href={URL_CANONICAL} />
      </Helmet>
      <Navigation />
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.headline}>Don't Unwrap a Scam</h1>
          <p className={styles.sub}>A free iPhone safety checklist for Mom and Dad</p>
          <div className={styles.heroPhotoWrap}>
            <img
              className={styles.heroPhoto}
              src="/images/holiday-scam-iphone-hero.jpg"
              width={1200}
              height={800}
              alt="Two women looking at a smartphone together on a sofa"
            />
          </div>
          <p className={styles.photoCredit}>Photo: Darina Belonogova, Pexels.</p>
          <p className={styles.lead}>Scam texts and calls spike right before the holidays. This free printable checklist walks you through the iPhone settings and family habits that help protect an older parent, step by step.</p>
          <ul className={styles.bullets}>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.from}>
            From The Art of Modern Tech, Holiday Tech Setup Part 5.{" "}
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">Watch on the Modern Tech YouTube channel</a>
          </p>
        </section>

        <section className={styles.previewBlock}>
          <div className={styles.previewWrap}>
            <img
              src="/images/holiday-scam-iphone-preview-1.jpg"
              width={680}
              height={880}
              alt="Preview of page 1 of the Don't Unwrap a Scam iPhone safety checklist"
            />
          </div>
          <p className={styles.previewCap}>A look inside the 3 page printable checklist.</p>
        </section>

        <section className={styles.panel} id="form-panel">
          {downloadUrl ? (
            <div>
              <h2 className={`${styles.panelHeading} ${styles.successHeading}`}>Your checklist is ready</h2>
              <p className={styles.successText}>Thank you. Click below to get your free checklist.</p>
              <a className={styles.btn} href={downloadUrl} download={PDF_FILENAME}>Download your free checklist</a>
              <a className={`${styles.btn} ${styles.btnSecondary}`} href={downloadUrl} target="_blank" rel="noopener noreferrer">Open and print</a>
              <p className={styles.expiryNote}>This link expires in one hour. Enter your email again for a fresh link.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className={styles.panelHeading}>Get your free checklist</h2>
              <div className={styles.fields}>
                <label className={styles.fieldLabel} htmlFor="hsi-email">Email (required)</label>
                <input
                  ref={emailRef}
                  id="hsi-email"
                  name="email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.fieldInput}
                />

                <label className={styles.fieldLabel} htmlFor="hsi-name">First name (optional)</label>
                <input
                  id="hsi-name"
                  name="name"
                  type="text"
                  maxLength={100}
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={styles.fieldInput}
                />
              </div>

              {error && <p className={styles.error} role="alert">{error}</p>}
              <p className={styles.consentLine}>{CONSENT_LINE}</p>
              <button className={styles.btn} type="submit" disabled={busy}>
                {busy ? "Getting your checklist..." : "Download your free checklist"}
              </button>
              <p className={styles.reassure}>Free. No spam. Unsubscribe anytime.</p>
            </form>
          )}
        </section>
      </main>
      <AffiliateFooter />
    </div>
  );
};

export default HolidayScamIphoneParents;
