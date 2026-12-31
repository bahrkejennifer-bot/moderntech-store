import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import AffiliateFooter from "@/components/AffiliateFooter";
import { supabase } from "@/integrations/supabase/client";
import previewAsset from "@/assets/new-phone-7-settings-preview-page1.png.asset.json";
import styles from "./holidayScamIphoneParents.module.css";

const URL_CANONICAL = "https://moderntech.store/free-downloads/new-phone-7-settings";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@ModernTech944";
const PDF_FILENAME = "Modern_Tech_New_Phone_7_Settings_Sheet.pdf";
const CONSENT_LINE = "Enter your email to get the free sheet. You'll also get The Weekly Edit, our weekly tech picks from Modern Tech. Unsubscribe anytime.";

const bullets = [
  "Install the latest security update and protect your battery",
  "Shut off app tracking, and turn on theft protection and offline finding",
  "Fill in your Medical ID and emergency contacts, and turn on automatic backup",
  "Set up a Recovery Contact so you never lock yourself out",
];

function isValidEmail(value: string) {
  const normalized = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized.length <= 255;
}

const NewPhone7Settings = () => {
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
      const { data, error: invokeError } = await supabase.functions.invoke("get-new-phone-7-settings", {
        body: {
          email: email.trim().toLowerCase(),
          name: name.trim(),
        },
      });
      if (invokeError || typeof data?.downloadUrl !== "string") {
        setError("Your sheet is temporarily unavailable. Please try again.");
        return;
      }
      setDownloadUrl(data.downloadUrl);
    } catch {
      setError("Your sheet is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`min-h-screen vogue-theme ${styles.page}`}>
      <Helmet>
        <title>Got a New Phone? Change These 7 Settings First | Modern Tech LLC</title>
        <meta name="description" content="Free step-by-step directions sheet for iPhone & Android. Printable, 2 pages, from the Modern Tech podcast." />
        <meta property="og:title" content="Got a New Phone? Change These 7 Settings First" />
        <meta property="og:description" content="Free step-by-step directions sheet for iPhone & Android." />
        <link rel="canonical" href={URL_CANONICAL} />
      </Helmet>
      <Navigation />
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.headline}>Got a New Phone? Change These 7 Settings First</h1>
          <p className={styles.sub}>Free step-by-step directions sheet for iPhone &amp; Android</p>
          <p className={styles.lead}>The 7 settings Jen and Anita walk through on the Modern Tech podcast, with exact iPhone, Google Pixel, and Samsung Galaxy menu paths, plus the one recovery mistake almost everybody makes. Printable, 2 pages, with the Modern Tech banner on top.</p>
          <ul className={styles.bullets}>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.from}>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">From the Modern Tech podcast, Holiday Tech Setup Finale, Part 6.</a>
          </p>
        </section>

        <section className={styles.previewBlock}>
          <div className={styles.previewWrap}>
            <img
              src={previewAsset.url}
              width={556}
              height={720}
              alt="Preview of page 1 of Got a New Phone? Change These 7 Settings First"
            />
          </div>
          <p className={styles.previewCap}>A look inside the 2 page printable directions sheet.</p>
        </section>

        <section className={styles.panel} id="form-panel">
          {downloadUrl ? (
            <div>
              <h2 className={`${styles.panelHeading} ${styles.successHeading}`}>Your sheet is ready</h2>
              <p className={styles.successText}>Thank you. Click below to get your free sheet.</p>
              <a className={styles.btn} href={downloadUrl} download={PDF_FILENAME}>Download your free sheet</a>
              <a className={`${styles.btn} ${styles.btnSecondary}`} href={downloadUrl} target="_blank" rel="noopener noreferrer">Open and print</a>
              <p className={styles.expiryNote}>This link expires in one hour. Enter your email again for a fresh link.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className={styles.panelHeading}>Get your free sheet</h2>
              <div className={styles.fields}>
                <label className={styles.fieldLabel} htmlFor="nps-email">Email (required)</label>
                <input
                  ref={emailRef}
                  id="nps-email"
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

                <label className={styles.fieldLabel} htmlFor="nps-name">First name (optional)</label>
                <input
                  id="nps-name"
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
                {busy ? "Getting your sheet..." : "Get my free sheet"}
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

export default NewPhone7Settings;
