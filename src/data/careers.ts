/**
 * Careers data. Add real, approved vacancies to `vacancies` — the careers
 * dashboard filters and renders them automatically and shows an empty state
 * when the list is empty. Never publish a vacancy that is not genuinely open.
 */

export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Volunteer';

export type Vacancy = {
  id: string;
  title: string;
  department: string;
  team?: string;
  type: EmploymentType;
  location: string; // e.g. "Remote (UK)"
  summary: string;
  responsibilities: string[];
  requirements: string[];
  closingDate?: string; // ISO date
};

export const vacancies: Vacancy[] = [];

export const departments = [
  { name: 'Engineering', text: 'Web, mobile, desktop and game development across our product portfolio, plus shared infrastructure.' },
  { name: 'Product & design', text: 'Research, product management, interface design and accessibility for each product team.' },
  { name: 'Community', text: 'Moderation, support and engagement for our transport, music and gaming communities.' },
  { name: 'Corporate services', text: 'Legal, privacy, finance, people and operations supporting the whole company.' },
];

export const employmentTypes: EmploymentType[] = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Volunteer'];
