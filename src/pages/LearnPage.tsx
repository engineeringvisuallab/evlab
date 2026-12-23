import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Search,
  Clock,
  Star,
  Compass,
  FlaskConical,
  Library,
  ArrowRight,
  X,
  Route as RouteIcon,
  Briefcase,
  Sigma,
  Waves,
  Weight,
  Orbit,
  TestTube,
} from 'lucide-react';
import { Container } from '../components/shared/Container';
import { SectionHeader } from '../components/shared/SectionHeader';
import { Card } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Button } from '../components/shared/Button';
import { useRouter } from '../context/RouterContext';
import { isActivePath } from '../utils/router';

import { whatsappLink, YOUTUBE_URL } from '../data/contact';
import coursesData from '../data/registries/courses.json';
import roadmapTreeData from '../data/roadmap-tree.json';
import type { CourseRecord, RawCourseRecord, RoadmapNode } from '../types/roadmap';

const NOT_YET_REGISTERED = 'Not Yet Registered';

/** Normalizes legacy title/summary records into the standard name/description shape.
 *  No values are fabricated — missing fields stay undefined and render as
 *  "Not Yet Registered" wherever the UI shows them. */
function normalizeCourse(key: string, raw: RawCourseRecord): CourseRecord {
  return {
    id: raw.id ?? key,
    name: raw.name ?? raw.title ?? raw.id ?? key,
    description: raw.description ?? raw.summary,
    provider: raw.provider,
    level: raw.level,
    duration: raw.duration,
    rating: raw.rating,
    tags: raw.tags,
  };
}

const COURSES: CourseRecord[] = Object.entries(
  coursesData as Record<string, RawCourseRecord>
).map(([key, raw]) => normalizeCourse(key, raw));
const FIELDS: RoadmapNode[] = roadmapTreeData as RoadmapNode[];

/** Learn > Engineering Foundations — the first Learn category (subject-wise interactive
 *  virtual labs). More categories will be added later; this is intentionally the only
 *  one for now. */
interface FoundationLab {
  id: string;
  route: string;
  title: string;
  desc: string;
  icon: typeof Sigma;
  color: 'blue' | 'cyan' | 'purple' | 'emerald' | 'amber';
}

const ENGINEERING_FOUNDATIONS_LABS: FoundationLab[] = [
  {
    id: 'mechanics',
    route: '/learn/lab/mechanics',
    title: 'Engineering Mechanics',
    desc: 'Statics, dynamics, trusses, beams, friction, and structural mechanics — solve, simulate, and build free-body diagrams interactively.',
    icon: Sigma,
    color: 'blue',
  },
  {
    id: 'fluid-mechanics',
    route: '/learn/lab/fluid-mechanics',
    title: 'Fluid Mechanics',
    desc: 'Hydraulics, pipe networks, Moody diagrams, HGL/EGL, and pump curves in a real-time 2D/3D flow laboratory.',
    icon: Waves,
    color: 'cyan',
  },
  {
    id: 'strength-of-materials',
    route: '/learn/lab/strength-of-materials',
    title: 'Strength of Materials',
    desc: 'Stress-strain, torsion, beam bending, Mohr\u2019s circle, and column buckling with live structural visualizations.',
    icon: Weight,
    color: 'purple',
  },
  {
    id: 'mathematics',
    route: '/learn/lab/mathematics',
    title: 'Mathematics Visual Lab',
    desc: 'Algebra, calculus, trigonometry, vectors, matrices, and probability — explore every topic through interactive, hands-on visualizations.',
    icon: Sigma,
    color: 'emerald',
  },
  {
    id: 'physics',
    route: '/learn/lab/physics',
    title: 'Physics Virtual Laboratory',
    desc: 'Mechanics, motion, waves, electricity, and thermodynamics experiments with live simulation, graphing, and prediction modes.',
    icon: Orbit,
    color: 'blue',
  },
  {
    id: 'chemistry',
    route: '/learn/lab/chemistry',
    title: 'Chemistry Virtual Laboratory',
    desc: 'Titration, atomic structure, periodic trends, kinetics, equilibrium, and organic chemistry labs with molecular visualization.',
    icon: TestTube,
    color: 'cyan',
  },
];

