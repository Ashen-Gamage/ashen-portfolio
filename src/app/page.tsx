'use client';

import { useMemo, useState } from 'react';
import GooeyNav from '@/components/GooeyNav';
import GlowCursor from '@/components/GlowCursor';
import HalftoneReveal from '@/components/HalftoneReveal';
import LogoLoop from '@/components/LogoLoop';
import ReflectiveCard from '@/components/ReflectiveCard';
import AccordionGallery from '@/components/AccordionGallery';
import FolderFloat from '@/components/FolderFloat';
import SpecularButton from '@/components/SpecularButton';
import SheetProjects from '@/components/SheetProjects';
import BranchedMenu from '@/components/BranchedMenu.jsx';
import { profile } from '@/data/profile';
import { certifications } from '@/data/certifications';
import { useSheetPortfolio } from '@/hooks/useSheetPortfolio';
import type { SheetPortfolioFallbacks } from '@/hooks/useSheetPortfolio';


const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Certifications', mobileLabel: 'Certs', href: '#certifications' },
  { label: 'Volunteering', mobileLabel: 'Volunteer', href: '#volunteering' },
  { label: 'Sports', href: '#sports' },
  { label: 'Contact', href: '#contact' },
];

const VOLUNTEER_GALLERY = [
  { image: './images/volunteering/111.webp', label: 'Kokila Rawaya 2025', alt: 'Ashen with teammates at an AIESEC Legacy event' },
  { image: './images/volunteering/1111.webp', label: 'Kokila Rawaya 2025', alt: 'AIESEC team taking part in an outdoor event' },
  { image: './images/volunteering/565116857_1192243082949603_9204905340908817761_n.webp', label: 'SLIIT Mini Hackathon 2025', alt: 'Participants at a SLIIT mini hackathon' },
  { image: './images/volunteering/565154036_1192247966282448_8713559949124670242_n.webp', label: 'SLIIT Mini Hackathon 2025', alt: 'Students collaborating at a SLIIT event' },
  { image: './images/volunteering/20260602_155250.webp', label: 'IGV IPS Session', alt: 'Students collaborating at an incoming volunteer session' },
  { image: './images/volunteering/20260602_161343.webp', label: 'IGV IPS Session', alt: 'Students collaborating at an incoming volunteer session' },
  { image: './images/volunteering/IMG_1134.webp', label: 'AIESEC Volunteering', alt: 'Ashen taking part in an AIESEC volunteering activity' },
  { image: './images/volunteering/IMG_1087.webp', label: 'AIESEC Volunteering', alt: 'AIESEC members at a volunteering activity' },
  { image: './images/volunteering/IMG_2091.webp', label: 'Sea Turtle Conservation Center', alt: 'Volunteering at the Sea Turtle Conservation Center' },
  { image: './images/volunteering/IMG_2105.webp', label: 'Sea Turtle Conservation Center', alt: 'Volunteering at the Sea Turtle Conservation Center' },
  { image: './images/volunteering/IMG_2088.webp', label: 'Sea Turtle Conservation Center', alt: 'Volunteering at the Sea Turtle Conservation Center' },
  { image: './images/volunteering/IMG_2021.webp', label: 'Sea Turtle Conservation Center', alt: 'Volunteering at the Sea Turtle Conservation Center' },
];

