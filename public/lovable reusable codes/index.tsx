import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { allCategories, groupLabels, type Category, type Project, type Quotient } from "@/lib/stream-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STREAM — QiDS Curriculum Intelligence" },
      { name: "description", content: "Structured STREAM learning pathways — by grade, science topic, and global goal — inside the QiDS development infrastructure." },
      { property: "og:title", content: "STREAM — QiDS Curriculum Intelligence" },
      { property: "og:description", content: "A curated curriculum architecture for educators, parents, and institutions." },
    ],
  }),
  component: StreamPage,
});

type Group = "grade" | "science" | "goal";

function StreamPage() {
  const [group, setGroup] = useState<Group>("grade");
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const cats = useMemo(() => allCategories.filter((c) => c.group === group), [group]);
  const currentCat = useMemo(
    () => cats.find((c) => c.id === activeCat) ?? cats[0],
    [cats, activeCat],
  );

  const visibleProjects = useMemo(() => {
    if (!currentCat) return [];
    if (!query.trim()) return currentCat.projects;
    const q = query.toLowerCase();
    return currentCat.projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.outcomes.join(" ").toLowerCase().includes(q),
    );
  }, [currentCat, query]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <TopBar />
      <Hero />
      <Browser
        group={group}
        setGroup={(g) => {
          setGroup(g);
          setActiveCat(null);
          setQuery("");
        }}
        cats={cats}
        currentCat={currentCat}
        setActiveCat={setActiveCat}
        query={query}
        setQuery={setQuery}
        visibleProjects={visibleProjects}
        onOpen={setOpenProject}
      />
      <QuotientPanel />
      <Philosophy />
      <Catalog onOpen={setOpenProject} />
      <FooterBlock />
      {openProject && <DetailDrawer project={openProject} onClose={() => setOpenProject(null)} />}
    </main>
  );
}

/* ----------------------------- TOP BAR ----------------------------- */

