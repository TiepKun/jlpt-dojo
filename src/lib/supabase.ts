import {createClient} from '@supabase/supabase-js';
import type {SupabaseClient} from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** null khi chưa cấu hình Supabase: web vẫn chạy, tiến độ chỉ lưu trên máy. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