const LEADERSHIP_DETAILS: Record<string, { title: string; organization: string; period: string; status?: string; summary: string; highlights: string[] }> = {
  'b2c-2025': {
    title: 'B2C Team Member · Front Office & Marketing', organization: 'AIESEC in SLIIT · Outgoing Global Volunteer', period: 'January–June 2025',
    summary: 'Supported the outgoing global volunteer programme through front office, outreach and marketing work.',
    highlights: ['Supported marketing campaigns and event operations.', 'Built communication and customer engagement experience.']
  },
  'b2b-2025': {
    title: 'B2B Team Leader', organization: 'AIESEC in SLIIT', period: 'June–December 2025',
    summary: 'Led business development activity and partner communication for the local committee.',
    highlights: ['Managed partner outreach and follow-up.', 'Used cold calling to generate partner conversions.']
  },
  'legacy-2025': {
    title: 'Organizing Committee Vice President · Marketing', organization: 'AIESEC in SLIIT · Legacy ’25', period: '2025',
    summary: 'Contributed to a major AIESEC in SLIIT initiative as part of the Legacy organizing committee.',
    highlights: ['Led marketing responsibilities for the organizing committee.', 'Supported event promotion and campaign delivery.']
  },
  'igv-cxp-2026': {
    title: 'Campaign Team Leader & CXP Team Leader', organization: 'AIESEC in SLIIT · Incoming Global Volunteer', period: 'January–June 2026',
    summary: 'Led incoming exchange campaigns and supported exchange participants throughout their experience.',
    highlights: ['Planned campaign content, promotion and outreach to engage exchange participants.', 'Coordinated and supported approximately 50 exchange participants.', 'Guided front office work across communication, onboarding, issue resolution and daily support.', 'Coordinated arrivals, project participation, accommodation and customer experience with internal teams.']
  },
  'campaign-manager-2026': {
    title: 'Campaign Manager', organization: 'AIESEC in SLIIT · Incoming Global Volunteer', period: 'June–December 2026', status: 'Current position',
    summary: 'Managing campaign planning and delivery for the incoming global volunteer programme.',
    highlights: ['Leading campaign planning and execution.', 'Managing promotional activities, content and outreach to attract and engage exchange participants.']
  },
  'nst-2025': {
    title: 'National Support Team Member', organization: 'AIESEC in Sri Lanka · NST', period: 'June–December 2025',
    summary: 'Supported national outreach, marketing campaigns and event operations.',
    highlights: ['Contributed to communications and customer engagement.', 'Supported campaign and event delivery.']
  },
  'dev-2026': {
    title: 'Software Engineer', organization: 'AIESEC Dev Team', period: 'August 2026–present', status: 'Current position',
    summary: 'Serving as a Software Engineer with the AIESEC Dev Team.',
    highlights: ['Contributing software engineering skills to the AIESEC development team.']
  }
};

const FALLBACK_SHEET_CONTENT: SheetPortfolioFallbacks = {
  about: {
    displayName: profile.displayName,
    summary: profile.summary,
    headline: profile.headline,
    heroTitle: 'Ideas into',
    heroAccent: 'impact.',
    location: profile.location,
    githubHandle: profile.githubHandle,
    githubUrl: profile.githubUrl,
  },
  skills: profile.skills,
  certifications,
  experience: [
    { category: 'Education', period: '2025–present', title: profile.education[0].degree, organization: profile.education[0].institution, details: profile.education[0].period, url: 'https://www.sliit.lk/study/find-a-program/bsc-hons-in-data-science' },
    { category: 'Work', period: 'Customer Experience', title: 'Customer Relationship Executive', organization: 'Bellvantage (Pvt) Ltd · Central Bank support', details: '', url: 'https://www.bellvantage.com/' },
    { category: 'Education', period: 'A/L · 2021/22', title: 'D.M.C. College', organization: 'Combined Mathematics · Physics · Chemistry', details: '', url: 'https://demazenodcollege.com/' },
    { category: 'Education', period: 'O/L · 2018', title: 'D.M.C. College', organization: 'A-4 · B-5', details: '', url: 'https://demazenodcollege.com/' },
  ],
  volunteerRoles: Object.entries(LEADERSHIP_DETAILS).map(([id, details]) => ({
    id,
    title: details.title,
    organization: details.organization,
    period: details.period,
    status: details.status ?? '',
    summary: details.summary,
    highlights: details.highlights,
  })),
  volunteerImages: VOLUNTEER_GALLERY,
  sports: [
    { category: 'Swimming', title: 'School squad & competitions', summary: 'Swam for D.M.C. College, competing at school and external events, including island-wide tournaments.' },
    { category: 'MMA', title: 'Training in mixed martial arts', summary: 'Building consistency, fitness and focus through MMA training.' },
  ],
  contacts: [
    { label: 'GitHub', url: profile.githubUrl },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ashen-gamage223/' },
    { label: 'Behance', url: 'https://www.behance.net/ashengamage223' },
    { label: 'Email', url: 'mailto:ashengamage223@gmail.com' },
  ],
};

