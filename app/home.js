"use client";
import { useState, useEffect } from "react";
import Gallery from "./certifications/gallery";
import { ArrowUpRight, ArrowDown, Download, Menu, X } from "lucide-react";
import { projects, jobs, profiles, email } from "./data";
import stats from "./stats.json";

import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiPython,
  SiBlazor,
  SiFigma,
  SiDocker,
  SiMongodb,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { TbBrandCSharp } from "react-icons/tb";
import { Award } from "lucide-react";
const skills = {
  React: SiReact,
  "Next.js": SiNextdotjs,
  Java: FaJava,
  "C#": TbBrandCSharp,
  "Node.js": SiNodedotjs,
  Python: SiPython,
  Blazor: SiBlazor,
  Figma: SiFigma,
  Docker: SiDocker,
  MongoDB: SiMongodb,
};
const sections = [
  "About",
  "Projects",
  "Experience",
  "Education",
  "Certifications",
  "Coding",
];
import { AsciiStream } from "./effects";
import Sculpture from "./sculpture";
function Art({ chat }) {
  return (
    <div className={"art " + (chat ? "chat" : "scan")}>
      {chat ? (
        <div className="messages">
          <b>✧ &nbsp; Doctor-Chat</b>
          <div>Can I talk to a specialist?</div>
          <div>Connecting you now…</div>
          <small>● &nbsp; Specialist connected</small>
        </div>
      ) : (
        <>
          <svg viewBox="0 0 500 270" aria-hidden="true">
            <g transform="translate(250 135) rotate(36)">
              {Array.from({ length: 57 }, (_, i) => (
                <ellipse
                  key={i}
                  cy={Number(((i - 28) * 3.65).toFixed(2))}
                  rx={Number(
                    (31 + 36 * Math.cos((i * Math.PI) / 56) ** 6).toFixed(3),
                  )}
                  ry="19"
                  stroke="currentColor"
                  fill="none"
                />
              ))}
            </g>
          </svg>
          <small>
            CT / 3D
            <br />
            512 × 512 × 400
          </small>
        </>
      )}
    </div>
  );
}
function Donut({ total, segments, label }) {
  const sum = segments.reduce((a, s) => a + s.value, 0);
  let acc = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="48" stroke="#1e2532" />
        {sum > 0 &&
          segments.map((s) => {
            if (!s.value) return null;
            const len = Number(((s.value / sum) * 100).toFixed(2));
            const offset = Number(((-acc / sum) * 100).toFixed(2));
            acc += s.value;
            return (
              <circle
                key={s.name}
                cx="60"
                cy="60"
                r="48"
                stroke={s.color}
                pathLength="100"
                strokeDasharray={`${len} 100`}
                strokeDashoffset={offset}
              />
            );
          })}
      </svg>
      <strong>
        {total}
        {label && <small>{label}</small>}
      </strong>
    </div>
  );
}

function buildHeatmap(calendar = {}, endDateStr) {
  if (!endDateStr) return { weeks: [], months: [] };
  const end = new Date(endDateStr + "T00:00:00Z");
  const endDay = end.getUTCDay();
  const totalDays = 26 * 7 + endDay + 1;
  const start = new Date(end.getTime() - (totalDays - 1) * 86400000);
  const weeks = [];
  const months = [];
  let currentMonth = "";
  for (let w = 0; w < 27; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      if (idx >= totalDays) {
        col.push(null);
        continue;
      }
      const cur = new Date(start.getTime() + idx * 86400000);
      const key = cur.toISOString().slice(0, 10);
      const count = calendar[key] || 0;
      const monthName = cur.toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      });
      if (d === 0 && monthName !== currentMonth) {
        currentMonth = monthName;
        months.push({ week: w, label: monthName });
      }
      col.push({ key, count });
    }
    weeks.push(col);
  }
  return { weeks, months };
}

