"use client";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { EASE } from "@/lib/motion";

/* ---- Toast ---- */
export function Toast({ msg }) {
  const reducedMotion = useReducedMotion();
  const offset = reducedMotion ? 0 : -6;
  return (
    <>
      <span className="sr-only" role="status">{msg}</span>
      <AnimatePresence>
        {msg && (
          <motion.div
            aria-hidden="true"
            className="shop-toast"
            initial={{ opacity: 0, y: offset, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: offset, x: "-50%" }}
            transition={{ duration: reducedMotion ? 0 : 0.18, ease: EASE }}
          >
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
