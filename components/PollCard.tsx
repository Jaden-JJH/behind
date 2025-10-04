'use client';

import Link from "next/link";

interface PollCardProps {
  pollId: string;
  title: string;
  summary?: string;
}

export default function PollCard({ pollId, title, summary }: PollCardProps) {
  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white hover:shadow-md transition">
      <h2 className="text-lg font-semibold">{title}</h2>
      {summary && <p className="text-sm text-gray-600 mt-1">{summary}</p>}
      <Link
        href={`/poll?poll_id=${pollId}`}
        className="inline-block mt-3 text-sm px-3 py-1 border rounded hover:bg-gray-100"
      >
        투표하러 가기 →
      </Link>
    </div>
  );
}
