"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Editor from "../editor/layout/Editor";

import { DNCL2Program } from "@/types/program";
import ProgramConverter from "@/functions/programConverter";

type Props = {
  id: string;
  title: string;
  program: DNCL2Program;
}


const ProgramPreview = ({ id, title, program }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const code = useMemo(() => new ProgramConverter().convert(program), [program]);

  useEffect(() => {
    const screenWidth = window.innerWidth;
    const targetWidth = ref.current?.clientWidth;

    if (targetWidth) {
      setScale(targetWidth / screenWidth);
    }
  }, []);

  return (
    <div ref={ref} className="aspect-video bg-3 rounded-md overflow-hidden relative">
      <motion.div layoutId={title} style={{ scale, originX: 0, originY: 0 }} className="w-screen h-screen p-4 pointer-events-none">
        <Editor
          code={code}
          program={program}
          setProgram={() => {}}
          readOnly={true}
        />
      </motion.div>
      <Link href={{ pathname: "/editor", query: { id, title } }} className="absolute top-0 left-0 w-full h-full" />
    </div>
  );
}

export default ProgramPreview;