import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Memory, MemoryDraft } from '@/lib/types';

export function useMemories() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('memories')
      .select('*')
      .order('created_at', { ascending: false });

    if (!mounted.current) return;
    if (err) {
      setError(err.message);
      setMemories([]);
    } else {
      setMemories((data ?? []) as Memory[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addMemory = useCallback(async (draft: MemoryDraft): Promise<Memory | null> => {
    const { data, error: err } = await supabase.from('memories').insert(draft).select().single();
    if (err) throw err;
    const created = data as Memory;
    setMemories((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateMemory = useCallback(async (id: string, draft: MemoryDraft): Promise<void> => {
    const { data, error: err } = await supabase
      .from('memories')
      .update({ ...draft, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (err) throw err;
    const updated = data as Memory;
    setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }, []);

  const deleteMemory = useCallback(async (id: string): Promise<void> => {
    const { error: err } = await supabase.from('memories').delete().eq('id', id);
    if (err) throw err;
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const toggleFlag = useCallback(async (id: string, field: 'is_favourite' | 'is_pinned'): Promise<void> => {
    const current = memories.find((m) => m.id === id);
    if (!current) return;
    const next = !current[field];
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: next } : m)));
    const { error: err } = await supabase.from('memories').update({ [field]: next }).eq('id', id);
    if (err) {
      setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: !next } : m)));
      throw err;
    }
  }, [memories]);

  return { memories, loading, error, reload: load, addMemory, updateMemory, deleteMemory, toggleFlag };
}
