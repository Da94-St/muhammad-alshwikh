import { useRef, useState, type FormEvent } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import type { SeedPortfolioData } from '../../data/seedData';

type ExpItem = SeedPortfolioData['experiences'][number];
type SkillItem = SeedPortfolioData['skills'][number];

const EXP_TYPES = [
  { value: 'work', label: 'Work' },
  { value: 'education', label: 'Education' },
  { value: 'certification', label: 'Certification' },
];

const SKILL_CATEGORIES = [
  'AI, LLMs & Data Science',
  'Full-Stack Web Engineering',
  'CRM, BI & Operations',
  'Cybersecurity & Infrastructure',
];

interface Props {
  mode: 'experience' | 'skills';
  experiences: ExpItem[];
  skills: SkillItem[];
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}

export function TabExperienceSkills({ mode, experiences, skills, onReload, notify }: Props) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const scrollToEditor = () => window.requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const [expForm, setExpForm] = useState<ExpItem>({ id: 0, type: 'work', title: '', organization: '', location: '', period: '', highlights: [], sortOrder: 0 });
  const [highlightsText, setHighlightsText] = useState('');
  const [skillForm, setSkillForm] = useState<SkillItem>({ id: 0, category: 'AI, LLMs & Data Science', name: '', proficiency: 90, sortOrder: 0 });

  async function saveExp(e: FormEvent) {
    e.preventDefault();
    const payload = { ...expForm, highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean) };
    const res = await fetch('/api/admin/experience', {
      method: expForm.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setExpForm({ id: 0, type: 'work', title: '', organization: '', location: '', period: '', highlights: [], sortOrder: 0 });
      setHighlightsText('');
      await onReload();
      notify('Timeline entry saved!');
    }
  }

  async function deleteExp(id: number) {
    const res = await fetch(`/api/admin/experience?id=${id}`, { method: 'DELETE' });
    if (res.ok) { await onReload(); notify('Timeline entry removed.'); }
  }

  async function saveSkill(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/skills', {
      method: skillForm.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(skillForm),
    });
    if (res.ok) {
      setSkillForm({ id: 0, category: 'AI, LLMs & Data Science', name: '', proficiency: 90, sortOrder: 0 });
      await onReload();
      notify('Skill saved!');
    }
  }

  async function deleteSkill(id: number) {
    const res = await fetch(`/api/admin/skills?id=${id}`, { method: 'DELETE' });
    if (res.ok) { await onReload(); notify('Skill removed.'); }
  }

  if (mode === 'experience') {
    return (
      <div className="space-y-8">
        <form ref={formRef} onSubmit={saveExp} className="glass scroll-mt-28 rounded-3xl p-5 sm:p-8 space-y-4">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">{expForm.id ? 'Edit Timeline Entry' : 'Add Timeline Entry'}</h2>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <GlassSelect value={expForm.type} options={EXP_TYPES} onChange={(val) => setExpForm({ ...expForm, type: val as ExpItem['type'] })} />
            <input required placeholder="Period (e.g. Jan 2025 – Present)" className="glass-input w-full min-w-0 px-4 py-2.5" value={expForm.period} onChange={(e) => setExpForm({ ...expForm, period: e.target.value })} />
          </div>
          <input required placeholder="Title / Degree / Certification" className="glass-input w-full min-w-0 px-4 py-2.5" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} />
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <input required placeholder="Organization" className="glass-input w-full min-w-0 px-4 py-2.5" value={expForm.organization} onChange={(e) => setExpForm({ ...expForm, organization: e.target.value })} />
            <input placeholder="Location" className="glass-input w-full min-w-0 px-4 py-2.5" value={expForm.location} onChange={(e) => setExpForm({ ...expForm, location: e.target.value })} />
          </div>
          <textarea rows={3} placeholder="Bullet highlights (one per line)" className="glass-input w-full min-w-0 px-4 py-2.5" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
          <GlassButton type="submit" variant="brand" size="md">{expForm.id ? 'Update Entry' : 'Save Entry'}</GlassButton>
        </form>

        <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Timeline ({experiences.length})</h2>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {experiences.map((item) => (
              <div key={item.id} className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5">
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">{item.title}</p>
                  <p className="mt-1 text-md sm:text-base font-semibold text-[var(--color-dim)]">{item.organization} · {item.period}</p>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 pt-1">
                  <GlassButton type="button" variant="teal" size="md" wide onClick={() => { setExpForm(item); setHighlightsText(item.highlights.join('\n')); scrollToEditor(); }}>Edit</GlassButton>
                  <GlassButton type="button" variant="crimson" size="md" wide onClick={() => deleteExp(item.id)}>Del</GlassButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <form ref={formRef} onSubmit={saveSkill} className="glass scroll-mt-28 rounded-3xl p-5 sm:p-8 space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">{skillForm.id ? 'Edit Skill' : 'Add Technical Skill'}</h2>
        <GlassSelect value={skillForm.category} options={SKILL_CATEGORIES} onChange={(val) => setSkillForm({ ...skillForm, category: val })} />
        <input required placeholder="Skill Name" className="glass-input w-full min-w-0 px-4 py-2.5" value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <input type="number" min={1} max={100} placeholder="Proficiency %" className="glass-input w-full min-w-0 px-4 py-2.5" value={skillForm.proficiency} onChange={(e) => setSkillForm({ ...skillForm, proficiency: Number(e.target.value) })} />
          <input type="number" placeholder="Sort Order" className="glass-input w-full min-w-0 px-4 py-2.5" value={skillForm.sortOrder} onChange={(e) => setSkillForm({ ...skillForm, sortOrder: Number(e.target.value) })} />
        </div>
        <GlassButton type="submit" variant="brand" size="md">{skillForm.id ? 'Update Skill' : 'Save Skill'}</GlassButton>
      </form>

      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Skills ({skills.length})</h2>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {skills.map((sk) => (
            <div key={sk.id} className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5">
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">{sk.name} ({sk.proficiency}%)</p>
                <p className="mt-1 text-sm sm:text-base font-semibold text-[var(--color-dim)]">{sk.category}</p>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 pt-1">
                <GlassButton type="button" variant="teal" size="md" wide onClick={() => { setSkillForm(sk); scrollToEditor(); }}>Edit</GlassButton>
                <GlassButton type="button" variant="crimson" size="md" wide onClick={() => deleteSkill(sk.id)}>Del</GlassButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
