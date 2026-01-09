'use client';

import dynamic from 'next/dynamic';

const Editor = dynamic(
  () => import('@/components/editor/Editor').then((mod) => mod.Editor),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-800">RoomFit</h1>
          <p className="text-gray-500 mt-2">3D 인테리어 에디터 로딩 중...</p>
        </div>
      </div>
    )
  }
);

export default function Home() {
  return <Editor />;
}
