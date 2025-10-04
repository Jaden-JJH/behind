// lib/polls.ts
import { supabase } from "@/lib/supabase";

/** 브라우저에서 디바이스 식별자 (MVP) */
const DEVKEY = "bh_device_id";
export function getDeviceId(): string {
  if (typeof window === "undefined") return "server";
  let id = localStorage.getItem(DEVKEY);
  if (!id) {
    const rand = (crypto as any)?.randomUUID?.() || Math.random().toString(36).slice(2);
    id = `${rand}-${Date.now().toString(36)}`;
    localStorage.setItem(DEVKEY, id);
  }
  return id;
}

/** 특정 poll의 옵션 목록 읽기 */
export async function fetchPollOptions(pollId: string) {
  const { data, error } = await supabase
    .from("poll_options")
    .select("id,label,vote_count")
    .eq("poll_id", pollId)
    .order("label", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/** 투표 RPC 호출 (중복 방지 + 집계 반환) */
export async function votePoll(pollId: string, optionId: string, deviceHash?: string) {
  const dh = deviceHash || getDeviceId();
  const { data, error } = await supabase.rpc("vote_poll", {
    p_poll_id: pollId,
    p_option_id: optionId,
    p_device_hash: dh,
  });
  if (error) throw error;
  // data 형식: [{ option_id, label, vote_count }, ...]
  return data ?? [];
}
