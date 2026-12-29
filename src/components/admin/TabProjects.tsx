import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { GlassCheckbox } from '../glass/GlassCheckbox';
import { compressImageToWebpBase64 } from '../../lib/webp';
import type { SeedPortfolioData } from '../../data/seedData';

type ProjectItem = SeedPortfolioData['projects'][number];
const BASE_CATEGORIES = ['Full-Stack', 'Prompt Engineering', 'Data Analysis'];
const EMPTY_FORM: ProjectItem = {
  id: 0, slug: '', title: '', category: 'Full-Stack', status: 'live',
  year: new Date().getFullYear(), summary: '', architectureNotes: '',
  metricsBadge: '', techStack: [], thumbnailUrl: '', liveUrl: '', repoUrl: '',
  featured: false, published: true, sortOrder: 0,
};

export function TabProjects({ projects, onReload, notify }: { projects: ProjectItem[]; onReload: () => Promise<void>; notify: (m: string) => void }) {
  const [form, setForm] = useState<ProjectItem>(EMPTY_FORM);
  const [techInput, setTechInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightboxOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>(BASE_CATEGORIES);
    projects.forEach((p) => { if (p.category?.trim()) set.add(p.category.trim()); });
    if (form.category?.trim()) set.add(form.category.trim());
    return Array.from(set);
  }, [projects, form.category]);

  function startEdit(p: ProjectItem) {
    setForm(p);
    setTechInput(p.techStack.join(', '));
    setAddingCategory(false);
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleAddCategory() {
    const clean = customCategory.trim();
    if (!clean) return;
    setForm((prev) => ({ ...prev, category: clean }));
    setCustomCategory('');
    setAddingCategory(false);
    notify(`Category "${clean}" selected!`);
  }

  async function handleThumbUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageToWebpBase64(file, 960, 0.8);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(compressed),
      });
      if (res.ok) {
        const { url } = (await res.json()) as { url: string };
        setForm((prev) => ({ ...prev, thumbnailUrl: url }));
        notify('Thumbnail compressed to WebP & uploaded!');
      }
    } finally { setUploading(false); }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      techStack: techInput.split(',').map((s) => s.trim()).filter(Boolean),
    };
    const res = await fetch('/api/admin/projects', {
      method: form.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setForm(EMPTY_FORM);
      setTechInput('');
      setAddingCategory(false);
      await onReload();
      notify(form.id ? 'Project updated!' : 'New project published!');
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this project permanently?')) return;
    const res = await fetch(`/api/admin/projects?id=${id}`, { method: 'DELETE' });
    if (res.ok) { await onReload(); notify('Project deleted.'); }
  }
  return (
    <div className="space-y-8">
      <form ref={formRef} onSubmit={handleSave} className="glass scroll-mt-28 rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-5">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">{form.id ? 'Edit Project' : 'New Project'}</h2>
            <p className="mt-1 text-md font-medium text-[var(--color-dim)]">Create or update portfolio projects, categories, and media.</p>
          </div>
          {form.id !== 0 && (
            <GlassButton type="button" variant="gray" size="md" onClick={() => { setForm(EMPTY_FORM); setTechInput(''); }}>+ New</GlassButton>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Project Title</span>
            <input required placeholder="e.g. Voltique" className="glass-input w-full min-w-0 px-4 py-3" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">URL Slug</span>
            <input placeholder="auto-generated-if-blank" className="glass-input w-full min-w-0 px-4 py-3" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-md font-extrabold tracking-tight text-[var(--color-ink)]">Category</span>
              <GlassButton type="button" variant={addingCategory ? 'gray' : 'teal'} size="md" onClick={() => setAddingCategory((v) => !v)}>
                {addingCategory ? 'Cancel' : (
                  <strong className="inline-flex items-center gap-1.5 font-bold">
                    <svg className="h-4 w-4 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    New Category
                  </strong>
                )}
              </GlassButton>
            </div>
            {addingCategory ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input placeholder="Enter new category..." className="glass-input flex-1 px-4 py-2.5" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }} />
                <GlassButton type="button" variant="teal" size="md" onClick={handleAddCategory}>Add</GlassButton>
              </div>
            ) : (
              <GlassSelect value={form.category} options={categoryOptions} onChange={(val) => setForm({ ...form, category: val })} />
            )}
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Outcome Badge</span>
            <input placeholder="e.g. Bolt AI · Commerce" className="glass-input w-full min-w-0 px-4 py-3" value={form.metricsBadge} onChange={(e) => setForm({ ...form, metricsBadge: e.target.value })} />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Summary</span>
          <textarea required rows={3} placeholder="Short elevator pitch..." className="glass-input w-full min-w-0 px-4 py-3" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </div>

        <div>
          <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Architecture Notes (Markdown)</span>
          <textarea rows={4} placeholder="### Architecture..." className="glass-input px-4 py-3 font-mono text-sm" value={form.architectureNotes} onChange={(e) => setForm({ ...form, architectureNotes: e.target.value })} />
        </div>

        <div>
          <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Tech Stack</span>
          <input placeholder="React, TypeScript, Tailwind, Neon" className="glass-input w-full min-w-0 px-4 py-3" value={techInput} onChange={(e) => setTechInput(e.target.value)} />
        </div>

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Live Demo URL</span>
            <input placeholder="https://..." className="glass-input w-full min-w-0 px-4 py-3" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Display Order</span>
            <input type="number" className="glass-input w-full min-w-0 px-4 py-3" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <span className="block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Project Thumbnail</span>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input placeholder="/projects/example.png" className="glass-input flex-1 px-4 py-3 text-sm" value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} />
            <GlassButton type="button" variant="purple" size="md" disabled={uploading} onClick={() => thumbInputRef.current?.click()}>
              {uploading ? 'Compressing...' : 'Upload WebP'}
            </GlassButton>
            <input ref={thumbInputRef} type="file" accept="image/*" className="hidden" onChange={handleThumbUpload} />
          </div>
          {form.thumbnailUrl && (
            <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-slate-950/5 p-3.5 dark:bg-white/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-dim)]">Full Image Preview (Click image to expand)</span>
                <div className="flex items-center gap-2">
                  <GlassButton type="button" variant="brand" size="sm" onClick={() => setLightboxOpen(true)}>
                    View Full Image
                  </GlassButton>
                  <GlassButton type="button" variant="crimson" size="sm" onClick={() => setForm((prev) => ({ ...prev, thumbnailUrl: '' }))}>
                    Clear
                  </GlassButton>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-[var(--color-line)] focus:outline-none focus:ring-2 focus:ring-cyan-500"
                title="Click to view full-size image"
              >
                <img
                  src={form.thumbnailUrl}
                  alt="Full project thumbnail preview"
                  className="mx-auto block max-h-[380px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-8 pt-1">
          <GlassCheckbox checked={form.featured} onChange={(val) => setForm({ ...form, featured: val })} label="Featured" />
          <GlassCheckbox checked={form.published} onChange={(val) => setForm({ ...form, published: val })} label="Published" />
        </div>

        <div className="pt-2">
          <GlassButton type="submit" variant="brand" size="md">{form.id ? 'Update Project' : 'Publish Project'}</GlassButton>
        </div>
      </form>

      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="border-b border-[var(--color-line)] pb-5">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Projects ({projects.length})</h2>
          <p className="mt-1 text-md font-medium text-[var(--color-dim)]">Click Edit to modify any project or category.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {projects.map((p) => (
            <div key={p.id} className="glass-panel min-w-0 overflow-hidden flex flex-col gap-3.5 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-center gap-4 min-w-0">
                {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" className="h-14 w-20 shrink-0 rounded-xl border border-[var(--color-line)] object-cover" />}
                <div className="min-w-0">
                  <p className="truncate text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">{p.title}</p>
                  <p className="mt-0.5 truncate  text-md font-medium text-[var(--color-dim)]">{p.category} · {p.featured ? 'Featured' : 'Standard'}</p>
                </div>
              </div>
              <div className="flex w-full items-center justify-around gap-3 sm:w-auto sm:justify-end sm:shrink-0">
                <GlassButton type="button" variant="teal" size="md" onClick={() => startEdit(p)}>Edit</GlassButton>
                <GlassButton type="button" variant="crimson" size="md" onClick={() => handleDelete(p.id)}>Del</GlassButton>
              </div>
            </div>
          ))}
        </div>
      </div>
      {lightboxOpen && form.thumbnailUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full Image Lightbox"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass relative flex max-h-[92vh] max-w-[95vw] flex-col overflow-hidden rounded-3xl p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-3.5">
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">{form.title || 'Project Image'}</h3>
              <div className="flex items-center gap-2.5">
                <GlassButton type="button" variant="teal" size="sm" href={form.thumbnailUrl} target="_blank" rel="noopener noreferrer">
                  Open Original ↗
                </GlassButton>
                <GlassButton type="button" variant="crimson" size="sm" onClick={() => setLightboxOpen(false)}>
                  Close ✕
                </GlassButton>
              </div>
            </div>
            <div className="overflow-auto">
              <img
                src={form.thumbnailUrl}
                alt={form.title || 'Full project image'}
                className="mx-auto block max-h-[78vh] w-auto max-w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