type PrimaryView = 'choose' | 'learn' | 'courses';

function viewFromPath(path: string): PrimaryView {
  if (isActivePath(path, '/learn/courses')) return 'courses';
  if (isActivePath(path, '/learn/explore')) return 'learn';
  return 'choose';
}

interface LearnPageProps {
  onNavigateToRoadmap?: (fieldId?: string) => void;
}

export const LearnPage: React.FC<LearnPageProps> = ({ onNavigateToRoadmap }) => {
  const { path, navigate } = useRouter();
  const view = viewFromPath(path);


  const goRoadmap = (fieldId?: string) => {
    if (onNavigateToRoadmap) onNavigateToRoadmap(fieldId);
    else navigate(fieldId ? `/career-roadmap/${fieldId}` : '/career-roadmap');
  };

  if (view === 'choose') {
    return <LearnCoursesChoice onChoose={(v) => navigate(v === 'learn' ? '/learn/explore' : '/learn/courses')} />;
  }

  if (view === 'learn') {
    return (
      <LearnExplore
        onBack={() => navigate('/learn')}
        onOpenCourses={() => navigate('/learn/courses')}
        onNavigateToRoadmap={goRoadmap}
      />
    );
  }

  return (
    <CourseCatalogue
      onBack={() => navigate('/learn')}
      onOpenLearn={() => navigate('/learn/explore')}
    />
  );
};

/* ------------------------------------------------------------------ */
/* Landing choice: LEARN vs COURSES                                    */
/* ------------------------------------------------------------------ */

function LearnCoursesChoice({ onChoose }: { onChoose: (v: 'learn' | 'courses') => void }) {
  return (
    <Container size="lg" className="py-14 sm:py-20">
      <SectionHeader
        badge="Learn & Courses"
        badgeVariant="blue"
        align="center"
        title="Learn & Courses"
        description="Build engineering knowledge, practical skills, and career-ready capabilities through structured learning."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          hoverable
          padding="lg"
          className="cursor-pointer group flex flex-col"
          onClick={() => onChoose('learn')}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-blue-bg)] text-[var(--accent-blue)]">
            <Compass size={24} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-[var(--text-primary)]">Learn</h3>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Explore engineering concepts, subjects, tutorials, and interactive learning — including
            the upcoming Engineering Lab of simulations and visual experiments.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-blue)]">
            Start exploring <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Card>

        <Card
          hoverable
          padding="lg"
          className="cursor-pointer group flex flex-col"
          onClick={() => onChoose('courses')}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-purple-bg)] text-[var(--accent-purple)]">
            <GraduationCap size={24} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-[var(--text-primary)]">Courses</h3>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Explore structured engineering courses, learning paths, professional training programs,
            and course-based progress across every EVLab engineering field.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-purple)]">
            Browse courses <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Card>
      </div>
    </Container>
  );
}

/* ------------------------------------------------------------------ */
/* LEARN — general subjects + Engineering Lab entry                    */
/* ------------------------------------------------------------------ */

