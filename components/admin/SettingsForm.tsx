"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettings } from "@/lib/settings";

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [values, setValues] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (key: keyof SiteSettings, value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const supabase = createClient();
    const rows = Object.entries(values).map(([key, value]) => ({ key, value }));
    await supabase.from("settings").upsert(rows, { onConflict: "key" });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-xl space-y-6">
      <Field label="Website Title">
        <input className="input" value={values.site_name} onChange={(e) => update("site_name", e.target.value)} />
      </Field>
      <Field label="Tagline">
        <input className="input" value={values.tagline} onChange={(e) => update("tagline", e.target.value)} />
      </Field>
      <Field label="About / Profile Text">
        <textarea
          className="input min-h-[100px]"
          value={values.about_text}
          onChange={(e) => update("about_text", e.target.value)}
        />
      </Field>
      <Field label="Journey Start Date">
        <input
          type="date"
          className="input"
          value={values.journey_start_date}
          onChange={(e) => update("journey_start_date", e.target.value)}
        />
      </Field>
      <Field label="Contact Email (leave blank to hide)">
        <input
          className="input"
          value={values.contact_email}
          onChange={(e) => update("contact_email", e.target.value)}
        />
      </Field>
      <Field label="LinkedIn URL">
        <input
          className="input"
          value={values.linkedin_url}
          onChange={(e) => update("linkedin_url", e.target.value)}
        />
      </Field>
      <Field label="GitHub URL">
        <input className="input" value={values.github_url} onChange={(e) => update("github_url", e.target.value)} />
      </Field>

      <div className="flex items-center gap-4 border-t border-border pt-6">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-full bg-green px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-bg hover:bg-green-bright disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Settings"}
        </button>
        {saved && <span className="font-mono text-xs text-green">Saved.</span>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">{label}</label>
      {children}
    </div>
  );
}