export default function HomePage() {
  const [navIndex, setNavIndex] = useState(0);
  const [activeRole, setActiveRole] = useState('campaign-manager-2026');
  const sheetContent = useSheetPortfolio(FALLBACK_SHEET_CONTENT);
  const { about } = sheetContent;
  const githubUrl = sheetContent.contacts.find(contact => contact.label.toLowerCase() === 'github')?.url ?? about.githubUrl;
  const toolLogos = useMemo(() => sheetContent.skills.map(skill => ({
    node: <span className="tech-token">{skill.label}</span>,
    title: skill.label,
    ariaLabel: skill.label,
    hoverColor: '#b9f279',
  })), [sheetContent.skills]);
  const volunteerMenuItems = useMemo(() => {
    const groups = new Map<string, { value: string; label: string }[]>();
    for (const role of sheetContent.volunteerRoles) {
      const children = groups.get(role.organization) ?? [];
      children.push({ value: role.id, label: role.title });
      groups.set(role.organization, children);
    }
    return [...groups].map(([label, children]) => ({ label, children }));
  }, [sheetContent.volunteerRoles]);
  const activeVolunteerRole = sheetContent.volunteerRoles.find(role => role.id === activeRole) ?? sheetContent.volunteerRoles[0];

  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <GlowCursor
      color="#b9f279"
      secondaryColor="#7cc8ff"
      intensity={0.72}
      trailWidth={2.4}
      linger={0.9}
      quality="medium"
      className="portfolio-glow"
      aria-label="Interactive portfolio page"
    >
    <main className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#about" aria-label="Ashen Gamage, home">
          <span className="wordmark-mark">AG</span>
          <span>{about.displayName}</span>
        </a>
        <GooeyNav
          items={NAV_ITEMS}
          activeIndex={navIndex}
          onChange={(idx, item) => {
            setNavIndex(idx);
            if (item.href) scrollTo(item.href);
          }}
        />
        <span className="header-note">{about.location} · UTC +5:30</span>
      </header>

      <div className="page-content">
        {sheetContent.errors.length ? (
          <p className="sheet-project-message sheet-project-error" role="status">
            Couldn’t load these Google Sheet tabs: {sheetContent.errors.join(', ')}. Showing the saved portfolio content for those sections.
          </p>
        ) : null}
        <section className="hero" id="about">
          <div>
            <p className="eyebrow">{about.headline}</p>
            <h1>{about.heroTitle} <span>{about.heroAccent}</span></h1>
            <p className="hero-copy">{about.summary}</p>
            <div className="hero-actions">
              <SpecularButton size="md" onClick={() => scrollTo('#projects')}>Explore my work <span className="arrow">↘</span></SpecularButton>
              <a className="text-link" href={githubUrl} target="_blank" rel="noreferrer">GitHub <span className="arrow">↗</span></a>
            </div>
          </div>
          <div className="hero-card-wrap">
            <div className="hero-art" aria-label="Interactive portrait reveal. Move your pointer or tap to explore.">
              <img className="hero-art-fallback" src="./images/avatar.jpg" alt="" aria-hidden="true" />
              <HalftoneReveal
                src="./images/avatar.jpg"
                mode="mono"
                shape="dot"
                cellSize={5}
                intro
                wander
                clickBurst
                className="hero-halftone"
              />
              <div className="hero-art-caption">
                <span className="hero-art-label">DATA · DESIGN · BUILD</span>
                <span className="hero-art-name">{about.displayName}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="tool-loop" aria-label="Tools and technologies">
          <div className="tool-loop-heading"><span>CURIOUS WITH</span><span>DRAG TO EXPLORE ↔</span></div>
          <LogoLoop
            logos={toolLogos}
            speed={34}
            direction="left"
            logoHeight={30}
            gap={46}
            fadeOut
            scaleOnHover
            draggable
            muted={0.72}
            ariaLabel="Technologies Ashen works with"
          />
        </section>

        <section className="section" id="projects">
          <div className="section-heading">
            <div><p className="eyebrow">Selected work</p><h2>Projects with purpose.</h2></div>
            <span className="section-index">01 / PROJECTS</span>
          </div>
          <SheetProjects fallbackProjects={profile.projects} />
        </section>

        <section className="section" id="skills">
          <div className="section-heading">
            <div><p className="eyebrow">What I work with</p><h2>My toolkit.</h2></div>
            <span className="section-index">02 / SKILLS</span>
          </div>
          <div className="skills-layout">
            <p className="skills-copy">A growing set of tools for turning raw data into clear decisions, and ideas into useful products.</p>
            <div className="skills-folder">
              <FolderFloat label="Open the toolkit" items={sheetContent.skills} trigger="click" closeOnSelect={false} />
            </div>
          </div>
        </section>

        <section className="section" id="certifications">
          <div className="section-heading">
            <div><p className="eyebrow">Learning in progress</p><h2>Certifications.</h2></div>
            <span className="section-index">03 / CERTIFICATIONS</span>
          </div>
          {sheetContent.certifications.length ? (
            <div className="certifications-grid">
              {sheetContent.certifications.map(certification => (
                <article className="certification-card" key={`${certification.name}-${certification.issuer}`}>
                  <span className="experience-period">{certification.date}</span>
                  <h3>{certification.name}</h3>
                  <p>{certification.issuer}</p>
                  {certification.credentialUrl ? <a className="text-link" href={certification.credentialUrl} target="_blank" rel="noreferrer">View credential <span className="arrow">↗</span></a> : null}
                </article>
              ))}
            </div>
          ) : (
            <div className="certification-empty"><span className="certification-mark" aria-hidden="true">+</span><div><h3>No certifications added yet</h3><p>Add certifications to the <code>Certifications</code> sheet tab to display them here.</p></div></div>
          )}
        </section>

        <section className="section" id="experience">
          <div className="section-heading">
            <div><p className="eyebrow">A little context</p><h2>Education & Work Experience.</h2></div>
            <span className="section-index">04 / EXPERIENCE</span>
          </div>
          <div className="experience-layout">
            <div className="experience-list">
              {sheetContent.experience.map((item, index) => (
                <article className="experience-row" key={`${item.title}-${item.period}-${index}`}>
                  <span className="experience-period">{item.period || item.category}</span>
                  <div><h3 className="experience-role">{item.title}</h3><span className="experience-org">{item.organization}</span></div>
                  {item.url ? <a className="text-link" href={item.url} target="_blank" rel="noreferrer">Details <span className="arrow">↗</span></a> : <span className="experience-org">{item.details}</span>}
                </article>
              ))}
            </div>
            <ReflectiveCard
              name={about.displayName}
              role={about.headline}
              badge="SLIIT · Data Science"
              status="Open to internships"
              idLabel="GITHUB"
              idValue={about.githubHandle}
              tint="#b9f279"
              width={280}
              height={360}
              radius={22}
              intro
            />
          </div>
        </section>

        <section className="section" id="volunteering">
          <div className="section-heading">
            <div><p className="eyebrow">People, events, community</p><h2>Volunteering & leadership.</h2></div>
            <span className="section-index">05 / VOLUNTEERING</span>
          </div>
          <div className="leadership-layout">
            <BranchedMenu
              key={volunteerMenuItems.map(group => group.children.map(child => child.value).join(',')).join('|')}
              items={volunteerMenuItems}
              defaultOpen={0}
              defaultActive={activeVolunteerRole?.id ?? ''}
              onSelect={(value: string) => setActiveRole(value)}
              width={410}
              rowHeight={44}
              accentColor="#b9f279"
            />
            {activeVolunteerRole ? (
              <article className="leadership-detail" aria-live="polite">
                <div className="leadership-detail-topline">
                  <span className="experience-period">{activeVolunteerRole.period}</span>
                  {activeVolunteerRole.status ? <span className="current-badge">{activeVolunteerRole.status}</span> : null}
                </div>
                <h3>{activeVolunteerRole.title}</h3>
                <p className="leadership-organization">{activeVolunteerRole.organization}</p>
                <p className="leadership-summary">{activeVolunteerRole.summary}</p>
                {activeVolunteerRole.highlights.length ? <ul>{activeVolunteerRole.highlights.map(item => <li key={item}>{item}</li>)}</ul> : null}
              </article>
            ) : (
              <article className="leadership-detail"><h3>No volunteering entries yet</h3><p className="leadership-summary">Add role rows to the Volunteering sheet tab.</p></article>
            )}
          </div>
          <h3 className="gallery-subheading">Volunteering moments <span>Choose a panel to explore ↔</span></h3>
          <AccordionGallery
            items={sheetContent.volunteerImages}
            defaultIndex={0}
            height={330}
            gap={12}
            radius={18}
            trigger="click"
            showLabels
            grayscale={false}
            accentColor="#b9f279"
            overlayColor="#08090c"
            className="volunteer-gallery"
          />
        </section>

        <section className="section" id="sports">
          <div className="section-heading">
            <div><p className="eyebrow">Outside the screen</p><h2>Sports & discipline.</h2></div>
            <span className="section-index">06 / SPORTS</span>
          </div>
          <div className="sports-grid">
            {sheetContent.sports.map((sport, index) => (
              <article className="sports-card" key={`${sport.title}-${index}`}>
                <span className="experience-period">{sport.category}</span>
                <h3>{sport.title}</h3>
                <p>{sport.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section contact" id="contact">
          <div><p className="eyebrow">Have a good challenge?</p><h2>Let’s make something <span>matter.</span></h2></div>
          <div className="contact-links">
            {sheetContent.contacts.map(contact => (
              <a className="text-link" key={contact.label} href={contact.url} target={contact.url.startsWith('mailto:') ? undefined : '_blank'} rel={contact.url.startsWith('mailto:') ? undefined : 'noreferrer'}>
                {contact.label} <span className="arrow">↗</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      <footer className="site-footer"><span>© {new Date().getFullYear()} {about.displayName}</span><span>Built with curiosity in {about.location}</span></footer>
    </main>
    </GlowCursor>
  );
}
