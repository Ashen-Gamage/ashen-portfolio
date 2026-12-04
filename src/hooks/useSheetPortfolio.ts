'use client';

import { useEffect, useState } from 'react';
import type { FolderItem } from '@/components/FolderFloat';
import type { Certification } from '@/data/certifications';
import { CONFIG } from '@/data/sheets';

export type AboutContent = {
  displayName: string;
  summary: string;
  headline: string;
  heroTitle: string;
  heroAccent: string;
  location: string;
  githubHandle: string;
  githubUrl: string;
};

export type ExperienceItem = {
  category: string;
  period: string;
  title: string;
  organization: string;
  details: string;
  url: string;
};

export type VolunteerRole = {
  id: string;
  title: string;
  organization: string;
  period: string;
  status: string;
  summary: string;
  highlights: string[];
};

export type VolunteerImage = {
  image: string;
  label: string;
  alt: string;
};

export type SportItem = {
  category: string;
  title: string;
  summary: string;
};

export type ContactItem = {
  label: string;
  url: string;
};

export type SheetPortfolioFallbacks = {
  about: AboutContent;
  skills: FolderItem[];
  certifications: Certification[];
  experience: ExperienceItem[];
  volunteerRoles: VolunteerRole[];
  volunteerImages: VolunteerImage[];
  sports: SportItem[];
  contacts: ContactItem[];
};

export type SheetPortfolioContent = SheetPortfolioFallbacks & {
  errors: string[];
};

type SheetRow = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function safeUrl(value: unknown): string {
  const raw = text(value);
  if (!raw) return '';

  try {
    const url = new URL(raw);
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function safeImageUrl(value: unknown): string {
  const raw = text(value);
  if (/^(\/(?!\/)|\.\/)/.test(raw)) return raw;
  return safeUrl(raw);
}

function rowsFrom(data: unknown): SheetRow[] {
  if (!Array.isArray(data)) throw new Error('Expected rows from the sheet.');
  return data.filter((row): row is SheetRow => Boolean(row) && typeof row === 'object');
}

async function fetchRows(tab: string): Promise<SheetRow[]> {
  const url = `https://opensheet.elk.sh/${encodeURIComponent(CONFIG.SHEET_ID)}/${encodeURIComponent(tab)}`;
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Unable to load the ${tab} tab.`);
  return rowsFrom(await response.json());
}

function validRows<T>(rows: SheetRow[], parse: (row: SheetRow) => T | null): T[] {
  return rows.flatMap(row => {
    const item = parse(row);
    return item ? [item] : [];
  });
}

export function useSheetPortfolio(fallbacks: SheetPortfolioFallbacks): SheetPortfolioContent {
  const [content, setContent] = useState<SheetPortfolioContent>({
    ...fallbacks,
    errors: [],
  });

  useEffect(() => {
    let cancelled = false;
    const tabs = [
      [CONFIG.ABOUT_TAB, 'about'],
      [CONFIG.SKILLS_TAB, 'skills'],
      [CONFIG.CERTIFICATIONS_TAB, 'certifications'],
      [CONFIG.EXPERIENCE_TAB, 'experience'],
      [CONFIG.VOLUNTEERING_TAB, 'volunteering'],
      [CONFIG.SPORTS_TAB, 'sports'],
      [CONFIG.CONTACT_TAB, 'contact'],
    ] as const;

    async function load() {
      const results = await Promise.all(tabs.map(async ([tab, key]) => {
        try {
          return { key, tab, rows: await fetchRows(tab), failed: false };
        } catch {
          return { key, tab, rows: [], failed: true };
        }
      }));

      if (cancelled) return;

      const next: SheetPortfolioContent = { ...fallbacks, errors: [] };
      for (const { key, tab, rows, failed } of results) {
        if (failed) {
          next.errors.push(tab);
          continue;
        }

        if (key === 'about') {
          const sheetValues = Object.fromEntries(rows.map(row => [text(row.key), text(row.value)]));
          const updated = { ...next.about };
          for (const field of Object.keys(updated) as (keyof AboutContent)[]) {
            if (sheetValues[field] === undefined) continue;
            if (field.endsWith('Url')) {
              const url = safeUrl(sheetValues[field]);
              if (url) updated[field] = url;
            } else if (sheetValues[field]) {
              updated[field] = sheetValues[field];
            }
          }
          next.about = updated;
        } else if (key === 'skills') {
          const parsed = validRows(rows, row => {
            const label = text(row.label);
            return label ? { id: text(row.id) || label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label, meta: text(row.meta) } : null;
          });
          next.skills = parsed;
        } else if (key === 'certifications') {
          const parsed = validRows(rows, row => {
            const name = text(row.name);
            return name ? { name, issuer: text(row.issuer), date: text(row.date), credentialUrl: safeUrl(row.credential_url) || undefined } : null;
          });
          next.certifications = parsed;
        } else if (key === 'experience') {
          const parsed = validRows(rows, row => {
            const title = text(row.title);
            return title ? {
              category: text(row.category),
              period: text(row.period),
              title,
              organization: text(row.organization),
              details: text(row.details),
              url: safeUrl(row.url),
            } : null;
          });
          next.experience = parsed;
        } else if (key === 'volunteering') {
          const roles = validRows(rows, row => {
            const title = text(row.title);
            return text(row.type).toLowerCase() === 'role' && title ? {
              id: text(row.id) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              title,
              organization: text(row.organization),
              period: text(row.period),
              status: text(row.status),
              summary: text(row.summary),
              highlights: text(row.highlights).split(';').map(item => item.trim()).filter(Boolean),
            } : null;
          });
          const images = validRows(rows, row => {
            const image = safeImageUrl(row.image_url);
            const label = text(row.label);
            return text(row.type).toLowerCase() === 'image' && image && label
              ? { image, label, alt: text(row.alt) || label }
              : null;
          });
          next.volunteerRoles = roles;
          next.volunteerImages = images;
        } else if (key === 'sports') {
          const parsed = validRows(rows, row => {
            const title = text(row.title);
            return title ? { category: text(row.category), title, summary: text(row.summary) } : null;
          });
          next.sports = parsed;
        } else if (key === 'contact') {
          const parsed = validRows(rows, row => {
            const label = text(row.label);
            const url = safeUrl(row.url);
            return label && url ? { label, url } : null;
          });
          next.contacts = parsed;
        }
      }

      setContent(next);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [fallbacks]);

  return content;
}
