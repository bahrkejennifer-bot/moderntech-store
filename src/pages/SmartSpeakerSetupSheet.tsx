import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import AffiliateFooter from "@/components/AffiliateFooter";
import { supabase } from "@/integrations/supabase/client";
import styles from "./smartSpeakerSetupSheet.module.css";

const STORAGE_KEY = "mt_smart_speaker_setup_sheet_subscribe_clicked";
const URL_CANONICAL = "https://moderntech.store/free-downloads/smart-speaker-setup-sheet";
const YOUTUBE_SUBSCRIBE_URL = "https://www.youtube.com/@ModernTech944?sub_confirmation=1";
const PDF_FILENAME = "Smart_Speaker_Setup_Sheet.pdf";

const bullets = [
  "Setup steps for Echo, Google Home Speaker and HomePod mini 2",
  "Hands-free family calls and medication reminders",
  "Privacy, the mic mute light, and Wi-Fi on the road",
  "A troubleshooting box and a large-print card to keep by the speaker",
];

function isValidEmail(value: string) {
  const normalized = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized.length <= 255;
}

const LockIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

function readSubscribedFromStorage() {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

const SmartSpeakerSetupSheet = () => {
  const [subscribed, setSubscribed] = useState(readSubscribedFromStorage);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubscribeClick = () => {
    setSubscribed(true);
    setError("");
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
    window.setTimeout(() => emailRef.current?.focus(), 0);
  };

  const emailValid = isValidEmail(email);
  const step2Locked = !subscribed;
  const step3Locked = !subscribed || !emailValid;
  const step3LockText = !subscribed ? "Tap Subscribe first to unlock" : "Enter your email in Step 2 to unlock";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!subscribed) {
      setError("Tap Subscribe on YouTube first, then enter your email.");
      return;
    }
    if (!emailValid) {
      setError("Please enter your email in Step 2, then try again.");
      emailRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("get-smart-speaker-setup-sheet", {
        body: {
          email: email.trim().toLowerCase(),
          name: name.trim(),
          newsletter,
          subscribeClicked: true,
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
        <title>Smart Speaker Setup for Mom and Dad: Free Setup Sheet | Modern Tech LLC</title>
        <meta name="description" content="Subscribe and enter your email to get the free setup sheet for Echo, Google Home Speaker and HomePod mini 2." />
        <meta property="og:title" content="Smart Speaker Setup for Mom and Dad: Free Setup Sheet" />
        <meta property="og:description" content="Echo, Google Home Speaker and HomePod mini 2, with family calls, reminders, privacy and RV Wi-Fi. 2 pages, easy to print." />
        <link rel="canonical" href={URL_CANONICAL} />
      </Helmet>
      <Navigation />
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.headline}>Smart Speaker Setup for Mom and Dad</h1>
          <p className={styles.sub}>A free, printable setup sheet</p>
          <p className={styles.lead}>Step by step for setting up an Echo, a Google speaker or a HomePod mini for parents, at home or in a fifth wheel.</p>
          <ul className={styles.bullets}>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.from}>From The Art of Modern Tech, Holiday Tech Setup Part 4.</p>
        </section>

        <section className={styles.previewBlock}>
          <div className={styles.previewWrap}>
            <img src="/images/smart-speaker-setup-sheet-preview-1.png" width={680} height={880} alt="Preview of the Smart Speaker Setup for Mom and Dad setup sheet" />
          </div>
          <p className={styles.previewCap}>A look inside the 2-page setup sheet.</p>
        </section>

        <section className={styles.panel} id="form-panel">
          {downloadUrl ? (
            <div>
              <h2 className={`${styles.panelHeading} ${styles.successHeading}`}>Your sheet is ready</h2>
              <p className={styles.successText}>Thank you. Click below to get your free setup sheet.</p>
              <a className={styles.btn} href={downloadUrl} download={PDF_FILENAME}>Download your free sheet</a>
              <a className={`${styles.btn} ${styles.btnSecondary}`} href={downloadUrl} target="_blank" rel="noopener noreferrer">Open and print</a>
              <p className={styles.expiryNote}>This link expires in one hour. Enter your email again for a fresh link.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className={styles.panelHeading}>Get your free sheet</h2>
              <p className={styles.panelIntro}>Subscribe + enter your email to get your free sheet.</p>

              <div className={`${styles.step} ${subscribed ? styles.isComplete : ""}`} id="step-1">
                <div className={styles.stepHead}>
                  <span className={styles.num} aria-hidden="true">
                    {subscribed ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l5 5L19 7" />
                      </svg>
                    ) : "1"}
                  </span>
                  <div>
                    <p className={styles.stepTitle}>Step 1</p>
                    <p className={styles.stepName}>{subscribed ? "Thanks for subscribing!" : "Subscribe on YouTube"}</p>
                  </div>
                </div>
                {!subscribed && (
                  <a className={`${styles.btn} ${styles.btnYt}`} href={YOUTUBE_SUBSCRIBE_URL} target="_blank" rel="noopener" onClick={handleSubscribeClick}>
                    <svg viewBox="0 0 28 20" aria-hidden="true" focusable="false">
                      <rect width="28" height="20" rx="4" fill="currentColor" />
                      <path d="M11.2 5.6v8.8l8-4.4-8-4.4z" fill="#FF0000" />
                    </svg>
                    Subscribe on YouTube
                  </a>
                )}
              </div>

              <div className={`${styles.step} ${step2Locked ? styles.isLocked : ""}`} id="step-2" aria-disabled={step2Locked}>
                <div className={styles.stepHead}>
                  <span className={styles.num} aria-hidden="true">2</span>
                  <div>
                    <p className={styles.stepTitle}>Step 2</p>
                    <p className={styles.stepName}>Enter your email</p>
                  </div>
                </div>
                <p className={styles.lockNote}><LockIcon />Tap Subscribe first to unlock</p>
                <div className={styles.stepBody}>
                  <label className={styles.fieldLabel} htmlFor="sss-email">Email</label>
                  <input ref={emailRef} id="sss-email" name="email" type="email" required maxLength={255} autoComplete="email" placeholder="you@example.com" disabled={step2Locked} value={email} onChange={(e) => setEmail(e.target.value)} className={styles.fieldInput} />

                  <label className={styles.fieldLabel} htmlFor="sss-name">First name (optional)</label>
                  <input id="sss-name" name="name" type="text" maxLength={100} autoComplete="given-name" disabled={step2Locked} value={name} onChange={(e) => setName(e.target.value)} className={styles.fieldInput} />

                  <div className={styles.consent}>
                    <input id="sss-consent" name="consent" type="checkbox" disabled={step2Locked} checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
                    <label htmlFor="sss-consent">
                      Also send me The Edit, our weekly newsletter.
                      <span className={styles.consentOpt}>Optional. Not required to download.</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className={`${styles.step} ${step3Locked ? styles.isLocked : ""}`} id="step-3" aria-disabled={step3Locked}>
                <div className={styles.stepHead}>
                  <span className={styles.num} aria-hidden="true">3</span>
                  <div>
                    <p className={styles.stepTitle}>Step 3</p>
                    <p className={styles.stepName}>Download your free sheet</p>
                  </div>
                </div>
                <p className={styles.lockNote}><LockIcon /><span>{step3LockText}</span></p>
                <div className={styles.stepBody}>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button className={styles.btn} type="submit" disabled={step3Locked || busy}>
                    {busy ? "Getting your sheet..." : "Download your free sheet"}
                  </button>
                </div>
                <p className={styles.reassure}>Free. No spam.<br />Unsubscribe anytime.</p>
              </div>
            </form>
          )}
        </section>
      </main>
      <AffiliateFooter />
    </div>
  );
};

export default SmartSpeakerSetupSheet;