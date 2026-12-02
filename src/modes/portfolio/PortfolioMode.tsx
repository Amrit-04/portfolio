import { useEffect, useRef, useState } from "react";
import { SITE } from "../../data/site";
import { InkArrow, InkFilters, InkFrame } from "../../components/PaperArt";
import { CATEGORIES, PaperDialog, PaperWall } from "./PaperWalls";
import aboutCharacter from "../../assets/paper/about-character.webp";
import playgroundBike from "../../assets/paper/playground-bike.png";
import processIllustration from "../../assets/paper/process-illustration.webp";
import { getAssetUrl } from "../../lib/assets";
import { sfx } from "../../lib/sound";
import "./paper-portfolio.css";

const wallFromHash = () => {
  const id = location.hash.replace("#wall-", "");
  return CATEGORIES.some((c) => c.id === id) ? id : null;
};
const asides = [
  [
  "A good question is usually the beginning.",
  "Yes, the bicycle really has physics.",
  "The source code is part of the story.",
  "Still curious? Me too.",
  "The bug waited until the demo to introduce itself.",
  "I named it temporary. It has tenure now.",
  "One quick fix became a side quest with its own map.",
  "The tests passed. I asked them to confirm.",
  "Neural networks are great at parties: they know how to make connections.",
  "I asked my model for a pun. It returned a loss function.",
  "My AI is very attentive. It keeps asking for more attention.",
  "I asked AI to draw a bike. It tried to train on the wheel.",
  "I tried explaining gradient descent to my friend. It went downhill.",
  "My TODO list has become a historical document.",
  "I refactored my code. It now makes the same mistakes more elegantly.",
  "I told Git I needed some space. It created another branch.",
  "The model was overfitting. I think it was trying too hard.",
  "I have a theory about everything. Unfortunately, very few are proven.",
  "Gravity has never let me down.",
  "My bicycle and I have a lot in common. We're both going through cycles.",
  "The universe is expanding. I think it needs some personal space.",
  "I tried to write clean code. It took that personally.",
  "Somewhere, a semicolon is missing. It knows what it did.",
  "The compiler and I disagree on a few things. Mostly everything.",
  "I don't have a procrastination problem. I have a scheduling optimisation problem.",
  "The website is responsive. I am working on that.",
  "I put a lot of thought into this. Most of it was unnecessary.",
  "This project was supposed to take a weekend. That was several weekends ago.",
  "I was going to write something clever here. Then I got distracted.",
  "If you've read all 30 of these, you might need a hobby. I say that with respect."
]
];
export default function PortfolioMode({
  onEnterTrack,
  openProject,
}: {
  onEnterTrack: () => void;
  openProject: (id: string) => void;
}) {
  const [wall, setWall] = useState<string | null>(wallFromHash);
  const [socials, setSocials] = useState(false);
  const [active, setActive] = useState("");
  const [primed, setPrimed] = useState<string | null>(null);
  const [aside, setAside] = useState(-1);
  const [gate, setGate] = useState(() => {
    try {
      return (
        matchMedia("(max-width:600px)").matches &&
        !matchMedia("(prefers-reduced-motion:reduce)").matches &&
        sessionStorage.getItem("paper-mobile-ack") !== "yes"
      );
    } catch {
      return false;
    }
  });
  const [splash, setSplash] = useState(
    () => !matchMedia("(prefers-reduced-motion:reduce)").matches,
  );
  const root = useRef<HTMLDivElement>(null),
    about = useRef<HTMLElement>(null),
    gag = useRef<HTMLDivElement>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 850);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const node = root.current;
    if (!node || !matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const samples: { x: number; y: number; time: number }[] = [];
    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const time = performance.now();
      samples.push({ x: event.clientX, y: event.clientY, time });
      while (samples.length && time - samples[0].time > 500) samples.shift();
      if (samples.length < 4) return;

      let distance = 0;
      let directionChanges = 0;
      let lastXDirection = 0;
      let lastYDirection = 0;
      for (let index = 1; index < samples.length; index++) {
        const dx = samples[index].x - samples[index - 1].x;
        const dy = samples[index].y - samples[index - 1].y;
        distance += Math.hypot(dx, dy);
        const xDirection = dx > 4 ? 1 : dx < -4 ? -1 : 0;
        const yDirection = dy > 4 ? 1 : dy < -4 ? -1 : 0;
        if (xDirection && lastXDirection && xDirection !== lastXDirection)
          directionChanges++;
        if (yDirection && lastYDirection && yDirection !== lastYDirection)
          directionChanges++;
        if (xDirection) lastXDirection = xDirection;
        if (yDirection) lastYDirection = yDirection;
      }
      const netDistance = Math.hypot(
        samples[samples.length - 1].x - samples[0].x,
        samples[samples.length - 1].y - samples[0].y,
      );
      if (distance < 260 || directionChanges < 3 || netDistance > distance * 0.65)
        return;

      node.classList.add("cursor-locate");
      clearTimeout(resetTimer);
      resetTimer = setTimeout(
        () => node.classList.remove("cursor-locate"),
        1800,
      );
      samples.length = 0;
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      clearTimeout(resetTimer);
      node.classList.remove("cursor-locate");
      document.removeEventListener("pointermove", onPointerMove);
    };
  }, []);
  useEffect(() => {
    const change = () => setWall(wallFromHash());
    addEventListener("popstate", change);
    addEventListener("hashchange", change);
    return () => {
      removeEventListener("popstate", change);
      removeEventListener("hashchange", change);
    };
  }, []);
  useEffect(() => {
    let pending = false;
    const update = () => {
      pending = false;
      const nav = root.current?.querySelector("nav");
      const navHeight = nav?.getBoundingClientRect().height ?? 114;
      const line = navHeight + 8 + (innerHeight - navHeight - 8) * 0.22;
      let current = "";
      for (const id of ["about", "work", "links"]) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (
        document.getElementById("links")!.getBoundingClientRect().bottom <= line
      )
        current = "";
      setActive(current);
      if (gag.current) {
        const r = gag.current.getBoundingClientRect();
        const p = Math.min(
          1,
          Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.65)),
        );
        gag.current.style.setProperty("--gag-p", String(p));
      }
    };
    const onScroll = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(update);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    let correctionTimer: number | undefined;
    const scheduleCorrection = () => {
      correctionTimer = window.setTimeout(() => {
        about.current?.classList.add("correction-shown");
      }, 3000);
    };
    if (document.readyState === "complete") {
      scheduleCorrection();
    } else {
      window.addEventListener("load", scheduleCorrection, { once: true });
    }
    return () => {
      if (correctionTimer !== undefined) {
        window.clearTimeout(correctionTimer);
      }
      window.removeEventListener("load", scheduleCorrection);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  useEffect(() => {
    const cancel = (e: PointerEvent) => {
      if (!(e.target as Element).closest(".work-box")) {
        clearTimeout(tapTimer.current);
        setPrimed(null);
      }
    };
    document.addEventListener("pointerdown", cancel);
    return () => {
      clearTimeout(tapTimer.current);
      document.removeEventListener("pointerdown", cancel);
    };
  }, []);
  const showWall = (id: string) => {
    clearTimeout(tapTimer.current);
    setPrimed(null);
    history.pushState(null, "", `#wall-${id}`);
    setWall(id);
    sfx.openProject();
  };
  const closeWall = () => {
    setWall(null);
    history.replaceState(null, "", "#work");
  };
  const handleCategory = (id: string, pointer: string) => {
    if (
      pointer !== "touch" ||
      primed === id ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      showWall(id);
      return;
    }
    clearTimeout(tapTimer.current);
    setPrimed(id);
    tapTimer.current = setTimeout(
      () => showWall(id),
      id === "research" || id === "playground" ? 900 : 650,
    );
  };
  const enterTrack = () => {
    setWall(null);
    onEnterTrack();
  };
  return (
    <div className="paper-portfolio" ref={root}>
      <InkFilters />
      <a className="skip-link" href="#work">
        Skip to projects
      </a>
      {splash && !gate && (
        <div className="paper-splash" aria-hidden="true">
          <span>AY</span>
        </div>
      )}
      {gate && (
        <PaperDialog
          title="Small-screen note"
          className="mobile-gate"
          onClose={() => {
            setGate(false);
            setSplash(false);
            try {
              sessionStorage.setItem("paper-mobile-ack", "yes");
            } catch {
              /* Storage is optional; dismissal still works. */
            }
          }}
        >
          <p>
            THIS SITE
            <br />
            AND THE PRINTS
            <br />
            WITHIN ARE BEST
            <br />
            EXPLORED ON
            <br />
            BIGGER SCREENS.
          </p>
          <button
            className="gate-enter"
            onClick={() => {
              setGate(false);
              setSplash(false);
              try {
                sessionStorage.setItem("paper-mobile-ack", "yes");
              } catch {
                /* Storage is optional. */
              }
            }}
          >
            I DON'T CARE
            <InkArrow />
          </button>
        </PaperDialog>
      )}
      <nav className="paper-nav" aria-label="Main">
        {["about", "work", "links"].map((id, i) => (
          <a
            key={id}
            href={`#${id}`}
            className={`paper-nav-link ${active === id ? "active" : ""}`}
            style={{ animationDelay: `${-0.24 * i}s` }}
            aria-current={active === id ? "location" : undefined}
          >
            <span>[{id === "links" ? "Links" : id.toUpperCase()}]</span>
          </a>
        ))}
      </nav>
      <main>
        <section
          className="paper-section paper-about"
          id="about"
          ref={about}
          aria-labelledby="about-name"
        >
          <img
            className="about-character"
            src={aboutCharacter}
            alt="Hand-drawn portrait of Amriteshkumar Yadav waving in a Santa hat."
          />
          <span className="about-hey" aria-hidden="true">
            — HEY.
          </span>
          <div className="about-name">
            <span>MY NAME IS</span>
            <h1 id="about-name">AMRITESHKUMAR YADAV</h1>
            <span>BUT YOU CAN CALL ME “AMRITESH”.</span>
          </div>
          <p className="about-first">
            AFTER STUDYING COMPUTER SCIENCE
            <br />
            AND AI / ML AT SRMIST, I KEPT
            <br />
            ASKING WHAT HAPPENS UNDER
            <br />
            THE HOOD.
          </p>
          <p className="about-second">
            I BUILD BACKEND SYSTEMS, LEARNED
            <br />
            MODELS AND TOOLS YOU CAN ACTUALLY
            <br />
            TRY. I LIKE COMPUTER VISION,
            <br />
            QUANT RESEARCH, SELF-HOSTING AND
            <br />
            THE{" "}
            <span className="mistake-word">
              OCASIONAL
              <i aria-hidden="true" />
              <span className="correct-word">OCCASIONAL</span>
            </span>{" "}
            EXPERIMENT.
          </p>
          <div className="about-torn">
            <p>
              I ALSO ACCEPT THAT
              <br />
              GETTING IT WRONG IS PART
              <br />
              OF FIGURING IT OUT.
            </p>
          </div>
          <p className="paper-sr">
            {SITE.education}. {SITE.openTo}. Engineering projects and
            source-backed experiments follow.
          </p>
        </section>
        <div className="paper-seam" />
        <section
          className="paper-section paper-work"
          id="work"
          aria-label="Work categories"
        >
          <h2 className="paper-sr">Projects, research and experiments</h2>
          <div className="paper-work-grid">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.id}
                className={`work-box box-${i} ${primed === c.id ? "tap-active" : ""}`}
                data-testid={`category-${c.id}`}
                aria-label={`Open ${c.name}`}
                onClick={(e) =>
                  handleCategory(
                    c.id,
                    (e.nativeEvent as PointerEvent).pointerType ?? "mouse",
                  )
                }
              >
                <InkFrame variant={i} />
                <span className="work-label">{c.label}</span>
                {c.stickers.map((s, j) => (
                  <span
                    key={s}
                    aria-hidden="true"
                    className={`paper-sticker sticker-${j}`}
                  >
                    {s}
                  </span>
                ))}
                {i === 5 && (
                  <span className="box-preview" aria-hidden="true">
                    <img
                      className="playground-preview-image"
                      src={playgroundBike}
                      alt=""
                    />
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
        <div className="paper-seam" />
        <section
          className="paper-section paper-links"
          id="links"
          aria-label="Contact and links"
        >
          <div className="paper-link-row">
            <a
              className="bracket-link"
              href={SITE.links.email}
              aria-label="Email amriteshyadav2004@gmail.com"
            >
              <span>[</span>E-MAIL<span>]</span>
            </a>
            <button className="bracket-link" onClick={() => setSocials(true)}>
              <span>[</span>SOCIALS<span>]</span>
            </button>
            <a
              className="bracket-link"
              href={getAssetUrl("resumes/Amriteshkumar_Yadav_Resume.pdf")}
              download="Amriteshkumar_Yadav_Resume.pdf"
              aria-label="Download résumé"
            >
              <span>[</span>RESUME<span>]</span>
            </a>
          </div>
          <figure className="process-print" data-testid="process-art">
            <img
              className="process-illustration"
              src={processIllustration}
              alt="Hand-drawn illustration of Amritesh sketching at a desk."
            />
          </figure>
          <p className="process-credit">ORIGINAL ART · AI-ASSISTED</p>
          <a
            href="#about"
            className="paper-signature"
            data-testid="nav-home"
            aria-label="Back to the beginning"
          >
            AY
          </a>
        </section>
        <div className="paper-gag" ref={gag}>
          <div className="gag-sheet">
            <svg viewBox="0 0 440 1150" aria-hidden="true" className="gag-line">
              <path
                d="M224 0c-8 132 8 149 2 284s-3 112 1 211-9 216-1 332 0 193-2 259"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m213 1069 10 18 12-19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <span className="gag-really">REALLY?</span>
            <span className="gag-still">STILL HERE??</span>
            <div className="gag-thanks">
              <span>THANK YOU!</span>
              <i aria-hidden="true">\ | /</i>
            </div>
            <div
              className={`gag-portrait-row ${aside % 2 === 0 ? "aside-left" : "aside-right"}`}
            >
              {aside >= 0 && (
                <p className="gag-aside" aria-live="polite">
                  {asides[aside]}
                </p>
              )}
              <button
                className="gag-character"
                onClick={() => setAside((a) => (a + 1) % asides.length)}
                aria-label="Click the portrait to reveal a note from the programmer"
              >
                <img src={aboutCharacter} alt="" />
                <span className="gag-click-cue" aria-hidden="true">
                  CLICK ME <span>↙</span>
                </span>
              </button>
            </div>
            <p className="gag-caption">ENGINEERING WITH A LITTLE CURIOSITY.</p>
          </div>
        </div>
      </main>
      {wall && (
        <PaperWall
          category={wall}
          onClose={closeWall}
          openProject={openProject}
          onEnterTrack={enterTrack}
        />
      )}
      {socials && (
        <PaperDialog
          title="Social links"
          onClose={() => setSocials(false)}
          className="social-dialog"
        >
          <h2>ELSEWHERE.</h2>
          <a href={SITE.links.github} target="_blank" rel="noreferrer">
            [ GITHUB ↗ ]
          </a>
          <a href={SITE.links.linkedin} target="_blank" rel="noreferrer">
            [ LINKEDIN ↗ ]
          </a>
          <a href={SITE.links.instagram} target="_blank" rel="noreferrer">
            [ INSTAGRAM ↗ ]
          </a>
        </PaperDialog>
      )}
    </div>
  );
}
