import { useEffect, useMemo, useState } from 'react'
import { loadContent } from '../lib/supabase'
import { useTheme } from '../context/ThemeContext'

const initials = (s = '') => s.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()
export default function Home() {
  const [content, setContent] = useState(null), [error, setError] = useState(''), [active, setActive] = useState('home')
  const { theme, toggleTheme } = useTheme()
  useEffect(() => { loadContent().then(setContent).catch(e => setError(e.message)) }, [])
  useEffect(() => {
    if (!content) return
    const nodes = content.sections.filter(s => s.visible).map(s => document.getElementById(s.id)).filter(Boolean)
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) }), { rootMargin: '-35% 0px -55% 0px' })
    nodes.forEach(n => observer.observe(n)); return () => observer.disconnect()
  }, [content])
  const sections = useMemo(() => content?.sections?.filter(s => s.visible) || [], [content])
  if (!content) return <main className="loading-screen">{error ? `Could not load portfolio: ${error}` : <><span className="loader" />Loading portfolio…</>}</main>
  const { profile, skills, projects, experience, education, certificates, socialLinks } = content
  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return <div className="site-shell">
    <header className="topbar"><a className="wordmark" href="#home">{profile.name || 'Badr'}<span>.</span></a><nav className="top-links">{sections.filter(s => s.id !== 'home').slice(0, 4).map(s => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}</nav><button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} /></button></header>
    <aside className="section-index" aria-label="Page sections"><span className="index-caption">ON THIS PAGE</span>{sections.map((s, i) => <button key={s.id} className={`index-link ${active === s.id ? 'active' : ''}`} onClick={() => jump(s.id)} title={s.label}><span className="index-dot" /><span className="index-label">{s.label}</span></button>)}</aside>
    <main className="page-content">
      {sections.some(s => s.id === 'home') && <section id="home" className="hero-section" style={{ order: sections.findIndex(s => s.id === 'home') }}><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> AVAILABLE FOR OPPORTUNITIES</div><h1>Hi, I'm <span>{profile.name || 'Badr'}</span>.</h1><h2>{profile.title || 'AI & Machine Learning Developer'}</h2><p>{profile.intro}</p><div className="hero-actions"><a className="button primary" href="#projects">Explore my work <i className="fa-solid fa-arrow-up-right-from-square" /></a><a className="button secondary" href="#contact">Get in touch</a></div><div className="hero-socials">{socialLinks.map(s => <a key={s.id || s.label} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}><i className={s.icon || 'fa-solid fa-link'} /></a>)}</div></div><div className="hero-visual"><div className="portrait-frame">{profile.image_url ? <img src={profile.image_url} alt={profile.name} /> : <div className="portrait-placeholder">{initials(profile.name)}</div>}</div><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="floating-tag tag-ai"><i className="fa-solid fa-microchip" /> Artificial Intelligence</div><div className="floating-tag tag-code"><i className="fa-solid fa-code" /> Building ideas</div></div><a className="scroll-cue" href={`#${sections.find(s => s.id !== 'home')?.id || 'home'}`}><span /> SCROLL TO EXPLORE</a></section>}
      {sections.some(s => s.id === 'about') && <section id="about" className="content-section" style={{ order: sections.findIndex(s => s.id === 'about') }}><SectionHeading eyebrow="A LITTLE ABOUT ME" title="About me" /><div className="about-card"><p>{profile.about || 'Add your story from the Admin dashboard.'}</p>{profile.location && <span className="meta-line"><i className="fa-solid fa-location-dot" /> {profile.location}</span>}</div></section>}
      {sections.some(s => s.id === 'skills') && <section id="skills" className="content-section" style={{ order: sections.findIndex(s => s.id === 'skills') }}><SectionHeading eyebrow="WHAT I WORK WITH" title="Skills & technologies" /><div className="skill-grid">{skills.map((s, i) => <div className="skill-card" key={s.id || i}><span className="skill-icon"><i className={s.icon || 'fa-solid fa-terminal'} /></span><strong>{s.name}</strong>{s.category && <small>{s.category}</small>}</div>)}</div>{!skills.length && <EmptyNote />}</section>}
      {sections.some(s => s.id === 'projects') && <section id="projects" className="content-section" style={{ order: sections.findIndex(s => s.id === 'projects') }}><SectionHeading eyebrow="SELECTED WORK" title="Featured projects" /><div className="project-grid">{projects.map((p, i) => <article className="project-card" key={p.id || i}>{p.image_url ? <img className="project-image" src={p.image_url} alt={p.title} /> : <div className="project-image project-placeholder"><i className="fa-solid fa-laptop-code" /></div>}<div className="project-body"><div className="project-topline"><span>PROJECT {String(i + 1).padStart(2, '0')}</span>{p.link && <a href={p.link} target="_blank" rel="noreferrer" aria-label="Open project"><i className="fa-solid fa-arrow-up-right-from-square" /></a>}</div><h3>{p.title}</h3><p>{p.description}</p><div className="tag-list">
        {(Array.isArray(p.tags)
          ? p.tags
          : typeof p.tags === 'string'
            ? p.tags.split(',').map(tag => tag.trim()).filter(Boolean)
            : []
        ).map((tag, index) => (
          <span key={`${tag}-${index}`}>
            {tag}
          </span>
        ))}
      </div></div></article>)}</div>{!projects.length && <EmptyNote />}</section>}
      {sections.some(s => s.id === 'experience') && <section id="experience" className="content-section" style={{ order: sections.findIndex(s => s.id === 'experience') }}><SectionHeading eyebrow="WHERE I'VE BEEN" title="Experience" /><Timeline items={experience} empty="Your professional experience will appear here." /></section>}
      {sections.some(s => s.id === 'education') && <section id="education" className="content-section" style={{ order: sections.findIndex(s => s.id === 'education') }}><SectionHeading eyebrow="MY LEARNING PATH" title="Education" /><Timeline items={education} empty="Your education details will appear here." /></section>}
      {sections.some(s => s.id === 'certificates') && <section id="certificates" className="content-section" style={{ order: sections.findIndex(s => s.id === 'certificates') }}><SectionHeading eyebrow="CONTINUOUS LEARNING" title="Certificates & achievements" /><div className="certificate-grid">{certificates.map((c, i) => <article className="certificate-card" key={c.id || i}>{c.image_url ? <a href={c.image_url} target="_blank" rel="noreferrer"><img src={c.image_url} alt={c.title} /></a> : <div className="certificate-placeholder"><i className="fa-solid fa-award" /></div>}<div className="certificate-info"><h3>{c.title}</h3><p>{[c.issuer, c.issued_date].filter(Boolean).join(' · ')}</p>{c.verification_url && <a href={c.verification_url} target="_blank" rel="noreferrer">Verify credential <i className="fa-solid fa-arrow-up-right-from-square" /></a>}</div></article>)}</div>{!certificates.length && <EmptyNote />}</section>}
      {sections.some(s => s.id === 'contact') && <section id="contact" className="contact-section" style={{ order: sections.findIndex(s => s.id === 'contact') }}><SectionHeading eyebrow="LET'S CONNECT" title="Have a project in mind?" /><p>I'm always interested in discussing ideas, projects and opportunities.</p><div className="contact-actions">{profile.email && <a className="button primary" href={`mailto:${profile.email}`}>Say hello <i className="fa-solid fa-paper-plane" /></a>}{socialLinks.map(s => <a className="button secondary" key={s.id || s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}</div></section>}
    </main><footer className="site-footer"><span>© {new Date().getFullYear()} {profile.name || 'Badr'}. All rights reserved.</span><a href="#home">Back to top ↑</a></footer>
  </div>
}
function SectionHeading({ eyebrow, title }) { return <div className="section-heading"><span>{eyebrow}</span><h2>{title}</h2></div> }
function EmptyNote() { return <div className="empty-note">Content will appear here once it has been added in the Admin dashboard.</div> }
function Timeline({ items, empty }) { return items.length ? <div className="timeline">{items.map((x, i) => <article className="timeline-item" key={x.id || i}><span className="timeline-marker" /><div className="timeline-date">{[x.start_date, x.end_date].filter(Boolean).join(' — ') || x.date}</div><h3>{x.title || x.degree || x.role}</h3><div className="timeline-org">{x.organization || x.institution || x.company}</div>{x.description && <p>{x.description}</p>}</article>)}</div> : <div className="empty-note">{empty}</div> }
