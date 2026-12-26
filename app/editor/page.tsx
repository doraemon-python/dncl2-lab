import { Suspense } from "react";
import EditorMain from "@/components/editor/layout/EditorMain";

const Page = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">エディタを読み込み中...</p>
        </div>
      }
    >
      <EditorMain />
    </Suspense>
  );
};

export default Page;