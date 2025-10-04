import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// 브라우저/클라이언트에서 쓰는 공개 클라이언트 (anon 키)
export const supabase = createClient(url, anon);
