"use client";

import { AnimatePresence, motion } from "motion/react";
import { useView } from "@/components/ViewContext";
import { Gallery } from "@/components/gallery/Gallery";
import { Gallery3D } from "@/components/gallery/Gallery3D";

export function Home() {
  const { mode } = useView();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={mode}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        {mode === "2d" ? <Gallery /> : <Gallery3D />}
      </motion.div>
    </AnimatePresence>
  );
}