function Coding() {
  const counts = stats.counts || [0, 0, 0];
  const dsaTotal = counts.reduce((a, b) => a + b, 0);
  const totalSolved = stats.totalSolved || dsaTotal;
  const topics = stats.topics || [];
  const maxTopic = Math.max(1, ...topics.map((t) => t.count));
  const badges = Object.values(profiles)
    .flatMap((_, idx) => {
      const name = Object.keys(profiles)[idx];
      return stats[name]?.badges || [];
    })
    .filter(Boolean);
  const { weeks, months } = buildHeatmap(stats.calendar, stats.date);

  const dsaSegments = [
    { name: "Easy", value: counts[0] || 0, color: "#208861" },
    { name: "Medium", value: counts[1] || 0, color: "#ed9e19" },
    { name: "Hard", value: counts[2] || 0, color: "#e64322" },
  ];
  const practiceSegments = [
    {
      name: "GeeksforGeeks",
      value: stats.GeeksforGeeks?.solved || 0,
      color: "#2f8d46",
    },
    {
      name: "LeetCode",
      value: stats.LeetCode?.solved || 0,
      color: "#ffa116",
    },
  ];
  const cpSegments = [
    {
      name: "CodeChef",
      value: stats.CodeChef?.solved || 0,
      color: "#2dd4bf",
    },
    {
      name: "HackerRank",
      value: stats.HackerRank?.submissions || 0,
      color: "#60a5fa",
    },
  ];

  return (
    <div className="codolio">
      <div className="kpiRow">
        <div className="dashCard kpi">
          <small>Questions Solved</small>
          <strong>{totalSolved || "200+"}</strong>
          <span>Across {Object.keys(profiles).length} platforms</span>
        </div>
        <div className="dashCard kpi">
          <small>Active Days</small>
          <strong>{stats.activeDays ?? "—"}</strong>
          <span>Max streak · {stats.maxStreak ?? 0} days</span>
        </div>
        <div className="dashCard heatmapCard">
          <div className="heatMeta">
            <span>
              Submissions <b>{stats.totalSubmissions ?? "—"}</b>
            </span>
            <span>
              Max.Streak <b>{stats.maxStreak ?? 0}</b>
            </span>
            <span>
              Current.Streak <b>{stats.currentStreak ?? 0}</b>
            </span>
          </div>
          <div className="heatGrid" role="img" aria-label="Submission activity">
            {weeks.map((col, wi) => (
              <div className="heatCol" key={wi}>
                {col.map((cell, di) => {
                  if (!cell) return <i key={di} className="empty" />;
                  const lvl =
                    cell.count === 0
                      ? 0
                      : cell.count === 1
                        ? 1
                        : cell.count <= 3
                          ? 2
                          : 3;
                  return (
                    <i
                      key={cell.key}
                      data-lvl={lvl}
                      title={`${cell.key}: ${cell.count} submissions`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="heatMonths">
            {months.map((m) => (
              <small key={m.week}>{m.label}</small>
            ))}
          </div>
        </div>
      </div>

      <div className="dashGrid">
        <div className="dashCol">
          <div className="dashCard">
            <div className="cardHead">
              <h3>Problem Solving Stats</h3>
              <small>Updated {stats.date || "—"}</small>
            </div>
            <div className="platformList">
              {Object.entries(profiles).map(([name, url]) => (
                <a className="platformRow" href={url} key={name}>
                  <div>
                    <b>{name}</b>
                    <small>{stats[name]?.summary || "View profile"}</small>
                  </div>
                  <ArrowUpRight size={17} />
                </a>
              ))}
            </div>
          </div>

          {badges.length > 0 && (
            <div className="dashCard">
              <div className="cardHead">
                <h3>Awards</h3>
                <small>{badges.length}</small>
              </div>
              <div className="badgeRow">
                {badges.map((b) => (
                  <span className="achievement" key={b}>
                    <Award size={16} />
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          {topics.length > 0 && (
            <div className="dashCard">
              <div className="cardHead">
                <h3>DSA Topic Analysis</h3>
                <small>Top {topics.length}</small>
              </div>
              <div className="topicList">
                {topics.map((t) => (
                  <div className="topicRow" key={t.name}>
                    <span>{t.name}</span>
                    <div className="topicTrack">
                      <div
                        style={{
                          width: `${Number(((t.count / maxTopic) * 100).toFixed(1))}%`,
                        }}
                      >
                        <b>{t.count}</b>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="dashCard distCard">
          <div className="cardHead">
            <h3>Question Distribution</h3>
          </div>

          <div className="distBlock">
            <h4>
              DSA <small>Based on Difficulty</small>
            </h4>
            <div className="distRow">
              <Donut total={dsaTotal} segments={dsaSegments} />
              <div className="distLegend">
                {dsaSegments.map((s) => (
                  <div key={s.name}>
                    <i style={{ background: s.color }} />
                    <span>{s.name}</span>
                    <b>{s.value}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="distBlock">
            <h4>
              Platforms <small>LeetCode & GeeksforGeeks</small>
            </h4>
            <div className="distRow">
              <Donut
                total={
                  (stats.LeetCode?.solved || 0) +
                  (stats.GeeksforGeeks?.solved || 0)
                }
                segments={practiceSegments}
              />
              <div className="distLegend">
                {practiceSegments.map((s) => (
                  <div key={s.name}>
                    <i style={{ background: s.color }} />
                    <span>{s.name}</span>
                    <b>{s.value}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="distBlock">
            <h4>
              Competitive Programming <small>CodeChef & HackerRank</small>
            </h4>
            <div className="distRow">
              <Donut
                total={
                  (stats.CodeChef?.solved || 0) +
                  (stats.HackerRank?.submissions || 0)
                }
                segments={cpSegments}
              />
              <div className="distLegend">
                {cpSegments.map((s) => (
                  <div key={s.name}>
                    <i style={{ background: s.color }} />
                    <span>{s.name}</span>
                    <b>{s.value}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default function Home({ files }) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState("About");
  useEffect(() => {
    const onScroll = () =>
      setActive(
        sections
          .filter(
            (s) =>
              document.getElementById(s).getBoundingClientRect().top <
              innerHeight * 0.4,
          )
          .pop() || "About",
      );
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div>
      <header>
        <div className="wrap">
          <a className="logo" href="#About">
            <svg
              width="30"
              height="30"
              viewBox="-16 -16 32 32"
              aria-hidden="true"
            >
              {Array.from({ length: 6 }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + i * 30 + ")"}
                  d="M0 -15V15"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
              ))}
            </svg>{" "}
            Ashray Shetty
          </a>
          <nav className={open ? "open" : ""}>
            {sections.map((s) => (
              <a
                key={s}
                href={"#" + s}
                aria-current={active === s ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {s}
              </a>
            ))}
          </nav>
          <a className="talk" href="#connect" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight size={19} />
          </a>
          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero wrap" id="About">
          <AsciiStream />
          <div>
            <div className="intro">
              <img src="/photo.jpg" alt="Ashray Shetty" />
              <div>
                <div className="greeting">
                  <span className="blob" aria-hidden="true" />
                  Hi, I’m Ashray
                </div>{" "}
                <small>Bengaluru, India</small>
              </div>
            </div>
            <h1>
              Full-stack
              <br />
              <em>Engineer.</em>
            </h1>
            <p>
              I build real-time software for manufacturing and healthcare, from
              factory dashboards to 3D medical imaging tools.
            </p>
            <div className="actions">
              <a href="#Projects">
                View projects <ArrowDown size={18} />
              </a>
              <a href="/Ashray-Shetty.pdf" download>
                Download résumé <Download size={18} />
              </a>
            </div>
          </div>
          <Sculpture />
        </section>
        <div className="strip wrap">
          <div className="ticker">
            <div className="track">
              {[0, 1].map((n) => (
                <div key={n} aria-hidden={!!n}>
                  {Object.entries(skills).map(([t, Icon]) => (
                    <b key={t}>
                      <Icon aria-hidden />
                      {t}
                    </b>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="wrap">
          <section id="Projects">
            <h2>
              Selected projects<span>.</span>
            </h2>
            <div className="cards">
              {projects.map((p, i) => (
                <article key={p.title}>
                  <Art chat={i} />
                  <small>
                    0{i + 1} /{" "}
                    {i ? "Real-time communication" : "Medical imaging"}
                  </small>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <div className="tags" aria-label="Tech stack">
                    {p.tools.split(" · ").map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {p.github && (
                    <a className="projectLink" href={p.github}>
                      GitHub <ArrowUpRight size={16} />
                    </a>
                  )}
                  {p.live && (
                    <a className="projectLink" href={p.live}>
                      Live project <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
          <section id="Experience">
            <h2>
              Experience<span>.</span>
            </h2>
            {jobs.map(([date, title, body]) => (
              <div className="job" key={title}>
                <small>{date}</small>
                <div>
                  <h3>{title}</h3>
                  <b>AceMicromatic Manufacturing Intelligence Technologies</b>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </section>
          <section id="Education">
            <h2>
              Education<span>.</span>
            </h2>
            <div className="job">
              <small>Oct 2022 — Feb 2026</small>
              <div>
                <h3>BE in Computer Science and Engineering</h3>St Joseph
                Engineering College · Mangalore · 8.78/10 CGPA
              </div>
            </div>
            <div className="job">
              <small>2020 — 2022</small>
              <div>
                <h3>Pre-University Course · PCMC</h3>Govinda Dasa PU College ·
                Surathkal
              </div>
            </div>
          </section>
        </div>
        <section className="certificates" id="Certifications">
          <h2>
            Certifications<span>.</span>
          </h2>
          {files.length ? (
            <Gallery files={files} />
          ) : (
            <p>No certificates published yet.</p>
          )}
        </section>
        <div className="wrap">
          <section id="Coding">
            <h2>
              Competitive coding<span>.</span>
            </h2>
            <Coding />
          </section>
        </div>
      </main>
      <footer id="connect">
        <div className="wrap">
          <h2>Let’s connect.</h2>
          <a href={"mailto:" + email}>{email} ↗</a>
          <a href="https://github.com/ashrayshetty001">GitHub ↗</a>
          <a href="https://linkedin.com/in/Ashray-V-Shetty-9796162b4">
            LinkedIn ↗
          </a>
          <a href="#About">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
