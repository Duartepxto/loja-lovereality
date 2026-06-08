"use client";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/motion";

const WORD = "LOVEREALITY";

const markVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { delay: 0.1, staggerChildren: 0.04, delayChildren: 0.1 } },
};
const letterVariants = {
  hidden: { y: "120%" },
  show: { y: 0, transition: { duration: 0.6, ease: EASE } },
};

/* ---- Page transition overlay (green curtain) ---- */
export function Transition({ phase }) {
  const clip = phase === "uncover" ? "inset(100% 0 0% 0)" : "inset(0 0 0% 0)";
  return (
    <AnimatePresence>
      {phase && (
        <motion.div
          className="transition"
          style={{ pointerEvents: phase === "cover" ? "auto" : "none" }}
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: clip }}
          transition={{ duration: phase === "uncover" ? 0.6 : 0.55, ease: EASE }}
        >
          <div className="transition__lines" aria-hidden="true" />
          <motion.div className="transition__mark" variants={markVariants} initial="hidden" animate="show">
            {WORD.split("").map((c, i) => (
              <span key={i} style={{ display: "inline-block", overflow: "hidden" }}>
                <motion.span className="t-letter" variants={letterVariants}>
                  {c}
                </motion.span>
              </span>
            ))}
          </motion.div>
          <motion.div
            className="transition__bar"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
