"use client";

import { Plus, Trash2 } from "lucide-react";
import { AutoIconField } from "@/components/ui/AutoIconField";
import { ImageUpload } from "@/components/ui/ImageUpload";

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"];

export function BuilderSkillsEditor({ skills, onChange }) {
  const add = () =>
    onChange([
      ...skills,
      {
        id: String(Date.now()),
        name: "",
        level: "Intermediate",
        category: "",
        icon: "",
        iconManual: false,
        order: skills.length,
      },
    ]);

  const remove = (id) => onChange(skills.filter((s) => s.id !== id));

  const update = (id, patch) =>
    onChange(skills.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h1 className="font-display text-2xl font-semibold mb-2">Skills</h1>
      <p className="text-sm text-muted mb-6">
        Add skills with icon, category, and proficiency.
      </p>
      <div className="space-y-4">
        {skills.map((s, i) => (
          <div key={s.id} className="bp-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Skill {i + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(s.id)}
                className="p-2 text-muted hover:text-rose-500 rounded-lg transition-colors"
                aria-label="Remove skill"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <AutoIconField
                label="Icon"
                preset="tech"
                value={s.icon || ""}
                iconManual={s.iconManual ?? Boolean(s.icon)}
                suggestFrom={s.name || ""}
                onChange={({ icon, iconManual }) => update(s.id, { icon, iconManual })}
                hint="Auto-matched from the skill name — pick to override."
              />
              <div className="flex-1 w-full space-y-3">
                <div className="bp-field">
                  <label>Name</label>
                  <input
                    value={s.name}
                    onChange={(e) => update(s.id, { name: e.target.value })}
                    placeholder="e.g. React"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bp-field">
                    <label>Level</label>
                    <select
                      value={s.level || "Intermediate"}
                      onChange={(e) => update(s.id, { level: e.target.value })}
                    >
                      {SKILL_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="bp-field">
                    <label>Category</label>
                    <input
                      value={s.category || ""}
                      onChange={(e) => update(s.id, { category: e.target.value })}
                      placeholder="e.g. Frontend"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={add} className="bp-add">
          <Plus className="w-4 h-4" /> Add skill
        </button>
      </div>
    </div>
  );
}

export function BuilderExperienceEditor({ experience, onChange }) {
  const add = () =>
    onChange([
      ...experience,
      {
        id: String(Date.now()),
        title: "",
        company: "",
        logo: "",
        location: "",
        type: "",
        startDate: "",
        endDate: "",
        currentlyWorking: false,
        description: "",
        achievements: [],
        order: experience.length,
      },
    ]);

  const remove = (id) => onChange(experience.filter((e) => e.id !== id));
  const update = (id, patch) =>
    onChange(experience.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const addAch = (id) => {
    const row = experience.find((e) => e.id === id);
    if (!row) return;
    update(id, { achievements: [...(row.achievements || []), ""] });
  };

  const updateAch = (id, ai, val) => {
    const row = experience.find((e) => e.id === id);
    if (!row) return;
    const achievements = [...(row.achievements || [])];
    achievements[ai] = val;
    update(id, { achievements });
  };

  const removeAch = (id, ai) => {
    const row = experience.find((e) => e.id === id);
    if (!row) return;
    update(id, {
      achievements: (row.achievements || []).filter((_, idx) => idx !== ai),
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h1 className="font-display text-2xl font-semibold mb-2">Experience</h1>
      <p className="text-sm text-muted mb-6">List your work history with dates and highlights.</p>
      <div className="space-y-4">
        {experience.map((exp, i) => (
          <div key={exp.id} className="bp-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Job {i + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(exp.id)}
                className="p-2 text-muted hover:text-rose-500 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <ImageUpload
              value={exp.logo || ""}
              onChange={(url) => update(exp.id, { logo: url })}
              kind="experience-logo"
              label="Company logo"
              hint="Optional — auto-fills from company name when possible."
              autoLookupFrom={exp.company || ""}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bp-field">
                <label>Job title</label>
                <input
                  value={exp.title || ""}
                  onChange={(e) => update(exp.id, { title: e.target.value })}
                  placeholder="e.g. Senior Designer"
                />
              </div>
              <div className="bp-field">
                <label>Company</label>
                <input
                  value={exp.company || ""}
                  onChange={(e) => update(exp.id, { company: e.target.value })}
                  placeholder="Company"
                />
              </div>
              <div className="bp-field">
                <label>Location</label>
                <input
                  value={exp.location || ""}
                  onChange={(e) => update(exp.id, { location: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
              <div className="bp-field">
                <label>Type</label>
                <input
                  value={exp.type || ""}
                  onChange={(e) => update(exp.id, { type: e.target.value })}
                  placeholder="Full-time, Contract…"
                />
              </div>
              <div className="bp-field">
                <label>Start date</label>
                <input
                  value={exp.startDate || ""}
                  onChange={(e) => update(exp.id, { startDate: e.target.value })}
                  placeholder="e.g. Jan 2021"
                />
              </div>
              <div className="bp-field">
                <label>End date</label>
                <input
                  value={exp.endDate || ""}
                  onChange={(e) => update(exp.id, { endDate: e.target.value })}
                  placeholder="e.g. Present"
                  disabled={exp.currentlyWorking}
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(exp.currentlyWorking)}
                onChange={(e) =>
                  update(exp.id, {
                    currentlyWorking: e.target.checked,
                    ...(e.target.checked ? { endDate: "" } : {}),
                  })
                }
                className="accent-[var(--color-signal,#2563eb)]"
              />
              Currently working here
            </label>
            <div className="bp-field">
              <label>Description</label>
              <textarea
                value={exp.description || ""}
                onChange={(e) => update(exp.id, { description: e.target.value })}
                rows={3}
                placeholder="What you worked on…"
              />
            </div>
            <div>
              <p className="bp-label mb-2">Achievements</p>
              <div className="space-y-2">
                {(exp.achievements || []).map((a, ai) => (
                  <div key={ai} className="flex gap-2">
                    <input
                      className="bp-input"
                      value={a}
                      onChange={(e) => updateAch(exp.id, ai, e.target.value)}
                      placeholder={`Achievement ${ai + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeAch(exp.id, ai)}
                      className="p-2 text-muted hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addAch(exp.id)}
                  className="text-[12px] font-semibold text-[var(--color-signal,#2563eb)] hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add achievement
                </button>
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={add} className="bp-add">
          <Plus className="w-4 h-4" /> Add experience
        </button>
      </div>
    </div>
  );
}

export function BuilderEducationEditor({ education, onChange }) {
  const add = () =>
    onChange([
      ...education,
      {
        id: String(Date.now()),
        school: "",
        logo: "",
        degree: "",
        field: "",
        location: "",
        startDate: "",
        endDate: "",
        grade: "",
        details: "",
        order: education.length,
      },
    ]);

  const remove = (id) => onChange(education.filter((e) => e.id !== id));
  const update = (id, patch) =>
    onChange(education.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h1 className="font-display text-2xl font-semibold mb-2">Education</h1>
      <p className="text-sm text-muted mb-6">Add schools, degrees, and details.</p>
      <div className="space-y-4">
        {education.map((ed, i) => (
          <div key={ed.id} className="bp-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Education {i + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(ed.id)}
                className="p-2 text-muted hover:text-rose-500 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <ImageUpload
              value={ed.logo || ""}
              onChange={(url) => update(ed.id, { logo: url })}
              kind="education-logo"
              label="School logo"
              hint="Optional"
              autoLookupFrom={ed.school || ""}
              logoLookup="education"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bp-field sm:col-span-2">
                <label>School / University</label>
                <input
                  value={ed.school || ""}
                  onChange={(e) => update(ed.id, { school: e.target.value })}
                  placeholder="Institution"
                />
              </div>
              <div className="bp-field">
                <label>Degree</label>
                <input
                  value={ed.degree || ""}
                  onChange={(e) => update(ed.id, { degree: e.target.value })}
                  placeholder="e.g. B.S. Computer Science"
                />
              </div>
              <div className="bp-field">
                <label>Field of study</label>
                <input
                  value={ed.field || ""}
                  onChange={(e) => update(ed.id, { field: e.target.value })}
                  placeholder="e.g. Computer Science"
                />
              </div>
              <div className="bp-field">
                <label>Location</label>
                <input
                  value={ed.location || ""}
                  onChange={(e) => update(ed.id, { location: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
              <div className="bp-field">
                <label>Grade</label>
                <input
                  value={ed.grade || ""}
                  onChange={(e) => update(ed.id, { grade: e.target.value })}
                  placeholder="GPA / honors"
                />
              </div>
              <div className="bp-field">
                <label>Start date</label>
                <input
                  value={ed.startDate || ed.period?.split("–")[0]?.trim() || ""}
                  onChange={(e) => update(ed.id, { startDate: e.target.value })}
                  placeholder="e.g. 2014"
                />
              </div>
              <div className="bp-field">
                <label>End date</label>
                <input
                  value={ed.endDate || ed.period?.split("–")[1]?.trim() || ""}
                  onChange={(e) => update(ed.id, { endDate: e.target.value })}
                  placeholder="e.g. 2018"
                />
              </div>
              <div className="bp-field sm:col-span-2">
                <label>Details</label>
                <textarea
                  value={ed.details || ""}
                  onChange={(e) => update(ed.id, { details: e.target.value })}
                  rows={2}
                  placeholder="Honors, clubs, thesis…"
                />
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={add} className="bp-add">
          <Plus className="w-4 h-4" /> Add education
        </button>
      </div>
    </div>
  );
}
