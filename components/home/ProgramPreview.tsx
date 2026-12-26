"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Editor from "../editor/layout/Editor";
import { DNCL2Program } from "@/types/program";
import ProgramConverter from "@/functions/programConverter";

type Props = {
  id: string;
  title: string;
  program: DNCL2Program;
};

const ProgramPreview = ({ id, title, program }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.2);

  const code = useMemo(() => new ProgramConverter().convert(program), [program]);

  useEffect(() => {
    const updateScale = () => {
      const targetWidth = ref.current?.clientWidth;
      if (targetWidth) {
        setScale(targetWidth / 720);
      }
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return (
    <div ref={ref} className="aspect-video bg-3 rounded-xl overflow-hidden relative border border-gray-200 dark:border-gray-700 group">
      <div
        style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: "720px" }}
        className="p-4 pointer-events-none select-none"
      >
        <Editor
          code={code}
          program={program}
          setProgram={() => {}}
          readOnly={true}
        />
      </div>
      <Link
        href={{ pathname: "/editor", query: { id } }}
        aria-label={`${title}を開く`}
        className="absolute inset-0 bg-black/0 group-hover:bg-main/10 transition-colors"
      />
    </div>
  );
};

export default ProgramPreview;