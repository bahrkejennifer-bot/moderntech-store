// Owner-supplied Holiday Tech Setup Part 4 picks, independent of the storefront catalog.
export const smartSpeakersEpisodeProducts = [
  {
    name: "Amazon Echo Dot (newest model)",
    note: "The Alexa speaker from the episode. Say \"Alexa, call Gina\" and Mom or Dad can ring family hands-free, set medication reminders, and play favorite songs.",
    image: "/images/products/amazon-echo-dot.jpg",
    url: "https://www.amazon.com/dp/B0FXN2JWST?tag=moderntech02-20",
    button: "View on Amazon",
  },
  {
    name: "Google Home Speaker (Google Assistant)",
    note: "The Google option from the episode. Great for parents who already use a Google or Android phone, for timers, reminders, and hands-free calls.",
    image: "/images/products/google-home-speaker.jpg",
    url: "https://www.amazon.com/dp/B0H6GS482L?tag=moderntech02-20",
    button: "View on Amazon",
  },
  {
    name: "Apple HomePod mini",
    note: "The Apple option from the episode. A natural fit for parents who use an iPhone, with Siri, music, and intercom between rooms.",
    image: "/images/products/apple-homepod-mini.jpg",
    url: "https://www.apple.com/shop/buy-homepod/homepod-mini",
    button: "See it at Apple",
  },
] as const;

export const SMART_SPEAKERS_VIDEO_URL = "https://youtu.be/aPCsX_ODCsA";
export const SMART_SPEAKERS_SETUP_SHEET = "/free-downloads/smart-speaker-setup-sheet";
export const SMART_SPEAKERS_SHOP = "/shop/smart-speakers-mom-and-dad";

/** Amazon links are affiliate (sponsored); non-Amazon links (Apple) are plain. */
export const speakerLinkRel = (url: string) =>
  /^https:\/\/www\.amazon\.com\//.test(url) ? "nofollow sponsored noopener" : "noopener noreferrer";