function LearnExplore({
  onBack,
  onOpenCourses,
  onNavigateToRoadmap,
}: {
  onBack: () => void;
  onOpenCourses: () => void;
  onNavigateToRoadmap: (fieldId?: string) => void;
}) {
  const { navigate } = useRouter();

  return (
    <Container size="xl" className="py-12 space-y-12">
      <BackToChoice onBack={onBack} activeLabel="Learn" otherLabel="Courses" onOther={onOpenCourses} />

      <div className="space-y-5">
        <SectionHeader
          badge="Category · Engineering Foundations"
          badgeVariant="cyan"
          title="Engineering Foundations"
          description="Interactive subject-wise virtual labs — solve, simulate, and visualize core engineering theory. More categories are added over time."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENGINEERING_FOUNDATIONS_LABS.map((lab) => {
            const Icon = lab.icon;
            return (
              <Card
                key={lab.id}
                hoverable
                padding="lg"
                className="cursor-pointer group flex flex-col"
                onClick={() => navigate(lab.route)}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-${lab.color}-bg)] text-[var(--accent-${lab.color})]`}
                >
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{lab.title}</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">{lab.desc}</p>
                <span
                  className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-${lab.color})]`}
                >
                  Open lab <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Card>
            );
          })}
        </div>
      </div>

      <SectionHeader
        badge="Learn"
        badgeVariant="blue"
        title="Engineering Subjects"
        description="Every subject below connects into the full Career Roadmap — pick a field to see its branches, specializations, and hands-on areas."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map((field) => (
          <Card
            key={field.id}
            hoverable
            padding="md"
            className="cursor-pointer flex flex-col"
            onClick={() => onNavigateToRoadmap(field.id)}
          >
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{field.title}</h3>
            {field.summary && (
              <p className="mt-1.5 text-sm text-[var(--text-secondary)] line-clamp-2">{field.summary}</p>
            )}
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-blue)]">
              Explore in Career Roadmap <ArrowRight size={12} />
            </span>
          </Card>
        ))}
      </div>

      <Card padding="lg" className="border-dashed">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-cyan-bg)] text-[var(--accent-cyan)]">
              <FlaskConical size={22} />
            </span>
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Engineering Lab</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-xl">
                Turn engineering theory into interactive experiments, simulations, and visual learning.
              </p>
            </div>
          </div>
          <Badge variant="amber">Coming Soon</Badge>
        </div>
      </Card>

      <Card padding="lg">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            <Library size={22} />
          </span>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Learning Resources</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-xl">
              CAD blocks, templates, standards, and reference material to support your learning.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => (window.location.href = '/resources')}>
            Open Resources
          </Button>
        </div>
      </Card>
    </Container>
  );
}

/* ------------------------------------------------------------------ */
/* COURSES                                                             */
/* ------------------------------------------------------------------ */

const linkClass = 'rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-blue)]';

function CourseCatalogue({ onBack, onOpenLearn }: { onBack: () => void; onOpenLearn: () => void }) {
  return (
    <Container size="xl" className="py-12 space-y-8">
      <BackToChoice onBack={onBack} activeLabel="Courses" otherLabel="Learn" onOther={onOpenLearn} />
      <SectionHeader badge="Courses" badgeVariant="purple" title="Courses" description="Join the course you need on WhatsApp, or watch our YouTube channel." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES.map((c) => (
          <Card key={c.id} padding="md" className="flex flex-col">
            <h4 className="text-base font-bold text-[var(--text-primary)]">{c.name}</h4>
            <p className="mt-2 flex-1 text-sm text-[var(--text-secondary)]">{c.description}</p>
            <div className="mt-4 flex gap-2 text-[var(--text-primary)]">
              <a className={linkClass} href={whatsappLink(`Hello, I am interested in the ${c.name} course.`)} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className={linkClass} href={YOUTUBE_URL} target="_blank" rel="noreferrer">YouTube</a>
            </div>
          </Card>
        ))}
      </div>
    </Container>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function BackToChoice({
  onBack,
  activeLabel,
  otherLabel,
  onOther,
}: {
  onBack: () => void;
  activeLabel: string;
  otherLabel: string;
  onOther: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <BookOpen size={14} /> Learn &amp; Courses
      </button>
      <span className="text-[var(--text-muted)]">/</span>
      <span className="font-semibold text-[var(--text-primary)]">{activeLabel}</span>
      <span className="mx-1 text-[var(--text-muted)]">·</span>
      <button
        onClick={onOther}
        className="inline-flex items-center gap-1 font-medium text-[var(--accent-blue)] hover:underline"
      >
        <Briefcase size={12} /> Switch to {otherLabel}
      </button>
    </div>
  );
}
