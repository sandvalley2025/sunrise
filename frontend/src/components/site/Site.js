import { FiArrowUpRight, FiEye, FiMail } from "react-icons/fi";
import { LuSprout } from "react-icons/lu";
import { messages, SITE_URL } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import ContactForm from "./ContactForm";
import Counter from "./Counter";
import { CopyButton } from "./Controls";
import Header from "./Header";
import { FEATURE_ICONS, SOCIAL_ICONS } from "./icons";
import Img from "./Img";
import JsonLd from "./JsonLd";
import Preloader from "./Loading";
import { MotionRoot, Reveal, Rise, Settle } from "./Motion";
import Pixels from "./Pixels";
import SmoothScroll from "./SmoothScroll";
import Varieties from "./Varieties";

export function Arrow() {
  return (
    <span className="ar" aria-hidden="true">
      <FiArrowUpRight className="flip" />
    </span>
  );
}

export default async function Site({ lang }) {
  const data = await getSite(lang);
  const t = messages[lang];
  if (!data) {
    return (
      <main className="oops">
        <p>{t.loadError}</p>
        <a className="btn" href={`/${lang}`}>{t.retry}<Arrow /></a>
      </main>
    );
  }
  const { content: c, settings, crops, regions, features } = data;
  const total = crops.reduce((n, crop) => n + crop.items.length, 0);
  const links = [
    ["about", c.nav.about],
    ["why", c.nav.why],
    ["varieties", c.nav.varieties],
    ["markets", c.nav.markets],
    ["contact", c.nav.contact],
  ];
  const social = Object.entries(settings.social).filter(([name, url]) => url && SOCIAL_ICONS[name]);
  // Photos saved without alt text are described by the section they illustrate.
  const described = (media, fallback) => media?.alt || fallback;

  return (
    <MotionRoot>
      <noscript>
        <style>{"[data-reveal]{opacity:1!important;transform:none!important}.site-head{position:absolute}.preloader{display:none}"}</style>
      </noscript>
      <Preloader logo={settings.logo} />
      <JsonLd data={data} lang={lang} url={SITE_URL} />
      <Pixels pixels={settings.pixels} />
      <a className="skip" href="#main">{t.skip}</a>
      <Header links={[["top", c.nav.home], ...links]} logo={settings.logo} siteName={settings.siteName} lang={lang} t={t} />

      <main id="main">
        <section className="hero" id="top">
          <Settle className="bg">
            <Img media={c.hero.image} priority alt={described(c.hero.image, c.hero.title)} />
          </Settle>
          <div className="shade" />
          <div className="in">
            <div className="wrap">
              <Rise as="h1" delay={0.1}>{c.hero.title}</Rise>
              <Rise className="side" delay={0.3}>
                <p>{c.hero.text}</p>
                <a className="cta" href="#varieties"><span>{c.hero.button}</span><Arrow /></a>
              </Rise>
            </div>
          </div>
        </section>

        <section id="about" className="pad">
          <div className="wrap">
            <Reveal className="head">
              <div><span className="tag">{c.nav.about}</span><h2>{c.about.heading}</h2></div>
              <div>
                <p>{c.about.text}</p>
                <a className="btn" href="#markets"><span>{c.about.button}</span><Arrow /></a>
              </div>
            </Reveal>
            <div className="mv">
              <Reveal as="article" className="mvc vis">
                <span className="mi"><FiEye size={26} aria-hidden /></span>
                <h3>{c.vision.title}</h3>
                <p>{c.vision.text}</p>
              </Reveal>
              <Reveal as="article" index={1} className="mvc mis">
                <span className="mi"><LuSprout size={26} aria-hidden /></span>
                <h3>{c.mission.title}</h3>
                <p>{c.mission.text}</p>
              </Reveal>
            </div>
            <div className="slgrow">
              <div className="slg" dir="auto"><h3>{c.slogan.title}</h3><p>{c.slogan.subtitle}</p></div>
              <div className="nums">
                {c.numbers.map((n, i) => (
                  <Reveal key={i} index={i}><b><bdi>{n.value}</bdi></b><span>{n.label}</span></Reveal>
                ))}
              </div>
            </div>
            <div className="bento">
              <div className="bt">
                <Img media={c.bento.image1} sizes="(max-width:900px) 50vw, 340px" alt={described(c.bento.image1, settings.siteName)} />
              </div>
              <div className="bt stat">
                <Counter from={0} to={total} />
                <div><strong>{c.bento.catalog.title}</strong><span>{c.bento.catalog.text}</span></div>
              </div>
              <div className="bt">
                <Img media={c.bento.image2} sizes="(max-width:900px) 50vw, 340px" alt={described(c.bento.image2, settings.siteName)} />
              </div>
              <div className="bt stat gn">
                <Counter from={c.bento.since.year - 12} to={c.bento.since.year} />
                <div><strong>{c.bento.since.title}</strong><span>{c.bento.since.text}</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="dkwrap" id="why">
          <div className="dark">
            <Reveal className="head">
              <div><span className="tag">{c.nav.why}</span><h2>{c.why.heading}</h2></div>
              <p>{c.why.text}</p>
            </Reveal>
            <div className="feat">
              <div className="big">
                <Img media={c.why.image} sizes="(max-width:900px) 100vw, 660px" alt={described(c.why.image, c.why.heading)} />
              </div>
              <div className="cards">
                {features.map((f, i) => {
                  const Icon = FEATURE_ICONS[f.icon] || FEATURE_ICONS.sun;
                  return (
                    <Reveal key={f.id} index={i} lift className={f.highlight ? "fc hl" : "fc"}>
                      <span className="ic"><Icon aria-hidden /></span>
                      <h3>{f.title}</h3>
                      <p>{f.text}</p>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <Varieties
          crops={crops}
          tag={c.nav.varieties}
          headingTemplate={c.varieties.headingTemplate}
          intro={c.varieties.text}
          logo={settings.logo}
          t={t}
        />

        <section id="markets" className="mk">
          <Img media={c.markets.image} alt={described(c.markets.image, c.markets.heading)} />
          <div className="shade" />
          <div className="wrap">
            <Reveal className="head">
              <div><span className="tag">{c.nav.markets}</span><h2>{c.markets.heading}</h2></div>
              <p>{c.markets.text}</p>
            </Reveal>
            <div className="cs">
              {regions.map((r, i) => (
                <Reveal key={r.id} index={i} lift className={r.highlight ? "c4 me" : "c4"}>
                  <h3>{r.name}</h3>
                  <span>{r.countries}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="pad">
          <div className="wrap ct">
            <Reveal>
              <span className="tag">{c.nav.contact}</span>
              <h2>{c.contact.heading}</h2>
              <p className="hqline">{c.contact.text}</p>
              {settings.email && (
                <div className="mail">
                  <span className="l"><FiMail aria-hidden /> {t.emailUs}</span>
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  <CopyButton text={settings.email} label={t.copy} done={t.copied} />
                </div>
              )}
              <p className="hqline">{c.contact.hq}</p>
            </Reveal>
            <ContactForm
              lang={lang}
              countries={c.contact.countries}
              crops={crops.map((crop) => ({ id: crop.id, name: crop.name }))}
              t={t}
            />
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="row">
            <div className="brand">
              <Img media={settings.logo} className="footmark" sizes="96px" alt={settings.siteName} />
              <span>{c.footer.description}</span>
              <div className="soc" dir="ltr">
                {social.map(([name, url]) => {
                  const Icon = SOCIAL_ICONS[name];
                  return (
                    <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
                      <Icon size={18} aria-hidden />
                    </a>
                  );
                })}
              </div>
            </div>
            <nav aria-label={c.footer.siteTitle}>
              <h4>{c.footer.siteTitle}</h4>
              <ul>{links.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
            </nav>
            <div>
              <h4>{c.footer.cropsTitle}</h4>
              <ul>{crops.map((crop) => <li key={crop.id}>{crop.name}</li>)}</ul>
            </div>
          </div>
          {/* The link is fixed on purpose: it is not editable from the dashboard. */}
          <div className="cp" dir="ltr"><a href="https://oneto-one.com/">{c.footer.copyright}</a></div>
        </div>
      </footer>
      <SmoothScroll label={t.toTop} />
    </MotionRoot>
  );
}
