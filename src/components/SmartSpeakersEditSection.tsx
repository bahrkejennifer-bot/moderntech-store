import { Link } from "react-router-dom";
import { smartSpeakersEditEntry } from "@/lib/smartSpeakersEditEntry";
import { smartSpeakersEpisodeProducts, speakerLinkRel, SMART_SPEAKERS_SETUP_SHEET, SMART_SPEAKERS_SHOP, SMART_SPEAKERS_VIDEO_URL } from "@/lib/smartSpeakersEpisode";

const SmartSpeakersEditSection = () => {
  if (!smartSpeakersEditEntry.published) return null;
  return (
    <section aria-labelledby="smart-speakers-heading" className="print:hidden border-t border-border pt-10 pb-10">
      <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">This week</span> · Week of <time dateTime={smartSpeakersEditEntry.weekOf}>December 7, 2026</time></p>
      <h2 id="smart-speakers-heading" className="mt-3 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{smartSpeakersEditEntry.title}</h2>
      <p className="mt-6 text-lg leading-relaxed text-foreground/85">{smartSpeakersEditEntry.text}</p>
      <ul className="mt-6 space-y-5">
        {smartSpeakersEpisodeProducts.map((p) => (
          <li key={p.url} className="border-l-2 border-border pl-4">
            <p className="font-semibold">{p.name}</p>
            <p className="mt-1 leading-relaxed text-foreground/85">{p.note}</p>
            <a href={p.url} target="_blank" rel={speakerLinkRel(p.url)} className="mt-2 inline-block font-medium underline underline-offset-4">{p.button}</a>
          </li>
        ))}
      </ul>
      <ul className="mt-6 space-y-2">
        <li><Link to={SMART_SPEAKERS_SETUP_SHEET} className="underline underline-offset-4">Get the free smart speaker setup sheet</Link></li>
        <li><a href={SMART_SPEAKERS_VIDEO_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Watch Holiday Tech Setup Part 4</a></li>
        <li><Link to={SMART_SPEAKERS_SHOP} className="underline underline-offset-4">See all three on the store</Link></li>
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">{smartSpeakersEditEntry.disclosure}</p>
    </section>
  );
};

export default SmartSpeakersEditSection;
