import React, { useEffect, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import {
  ArrowUpRight, Github, Linkedin, Mail, MapPin, Download, Menu, X,
  Sun, Moon, Code2, Database, Globe, Terminal, ExternalLink, Send,
  CheckCircle2
} from "lucide-react";
import "./styles.css";

const PROFILE = {
  name: "Shamir Bukhari",
  role: "Full Stack Web Development Intern",
  tagline: "BCA student building practical, user-focused software.",
  location: "Rajkot, Gujarat, India",
  email: "Shamirsaiyad0875@gmail.com",
  github: "https://github.com/shamir0513",
  linkedin: "https://www.linkedin.com/in/shamir-bukhari-876324370",
  resume: "/resume.pdf"
};

const skills = [
  ["Java", "Language", Code2],
  ["Python", "Language", Terminal],
  ["C++", "Language", Code2],
  ["SQL", "Language", Database],
  ["HTML & CSS", "Frontend", Globe],
  ["React", "Frontend", Globe],
  ["Node.js", "Backend", Terminal],
  ["Express", "Backend", Terminal],
  ["Flask", "Backend", Terminal],
  ["MySQL", "Database", Database],
  ["SQLite", "Database", Database],
  ["Git & GitHub", "Tools", Github]
];

const projects = [
  {
    title: "AI Resume Analyzer",
    description: "A resume analysis application designed to compare candidate resumes with job descriptions and present a meaningful match score.",
    tech: ["Python", "MySQL", "Tkinter"],
    github: "https://github.com/shamir0513/AI-RESUME-ANALYSER"
  },
  {
    title: "Medical Store Management System",
    description: "Desktop management system for medicine inventory, billing, stock updates and receipt generation.",
    tech: ["Python", "Tkinter", "SQLite"],
    github: "https://github.com/shamir0513/MEDICAL-STORE-MANAGEMENT-SYS"
  },
  {
    title: "IPL Performance Analytics",
    description: "Data visualization project transforming IPL match and delivery data into performance insights and interactive visual analysis.",
    tech: ["Python", "Pandas", "NumPy", "Matplotlib"],
    github: "https://github.com/shamir0513/IPL-Performance-Analytics-and-Visualization-System"
  },
  {
    title: "New Year Countdown Web Application",
    description: "A responsive countdown web application with real-time updates and dynamic date logic.",
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/shamir0513/COUNTDOWN-TO-NEW-YEAR"
  }
];

const experience = [
  {
    date: "2026 — Present",
    title: "Intern — Full Stack Web Development",
    company: "Future Interns",
    text: "Working on practical full-stack web development tasks and building portfolio-ready applications."
  },
  {
    date: "Feb 2026",
    title: "Software Engineering Virtual Experience",
    company: "Electronic Arts — Forage",
    text: "Proposed a new feature for EA Sports College Football and applied OOP concepts while working through debugging tasks."
  },
  {
    date: "Nov 2025",
    title: "Technology Analyst — Virtual",
    company: "Deloitte Australia — Forage",
    text: "Completed an SDLC-focused job simulation and designed a technical proposal including architecture and data flows, demonstrating requirement analysis, solution design and agile methodology."
  },
  {
    date: "Nov 2025",
    title: "Software Development Trainee",
    company: "Infosys Certification Program",
    text: "Completed a full-stack development certification with hands-on work in coding standards, debugging and version control."
  }
];

export default function App() {
  const [dark, setDark] = useState(true);
  const [menu, setMenu] = useState(false);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const busy = state === "sending";
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  useEffect(() => {
    if (!siteKey) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.onerror = () => setError("Verification unavailable. Please email me directly.");
    document.head.appendChild(script);
    return () => script.remove();
  }, [siteKey]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenu(false);
  };

  const submitContact = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (busy) return;
    const data = Object.fromEntries(new FormData(form));
    data.token = data["cf-turnstile-response"];
    if (siteKey && !data.token) return setError("Complete the verification first, or email me directly.");
    const base = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "https://future-fs-01-xiaj.onrender.com");
    setState("sending");
    setError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data), signal: controller.signal
      });
      if (response.status === 429) throw Error("Please wait 10 minutes before retrying.");
      if (response.status === 400) throw Error("Check your name, email and message.");
      if (response.status === 403) throw Error("Verification failed. Refresh the page or email me directly.");
      if (!response.ok || (await response.json()).success !== true) throw Error();
      form.reset();
      setState("sent");
    } catch (err) {
      setState("failed");
      setError(err.name === "Error" && err.message || "I couldn’t confirm delivery. Please retry or email me directly.");
    } finally {
      clearTimeout(timer);
      if (siteKey) window.turnstile?.reset();
    }
  };

  return (
    <div className="app">
      <header className="nav">
        <button className="brand" onClick={() => scrollTo("home")}>SB<span>.</span></button>
        <nav className={menu ? "navlinks open" : "navlinks"}>
          {["home","about","skills","projects","experience","contact"].map((item) =>
            <button key={item} onClick={() => scrollTo(item)}>{item[0].toUpperCase()+item.slice(1)}</button>
          )}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">
            {dark ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
          <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu">
            {menu ? <X/> : <Menu/>}
          </button>
        </div>
      </header>

      <main>
        <section id="home" className="hero section">
  <div className="hero-copy reveal">
    <p className="eyebrow">HELLO, I'M</p>

    <h1>
      Shamir<br />
      <span>Bukhari.</span>
    </h1>

    <p className="hero-role">
      BCA Student · Full Stack Web Developer
    </p>

    <p className="hero-text">
      I build practical web applications and software solutions using
  React, Node.js, Python, Java and SQL. I'm focused on creating
  clean, responsive and user-friendly digital experiences.
    </p>

    <div className="cta-row">
      <button
        className="primary"
        onClick={() => scrollTo("projects")}
      >
        View My Projects <ArrowUpRight size={18} />
      </button>

      <a
        className="secondary"
        href={PROFILE.resume}
        download
      >
        Download Resume <Download size={17} />
      </a>
    </div>

    <div className="social-row">
      <a
        href={PROFILE.github}
        target="_blank"
        rel="noreferrer"
      >
        <Github size={19} />
      </a>

      <a
        href={PROFILE.linkedin}
        target="_blank"
        rel="noreferrer"
      >
        <Linkedin size={19} />
      </a>

      <a href={`mailto:${PROFILE.email}`}>
        <Mail size={19} />
      </a>
    </div>

    <div className="hero-meta">
      <span>📍 Rajkot, Gujarat, India</span>
      <span>🎓 BCA · Marwadi University</span>
    </div>
  </div>

  <div className="hero-card reveal">
    <div className="orb"></div>

    <div className="code-card">
      <div className="dots">
        <i></i>
        <i></i>
        <i></i>
      </div>

      <pre>{`const developer = {
  name: "Shamir Bukhari",
  degree: "BCA",
  focus: "Full Stack Development",

  stack: [
    "React", "Node.js",
    "Python", "Java",
    "SQL"
  ],

  status: "Open to opportunities"
};`}</pre>
    </div>
  </div>
</section>

        <section id="about" className="section">
  <div className="section-head">
    <p className="eyebrow">01 — ABOUT</p>

    <h2>
      Building with curiosity<br />
      <span>and purpose.</span>
    </h2>
  </div>

  <div className="about-grid">
    <div className="about-text">
      <p>
        I'm a Bachelor of Computer Applications student at Marwadi
        University, focused on software development and building
        practical technology solutions.
      </p>

      <p>
        My interests span full stack web development, programming,
        databases and data-driven applications. I enjoy taking an
        idea from a concept and turning it into a functional,
        user-focused project.
      </p>

      <p>
        Through academic projects, certifications and virtual
        experiences, I've worked with technologies including
        Java, Python, C++, SQL, React, Node.js and Flask.
      </p>

      <div className="facts">
        <div>
          <MapPin size={18} />
          <span>Rajkot, Gujarat, India</span>
        </div>

        <div>
          <Code2 size={18} />
          <span>Full Stack Development</span>
        </div>

        <div>
          <Database size={18} />
          <span>Database & Software Development</span>
        </div>
      </div>
    </div>

    <div className="stat-grid">
      <div className="stat">
        <strong>2027</strong>
        <span>Expected BCA Graduation</span>
      </div>

      <div className="stat">
        <strong>6.45</strong>
        <span>Current GPA</span>
      </div>

      <div className="stat">
        <strong>5+</strong>
        <span>Featured Projects</span>
      </div>

      <div className="stat">
        <strong>∞</strong>
        <span>Curiosity to Learn</span>
      </div>
    </div>
  </div>
</section>
        <section id="skills" className="section alt">
  <div className="section-head">
    <p className="eyebrow">02 — SKILLS</p>

    <h2>
      Tools I use to<br />
      <span>build things.</span>
    </h2>
  </div>

  <div className="skills-grid">
    {skills.map(([name, type, Icon]) => (
      <div className="skill-card" key={name}>
        <Icon size={22} />

        <div>
          <strong>{name}</strong>
          <small>{type}</small>
        </div>
      </div>
    ))}
  </div>

  <div className="core-skills">
    <p className="eyebrow">CORE SKILLS</p>

    <div className="core-chips">
      <span>Data Structures & Algorithms</span>

      <span>Object-Oriented Programming</span>

      <span>Database Design</span>

      <span>REST APIs</span>

      <span>SDLC</span>

      <span>Agile</span>

      <span>Problem Solving</span>

    </div>
  </div>
</section>

        <section id="projects" className="section">
          <div className="section-head split">
            <div><p className="eyebrow">03 — PROJECTS</p><h2>Selected<br/><span>work.</span></h2></div>
            <p className="section-note">A selection of academic and personal projects that show how I approach software, data and problem solving.</p>
          </div>
          <div className="projects-grid">
            {projects.map((p, i) =>
              <article className="project-card" key={p.title}>
                <div className="project-number">0{i+1}</div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="chips">{p.tech.map(t => <span key={t}>{t}</span>)}</div>
                <a href={p.github} target="_blank" rel="noreferrer">View on GitHub <ExternalLink size={15}/></a>
              </article>
            )}
          </div>
        </section>

        <section id="experience" className="section alt">
          <div className="section-head">
            <p className="eyebrow">04 — EXPERIENCE</p>
            <h2>Learning by<br/><span>doing.</span></h2>
          </div>
          <div className="timeline">
            {experience.map((x) =>
              <div className="timeline-item" key={x.title}>
                <div className="timeline-dot"></div>
                <div className="timeline-date">{x.date}</div>
                <div className="timeline-content">
                  <h3>{x.title}</h3><h4>{x.company}</h4><p>{x.text}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="contact-copy">
            <p className="eyebrow">05 — CONTACT</p>
            <h2>Have an idea?<br/><span>Let's talk.</span></h2>
            <p>Whether it's an internship opportunity, collaboration or project idea, feel free to reach out.</p>
            <a href={`mailto:${PROFILE.email}`} className="email-link">{PROFILE.email}</a>
          </div>
          <form className="contact-form" onSubmit={submitContact} aria-busy={busy}
            onInput={() => { if (!busy) { setState("idle"); setError(""); } }}>
            <label>Name<input name="name" required maxLength={80} readOnly={busy} placeholder="Your name"/></label>
            <label>Email<input name="email" type="email" required maxLength={254} readOnly={busy} placeholder="you@example.com"/></label>
            <label>Message<textarea name="message" rows="5" required maxLength={4000} readOnly={busy} placeholder="Tell me about it..."/></label>
            <input hidden name="website" tabIndex={-1} autoComplete="off"/>
            {siteKey && <div className="cf-turnstile" data-sitekey={siteKey} data-size="flexible"/>}
            <button className="primary" disabled={busy} type="submit">
              <Send size={17}/> {busy ? "Sending…" : state === "failed" ? "Try again" : "Send Message"}
            </button>
            <div role="status" className="form-note">
              {error || (state === "sent" && <><CheckCircle2 size={16}/> Thanks! Your message was accepted for delivery.</>)}
            </div>
            <small className="form-note">Your details are stored to respond to your enquiry. You can also email me directly.</small>
          </form>
        </section>
      </main>

      <footer>
        <div>© 2026 Shamir Bukhari</div>
        <div>Built with React · Node.js</div>
        <div className="footer-links"><a href={PROFILE.github}>GitHub</a><a href={PROFILE.linkedin}>LinkedIn</a></div>
      </footer>
    </div>
  );
}

if (!import.meta.env.SSR) {
  const root = document.getElementById("root");
  if (root.hasChildNodes()) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}