function TopBar() {
  return (
    <header className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 items-center gap-6 px-6 py-5 md:px-10">
        <div className="col-span-6 flex items-center gap-3 md:col-span-3">
          <div className="grid h-7 w-7 place-items-center border border-border-strong">
            <span className="font-mono text-[10px] tracking-widest">QD</span>
          </div>
          <span className="font-mono text-xs tracking-[0.18em] text-muted-foreground">
            QiDS / STREAM
          </span>
        </div>
        <nav className="col-span-6 hidden items-center justify-center gap-8 md:col-span-6 md:flex">
          {["Curriculum", "Quotients", "Philosophy", "Catalog"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="text-xs tracking-wide text-muted-foreground transition-colors hover:text-foreground">
              {l}
            </a>
          ))}
        </nav>
        <div className="col-span-6 flex justify-end gap-2 md:col-span-3">
          <button className="border border-border-strong px-3 py-2 text-xs tracking-wide text-muted-foreground transition-colors hover:text-foreground">
            Sign in
          </button>
          <button className="bg-primary px-3 py-2 text-xs tracking-wide text-primary-foreground transition-opacity hover:opacity-90">
            Facilitator access
          </button>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------- HERO ------------------------------ */

function Hero() {
  return (
    <section className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-6 px-6 py-20 md:px-10 md:py-28">
        <div className="col-span-12 md:col-span-2">
          <div className="eyebrow">01 — Curriculum</div>
        </div>
        <div className="col-span-12 md:col-span-8">
          <h1 className="serif-display text-[44px] md:text-[68px]">
            A curriculum architecture for the engineers
            <span className="text-muted-foreground"> who help others live on the ground.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            STREAM is the applied-intelligence layer of QiDS — structured learning pathways
            indexed by grade, science topic, and global goal. Built for educators, facilitators,
            and institutions who treat curriculum as infrastructure.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a href="#curriculum" className="group inline-flex items-center gap-3 bg-primary px-5 py-3 text-sm text-primary-foreground transition-opacity hover:opacity-90">
              Browse curriculum
              <span className="font-mono text-xs">→</span>
            </a>
            <a href="#philosophy" className="inline-flex items-center gap-3 border border-border-strong px-5 py-3 text-sm text-foreground transition-colors hover:border-foreground/60">
              Read the philosophy
            </a>
          </div>
        </div>
        <div className="col-span-12 md:col-span-2">
          <div className="space-y-3 text-xs tracking-wide text-muted-foreground">
            <div className="font-mono">v1.0 · MVP</div>
            <div>Part of the QiDS development infrastructure.</div>
          </div>
        </div>
      </div>

      {/* Metric strip */}
      <div className="rule-t">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4 md:px-10">
          {[
            ["05", "grade bands"],
            ["06", "science strands"],
            ["14", "global goals"],
            ["IQ·EQ·SQ·AQ", "quotient mapping"],
          ].map(([k, v]) => (
            <div key={v} className="flex items-baseline gap-3">
              <div className="serif-display text-2xl text-foreground">{k}</div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- BROWSER ----------------------------- */

function Browser({
  group,
  setGroup,
  cats,
  currentCat,
  setActiveCat,
  query,
  setQuery,
  visibleProjects,
  onOpen,
}: {
  group: Group;
  setGroup: (g: Group) => void;
  cats: Category[];
  currentCat: Category | undefined;
  setActiveCat: (id: string) => void;
  query: string;
  setQuery: (q: string) => void;
  visibleProjects: Project[];
  onOpen: (p: Project) => void;
}) {
  return (
    <section id="curriculum" className="rule-b">
      <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-24">
        <SectionHead index="02" title="Three lenses, one structure" caption="Choose a lens. The pathways below recompose around it." />

        {/* Segmented control */}
        <div className="mt-10 grid grid-cols-1 border border-border-strong md:grid-cols-3">
          {(Object.keys(groupLabels) as Group[]).map((g, i) => {
            const active = group === g;
            return (
              <button
                key={g}
                onClick={() => setGroup(g)}
                className={[
                  "px-6 py-5 text-left transition-colors",
                  i > 0 ? "border-t border-border-strong md:border-l md:border-t-0" : "",
                  active ? "bg-surface-elevated text-foreground" : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <div className="font-mono text-[11px] tracking-widest text-muted-foreground">
                  {String(i + 1).padStart(2, "0")} / Lens
                </div>
                <div className="mt-2 text-lg">{groupLabels[g]}</div>
                {active && (
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-accent">Selected</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Categories + search */}
        <div className="mt-12 grid grid-cols-12 gap-6">
          <aside className="col-span-12 md:col-span-3">
            <div className="eyebrow mb-4">Categories</div>
            <ul className="border-t border-rule">
              {cats.map((c) => {
                const active = currentCat?.id === c.id;
                return (
                  <li key={c.id} className="rule-b">
                    <button
                      onClick={() => setActiveCat(c.id)}
                      className={[
                        "flex w-full items-start justify-between gap-3 py-4 text-left transition-colors",
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      <span className="text-sm">{c.name}</span>
                      <span className="font-mono text-[10px] tracking-widest text-muted-foreground">
                        {String(c.projects.length).padStart(2, "0")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="col-span-12 md:col-span-9">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
              <div>
                <div className="eyebrow">Pathway</div>
                <h3 className="serif-display mt-2 text-3xl">{currentCat?.name}</h3>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground">{currentCat?.caption}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Filter</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search this pathway"
                  className="w-64 border border-border-strong bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-foreground/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-px bg-rule md:grid-cols-2">
              {visibleProjects.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i + 1} onOpen={() => onOpen(p)} />
              ))}
              {visibleProjects.length === 0 && (
                <div className="bg-background p-10 text-sm text-muted-foreground">
                  No pathways match this filter. Adjust the search to widen the set.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  return (
    <article className="group bg-background p-7 transition-colors hover:bg-surface">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[11px] tracking-widest text-muted-foreground">
          {String(index).padStart(2, "0")}
        </span>
        <span className="font-mono text-[11px] tracking-widest text-muted-foreground">{project.age}</span>
      </div>
      <h4 className="serif-display mt-5 text-2xl leading-tight">{project.title}</h4>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 text-xs">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Primary</dt>
          <dd className="mt-1 text-foreground">{project.primaryIdea}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Extension</dt>
          <dd className="mt-1 text-muted-foreground">{project.extension}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        {project.outcomes.slice(0, 3).map((o) => (
          <span key={o} className="border border-rule px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {o}
          </span>
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between border-t border-rule pt-4">
        <QuotientBar q={project.quotients} />
        <button
          onClick={onOpen}
          className="font-mono text-[11px] uppercase tracking-widest text-foreground transition-colors hover:text-accent"
        >
          Open dossier →
        </button>
      </div>
    </article>
  );
}

function QuotientBar({ q }: { q: Record<Quotient, number> }) {
  const order: Quotient[] = ["IQ", "EQ", "SQ", "AQ"];
  const colors: Record<Quotient, string> = {
    IQ: "var(--iq)",
    EQ: "var(--eq)",
    SQ: "var(--sq)",
    AQ: "var(--aq)",
  };
  return (
    <div className="flex items-center gap-3">
      {order.map((k) => (
        <div key={k} className="flex items-center gap-1.5">
          <div className="h-2 w-8 bg-muted">
            <div className="h-full" style={{ width: `${q[k]}%`, background: colors[k] }} />
          </div>
          <span className="font-mono text-[10px] tracking-widest text-muted-foreground">{k}</span>
        </div>
      ))}
    </div>
  );
}

/* --------------------------- QUOTIENT PANEL ------------------------ */

function QuotientPanel() {
  const aggregate = useMemo(() => {
    const sums: Record<Quotient, number> = { IQ: 0, EQ: 0, SQ: 0, AQ: 0 };
    let n = 0;
    for (const c of allCategories) {
      for (const p of c.projects) {
        sums.IQ += p.quotients.IQ;
        sums.EQ += p.quotients.EQ;
        sums.SQ += p.quotients.SQ;
        sums.AQ += p.quotients.AQ;
        n++;
      }
    }
    return {
      IQ: Math.round(sums.IQ / n),
      EQ: Math.round(sums.EQ / n),
      SQ: Math.round(sums.SQ / n),
      AQ: Math.round(sums.AQ / n),
    };
  }, []);

  return (
    <section id="quotients" className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-6 px-6 py-20 md:px-10 md:py-24">
        <div className="col-span-12 md:col-span-4">
          <SectionHead index="03" title="QiDS quotient alignment" caption="How STREAM contributes across intelligence, emotion, social judgement, and adaptive resilience." stacked />
          <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
            STREAM is primarily an IQ-forward discipline. Its meaningful contribution to EQ
            and SQ emerges through collaborative inquiry and stewardship of place. AQ is
            developed selectively, where problem-solving and resilience are the subject of
            the work itself.
          </p>
        </div>

        <div className="col-span-12 md:col-span-8">
          <div className="grid grid-cols-1 gap-px bg-rule md:grid-cols-2">
            <div className="bg-background p-8">
              <div className="eyebrow">Aggregate weighting</div>
              <RadarChart values={aggregate} />
            </div>
            <div className="bg-background p-8">
              <div className="eyebrow">Per-quotient note</div>
              <ul className="mt-6 space-y-5">
                <QuotientNote q="IQ" value={aggregate.IQ} note="Concept formation, modelling, measurement, and reasoning under constraint." />
                <QuotientNote q="EQ" value={aggregate.EQ} note="Collaborative inquiry, user empathy, and the care of working in groups." />
                <QuotientNote q="SQ" value={aggregate.SQ} note="Civic context, sustainability, and responsibility to place and community." />
                <QuotientNote q="AQ" value={aggregate.AQ} note="Iteration after failure, prototyping under uncertainty, and resilience over time." />
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuotientNote({ q, value, note }: { q: Quotient; value: number; note: string }) {
  const color = { IQ: "var(--iq)", EQ: "var(--eq)", SQ: "var(--sq)", AQ: "var(--aq)" }[q];
  return (
    <li className="grid grid-cols-[40px_1fr_60px] items-start gap-4">
      <div className="font-mono text-[11px] uppercase tracking-widest" style={{ color }}>{q}</div>
      <div className="text-sm text-muted-foreground">{note}</div>
      <div className="text-right font-mono text-xs text-foreground">{value}</div>
    </li>
  );
}

function RadarChart({ values }: { values: Record<Quotient, number> }) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100;
  const axes: Quotient[] = ["IQ", "EQ", "SQ", "AQ"];
  const angle = (i: number) => (-Math.PI / 2) + (i * (Math.PI * 2)) / axes.length;
  const point = (i: number, v: number) => {
    const a = angle(i);
    const rad = (v / 100) * r;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad] as const;
  };
  const poly = axes.map((k, i) => point(i, values[k]).join(",")).join(" ");

  return (
    <div className="mt-6 flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {[0.25, 0.5, 0.75, 1].map((s) => (
          <polygon
            key={s}
            points={axes
              .map((_, i) => {
                const a = angle(i);
                return [cx + Math.cos(a) * r * s, cy + Math.sin(a) * r * s].join(",");
              })
              .join(" ")}
            fill="none"
            stroke="var(--rule)"
            strokeWidth={1}
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = point(i, 100);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--rule)" strokeWidth={1} />;
        })}
        <polygon points={poly} fill="var(--accent)" fillOpacity={0.18} stroke="var(--accent)" strokeWidth={1.5} />
        {axes.map((k, i) => {
          const [x, y] = point(i, 118);
          return (
            <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontFamily="ui-monospace, monospace" fill="var(--muted-foreground)" letterSpacing="2">
              {k}
            </text>
          );
        })}
      </svg>
      <div className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Averaged across {allCategories.reduce((n, c) => n + c.projects.length, 0)} pathways
      </div>
    </div>
  );
}

/* --------------------------- PHILOSOPHY ---------------------------- */

function Philosophy() {
  return (
    <section id="philosophy" className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-6 px-6 py-24 md:px-10 md:py-32">
        <div className="col-span-12 md:col-span-2">
          <div className="eyebrow">04 — Position</div>
        </div>
        <div className="col-span-12 md:col-span-8">
          <blockquote className="serif-display text-[32px] leading-[1.15] md:text-[44px]">
            Somewhere there are engineers helping others fly faster than sound.
            <span className="text-muted-foreground"> Where are the engineers helping those who must live on the ground?</span>
          </blockquote>

          <div className="mt-12 grid grid-cols-1 gap-px bg-rule md:grid-cols-3">
            <PhilCard
              title="Arts"
              body="Arts introduce judgement, interpretation, and the capacity to choose between paths that are all technically possible. Without them, engineering builds only what is fastest."
            />
            <PhilCard
              title="Research"
              body="Research locates a prototype inside its context — its history, its ecology, its consequences. Without it, an invention forgets the world it lives in."
            />
            <PhilCard
              title="Sustainability"
              body="Sustainability is not a topic; it is the quiet test applied to every pathway: does this help people, places, and systems live well over time?"
            />
          </div>

          <p className="mt-12 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            STREAM in QiDS is shaped by this position. The pathways above privilege grounded,
            useful, and locally relevant work — bottle filters before rocketry, soil
            profiles before space stations — because applied intelligence is most credible
            when it serves the people standing nearest to it.
          </p>
        </div>
      </div>
    </section>
  );
}

function PhilCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-background p-8">
      <div className="eyebrow">{title}</div>
      <p className="mt-5 text-sm leading-relaxed text-foreground">{body}</p>
    </div>
  );
}

/* ----------------------------- CATALOG ----------------------------- */

function Catalog({ onOpen }: { onOpen: (p: Project) => void }) {
  const [mode, setMode] = useState<Group>("goal");
  const [query, setQuery] = useState("");
  const cats = allCategories.filter((c) => c.group === mode);

  return (
    <section id="catalog" className="rule-b">
      <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-24">
        <SectionHead index="05" title="Project catalog" caption="Three entry modes into the same library. Browse, filter, and open a project dossier." />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(groupLabels) as Group[]).map((g) => {
              const active = mode === g;
              return (
                <button
                  key={g}
                  onClick={() => setMode(g)}
                  className={[
                    "border px-3 py-2 text-xs tracking-wide transition-colors",
                    active
                      ? "border-foreground text-foreground"
                      : "border-border-strong text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {groupLabels[g]}
                </button>
              );
            })}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the catalog"
            className="w-72 border border-border-strong bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-foreground/60 focus:outline-none"
          />
        </div>

        <div className="mt-10 space-y-12">
          {cats.map((cat) => {
            const items = query
              ? cat.projects.filter((p) =>
                  (p.title + p.summary + p.outcomes.join(" ")).toLowerCase().includes(query.toLowerCase()),
                )
              : cat.projects;
            if (items.length === 0) return null;
            return (
              <div key={cat.id} className="grid grid-cols-12 gap-6">
                <div className="col-span-12 md:col-span-3">
                  <div className="eyebrow">{groupLabels[cat.group]}</div>
                  <h4 className="serif-display mt-3 text-2xl">{cat.name}</h4>
                  <p className="mt-2 text-sm text-muted-foreground">{cat.caption}</p>
                </div>
                <div className="col-span-12 md:col-span-9">
                  <div className="flex flex-wrap gap-2">
                    {items.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => onOpen(p)}
                        className="group flex max-w-md items-baseline gap-3 border border-border-strong px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-foreground/60 hover:text-foreground"
                      >
                        <span className="font-mono text-[10px] tracking-widest text-muted-foreground group-hover:text-accent">
                          {p.age.replace("Grades ", "G").replace("Ages ", "A")}
                        </span>
                        <span className="text-foreground">{p.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* --------------------------- DETAIL DRAWER ------------------------- */

function DetailDrawer({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button aria-label="Close" onClick={onClose} className="flex-1 bg-background/70 backdrop-blur-[2px]" />
      <aside className="w-full max-w-2xl overflow-y-auto border-l border-border-strong bg-background">
        <div className="rule-b flex items-center justify-between px-8 py-5">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Project dossier
          </div>
          <button onClick={onClose} className="font-mono text-xs text-muted-foreground hover:text-foreground">
            Close ✕
          </button>
        </div>

        <div className="px-8 py-10">
          <div className="eyebrow">{project.age}</div>
          <h2 className="serif-display mt-4 text-4xl leading-tight">{project.title}</h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">{project.summary}</p>

          <div className="mt-8 border-t border-rule pt-6">
            <div className="eyebrow mb-3">Quotient alignment</div>
            <QuotientBar q={project.quotients} />
          </div>

          <DossierBlock label="Purpose">{project.primaryIdea}</DossierBlock>
          <DossierBlock label="Materials">
            <ul className="space-y-1">
              {project.materials.map((m) => <li key={m}>— {m}</li>)}
            </ul>
          </DossierBlock>
          <DossierBlock label="Process">
            <ol className="space-y-1">
              {project.process.map((s, i) => (
                <li key={s}>
                  <span className="font-mono text-[10px] tracking-widest text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>{" "}
                  {s}
                </li>
              ))}
            </ol>
          </DossierBlock>
          <DossierBlock label="Learning outcomes">
            <div className="flex flex-wrap gap-2">
              {project.outcomes.map((o) => (
                <span key={o} className="border border-rule px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {o}
                </span>
              ))}
            </div>
          </DossierBlock>
          <DossierBlock label="Sustainability connection">{project.sustainability}</DossierBlock>
          <DossierBlock label="Research connection">{project.research}</DossierBlock>
          <DossierBlock label="Arts connection">{project.arts}</DossierBlock>
          <DossierBlock label="Extension">{project.extension}</DossierBlock>
        </div>
      </aside>
    </div>
  );
}

function DossierBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 grid grid-cols-12 gap-4 border-t border-rule pt-6">
      <div className="col-span-12 md:col-span-3">
        <div className="eyebrow">{label}</div>
      </div>
      <div className="col-span-12 text-sm leading-relaxed text-foreground md:col-span-9">{children}</div>
    </section>
  );
}

/* ------------------------------ FOOTER ----------------------------- */

function FooterBlock() {
  return (
    <footer>
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-6 px-6 py-16 md:px-10">
        <div className="col-span-12 md:col-span-6">
          <div className="eyebrow">QiDS / STREAM</div>
          <p className="serif-display mt-4 text-2xl leading-tight">
            Curriculum as infrastructure. Cohered by design, not by slogan.
          </p>
        </div>
        <div className="col-span-12 grid grid-cols-2 gap-6 md:col-span-6 md:grid-cols-3">
          {[
            ["System", ["Curriculum", "Quotients", "Philosophy"]],
            ["Library", ["Catalog", "By grade", "By goal"]],
            ["Institution", ["Facilitators", "Reports", "Contact"]],
          ].map(([h, items]) => (
            <div key={h as string}>
              <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{h}</div>
              <ul className="mt-3 space-y-2">
                {(items as string[]).map((i) => (
                  <li key={i} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    <a href="#">{i}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="rule-t">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-6 py-6 font-mono text-[11px] uppercase tracking-widest text-muted-foreground md:px-10">
          <div>© QiDS · Development infrastructure</div>
          <div>STREAM v1.0 · MVP</div>
        </div>
      </div>
    </footer>
  );
}

/* --------------------------- SECTION HEAD -------------------------- */

function SectionHead({
  index,
  title,
  caption,
  stacked = false,
}: {
  index: string;
  title: string;
  caption: string;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <div>
        <div className="eyebrow">{index}</div>
        <h2 className="serif-display mt-4 text-3xl leading-tight md:text-4xl">{title}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{caption}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 md:col-span-2">
        <div className="eyebrow">{index}</div>
      </div>
      <div className="col-span-12 md:col-span-10">
        <h2 className="serif-display text-3xl leading-tight md:text-5xl">{title}</h2>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground md:text-base">{caption}</p>
      </div>
    </div>
  );
}
