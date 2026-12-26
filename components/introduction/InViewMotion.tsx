"use client";

import { motion, useAnimation, useInView } from "framer-motion";
import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
};

const InViewMotion = ({ children }: Props) => {
  const control = useAnimation();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const scrollVariants = {
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        delay: 0.1,
        type: "spring",
      },
    },
    hidden: {
      y: 40,
      opacity: 0,
    },
  };

  useEffect(() => {
    if (isInView) {
      control.start("visible");
    }
  }, [isInView, control]);

  return (
    <motion.div
      ref={ref}
      variants={scrollVariants}
      initial="hidden"
      animate={control}
    >
      {children}
    </motion.div>
  );
};

export default InViewMotion;