'use client';

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fetchPollOptions, votePoll, getDeviceId } from "@/lib/polls";
import { supabase } from "@/lib/supabase";

type OptionRow = { id: string; label: string; vote_count: number };

export default function PollPage() {
  const params = useSearchParams();
  const pollId = params.get("poll_id");

  const [options, setOptions] = useState<OptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votedOpt, setVotedOpt] = useState<string | null>(null);

  const deviceKey = `poll_vote_${pollId}_${getDeviceId()}`;

  // 저장된 투표 불러오기
  useEffect(() => {
    const saved = localStorage.getItem(deviceKey);
    if (saved) setVotedOpt(saved);
  }, [deviceKey]);

  // 옵션 불러오기
  async function reload() {
    if (!pollId) return;
    try {
      setLoading(true);
      const rows = await fetchPollOptions(pollId);
      setOptions(rows);
    } catch (e: any) {
      setError(e?.message || "불러오기 실패");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, [pollId]);

  // ✅ 실시간 구독
  useEffect(() => {
    if (!pollId) return;
    const channel = supabase
      .channel(`poll_${pollId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_options',
          filter: `poll_id=eq.${pollId}`,
        },
        () => {
          reload();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [pollId]);

  const total = useMemo(
    () => options.reduce((acc, r) => acc + (r.vote_count ?? 0), 0),
    [options]
  );

  async function onVote(optionId: string) {
    if (votedOpt) return; // 이미 투표함
    try {
      const rows = await votePoll(pollId!, optionId);
      const mapped = rows.map((r: any) => ({
        id: r.option_id,
        label: r.label,
        vote_count: r.vote_count,
      })) as OptionRow[];
      setOptions(mapped);
      setVotedOpt(optionId);
      localStorage.setItem(deviceKey, optionId);
    } catch (e: any) {
      setError(e?.message || "투표 실패");
    }
  }

  if (!pollId) {
    return <div className="p-6">poll_id가 필요합니다.</div>;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 p-6 shadow-sm bg-white">
        <h1 className="text-xl font-semibold">투표 상세</h1>
        {loading && <div className="mt-6 text-gray-500">불러오는 중…</div>}
        {error && <div className="mt-6 text-red-600 text-sm">{error}</div>}

        {!loading && options.length > 0 && (
          <ul className="mt-6 space-y-3">
            {options.map((opt) => {
              const pct = total > 0 ? Math.round((opt.vote_count / total) * 100) : 0;
              const disabled = Boolean(votedOpt);
              return (
                <li key={opt.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{opt.label}</span>
                    <span className="text-sm text-gray-600">{pct}% ({opt.vote_count})</span>
                  </div>
                  <div className="mt-2 h-2 bg-gray-100 rounded overflow-hidden">
                    <div
                      className="h-2 bg-gray-800"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    className="mt-3 w-full px-3 py-2 rounded-md border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
                    disabled={disabled}
                    onClick={() => onVote(opt.id)}
                  >
                    {disabled ? "투표 완료" : "이 옵션에 투표하기"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {!loading && options.length === 0 && (
          <div className="mt-6 text-gray-500 text-sm">옵션 없음</div>
        )}
      </div>
    </main>
  );
}
