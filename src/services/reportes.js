import { supabase, supabaseConfigError } from '../lib/supabase.js';

export const CATEGORIAS = ['Obstáculo', 'Infraestructura', 'Otro'];

export async function fetchReportes() {
  if (!supabase) throw new Error(supabaseConfigError);
  const { data, error } = await supabase
    .from('reportes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('No se pudieron cargar los reportes. Intenta de nuevo.');
  }
  return data ?? [];
}

export async function createReporte(payload) {
  if (!supabase) throw new Error(supabaseConfigError);
  const { data, error } = await supabase
    .from('reportes')
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw new Error('No se pudo guardar el reporte. Verifica tu conexión e intenta de nuevo.');
  }
  return data;
}
