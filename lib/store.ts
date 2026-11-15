// Saves a consultation request in Supabase (EU region). Server only.
import { createClient } from '@supabase/supabase-js';
import type { ConsultationRequest } from './consultation';

export type StoreResult = 'saved' | 'failed' | 'not-configured';

export async function saveRequest(req: ConsultationRequest): Promise<StoreResult> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return 'not-configured';

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    // Only the fields from client-brief.md section 12, plus the page language.
    const { error } = await supabase.from('consultation_requests').insert({
      name: req.name,
      email: req.email,
      company: req.company,
      company_size: req.companySize,
      message: req.message,
      consent: req.consent,
      locale: req.locale,
    });
    if (error) {
      console.error('[consultation] Supabase insert failed:', error.message);
      return 'failed';
    }
    return 'saved';
  } catch (err) {
    console.error('[consultation] Supabase error:', err instanceof Error ? err.message : err);
    return 'failed';
  }
}
