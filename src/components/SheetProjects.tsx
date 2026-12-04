'use client';

import { useEffect, useMemo, useState } from 'react';
import { CONFIG } from '@/data/sheets';

type Project = {
  title: string;
  summary: string;
  techStack: string[];
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
};

type FallbackProject = {
  title: string;
  summary: string;
  stack: string[];
};

type SheetProjectsProps = {
  fallbackProjects: FallbackProject[];
};

function getWebUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';

  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function parseProjects(data: unknown): Project[] {
  if (!Array.isArray(data)) {
    throw new Error('The Projects tab did not return a list of projects.');
  }

  return data.flatMap((row): Project[] => {
    if (!row || typeof row !== 'object') return [];
    const values = row as Record<string, unknown>;
    const title = typeof values.title === 'string' ? values.title.trim() : '';
    if (!title) return [];

    const techStack = typeof values.tech_stack === 'string'
      ? [...new Set(values.tech_stack.split(',').map(tag => tag.trim()).filter(Boolean))]
      : [];

    return [{
      title,
      summary: typeof values.summary === 'string' ? values.summary.trim() : '',
      techStack,
      imageUrl: getWebUrl(values.image_url),
      liveUrl: getWebUrl(values.live_url),
      repoUrl: getWebUrl(values.repo_url),
      featured: typeof values.featured === 'string' && values.featured.trim().toLowerCase() === 'true',
    }];
  });
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="sheet-project-card">
      <div className="sheet-project-image">
        {project.imageUrl && !imageFailed ? (
          <img
            src={project.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : null}
        <div className="sheet-project-image-fallback" aria-hidden="true" />
        {project.featured ? <span className="sheet-project-featured">Featured</span> : null}
      </div>
      <div className="sheet-project-content">
        <div className="project-topline">
          <span>Project</span>
          <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="project-title">{project.title}</h3>
        {project.summary ? <p className="sheet-project-summary">{project.summary}</p> : null}
        {project.techStack.length ? (
          <div className="project-stack" aria-label="Technologies">
            {project.techStack.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        ) : null}
        {project.liveUrl || project.repoUrl ? (
          <div className="sheet-project-links">
            {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer">Live project <span aria-hidden="true">↗</span></a> : null}
            {project.repoUrl ? <a href={project.repoUrl} target="_blank" rel="noreferrer">Source code <span aria-hidden="true">↗</span></a> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function SheetProjects({ fallbackProjects }: SheetProjectsProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      try {
        const url = `https://opensheet.elk.sh/${encodeURIComponent(CONFIG.SHEET_ID)}/${encodeURIComponent(CONFIG.PROJECTS_TAB)}`;
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`The sheet service responded with ${response.status}.`);
        }

        const data: unknown = await response.json();
        const sortedProjects = parseProjects(data)
          .map((project, originalIndex) => ({ project, originalIndex }))
          .sort((a, b) => Number(b.project.featured) - Number(a.project.featured) || a.originalIndex - b.originalIndex)
          .map(({ project }) => project);

        if (!cancelled) setProjects(sortedProjects);
      } catch {
        if (!cancelled) setError('We couldn’t load projects from the Google Sheet right now. Showing the saved portfolio projects instead.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayedProjects = useMemo(() => {
    if (!error) return projects;
    return fallbackProjects.map(project => ({
      title: project.title,
      summary: project.summary,
      techStack: project.stack,
      imageUrl: '',
      liveUrl: '',
      repoUrl: '',
      featured: false,
    }));
  }, [error, fallbackProjects, projects]);

  const filters = useMemo(
    () => ['All', ...new Set(displayedProjects.flatMap(project => project.techStack))],
    [displayedProjects],
  );

  const filteredProjects = activeFilter === 'All'
    ? displayedProjects
    : displayedProjects.filter(project => project.techStack.includes(activeFilter));

  return (
    <div className="sheet-projects">
      {loading ? <p className="sheet-project-message" role="status">Loading projects…</p> : null}
      {error ? <p className="sheet-project-message sheet-project-error" role="status">{error}</p> : null}
      {!loading && !error && !projects.length ? (
        <p className="sheet-project-message">No projects found yet. Add projects to the Google Sheet to see them here.</p>
      ) : null}
      {displayedProjects.length ? (
        <>
          <div className="sheet-project-filters" aria-label="Filter projects by technology">
            {filters.map(filter => (
              <button
                type="button"
                key={filter}
                className={`sheet-project-filter${activeFilter === filter ? ' is-active' : ''}`}
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="sheet-project-grid">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={`${project.title}-${index}`} project={project} index={index} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
