'use client';

import PollCard from "@/components/PollCard";

export default function HomePage() {
  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <h1 className="text-2xl font-bold mb-6">Behind MVP 홈</h1>
      <div className="grid gap-4">
        <PollCard
          pollId="859a3f90-138e-4645-83ee-2ba1fa37bdcb" // 실제 poll_id
          title="샘플 이슈: MVP 테스트"
          summary="이건 첫 번째 MVP용 샘플 투표입니다."
        />
      </div>
    </main>
  );
}
