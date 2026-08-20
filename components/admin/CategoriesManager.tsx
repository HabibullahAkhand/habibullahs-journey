"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { makeSlug, type Category } from "@/lib/utils";

export default function CategoriesManager({ initial }: { initial: Category[] }) {
  const [categories, setCategories] = useState<Category[]>(initial);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [error, setError] = useState("");

  const refresh = async () => {
    const supabase = createClient();
    const { data } = await supabase.from("categories").select("*").order("name");
    setCategories(data || []);
  };

  const addCategory = async () => {
    if (!newName.trim()) return;
    const supabase = createClient();
    const { error: err } = await supabase
      .from("categories")
      .insert({ name: newName.trim(), slug: makeSlug(newName.trim()) });
    if (err) {
      setError(err.message.includes("duplicate") ? "That category already exists." : err.message);
      return;
    }
    setError("");
    setNewName("");
    refresh();
  };

  const startEdit = (c: Category) => {
    setEditingId(c.id);
    setEditingName(c.name);
  };

  const saveEdit = async (id: string) => {
    if (!editingName.trim()) return;
    const supabase = createClient();
    await supabase
      .from("categories")
      .update({ name: editingName.trim(), slug: makeSlug(editingName.trim()) })
      .eq("id", id);
    setEditingId(null);
    refresh();
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category? Posts using it will become uncategorized.")) return;
    const supabase = createClient();
    await supabase.from("categories").delete().eq("id", id);
    refresh();
  };

  return (
    <div className="max-w-xl">
      {error && (
        <div className="mb-4 rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCategory()}
          placeholder="New category name"
          className="input"
        />
        <button
          onClick={addCategory}
          className="shrink-0 rounded-full bg-green px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-bg hover:bg-green-bright"
        >
          Add
        </button>
      </div>

      <ul className="mt-8 divide-y divide-border rounded-2xl border border-border">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
            {editingId === c.id ? (
              <input
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveEdit(c.id)}
                className="input"
                autoFocus
              />
            ) : (
              <span className="text-ink">{c.name}</span>
            )}
            <div className="flex shrink-0 gap-3 font-mono text-[11px] uppercase tracking-widest">
              {editingId === c.id ? (
                <>
                  <button onClick={() => saveEdit(c.id)} className="text-green hover:underline">
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-muted hover:text-ink">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => startEdit(c)} className="text-muted hover:text-ink">
                    Rename
                  </button>
                  <button onClick={() => deleteCategory(c.id)} className="text-red-400 hover:text-red-300">
                    Delete
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
        {categories.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-muted">No categories yet.</li>
        )}
      </ul>
    </div>
  );
}
