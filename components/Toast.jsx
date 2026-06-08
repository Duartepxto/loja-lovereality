"use client";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/motion";

/* ---- Toast ---- */
export function Toast({ msg }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          initial={{ opacity: 0, y: 30, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 30, x: "-50%" }}
          transition={{ duration: 0.4, ease: EASE }}
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            background: "var(--ink)",
            color: "var(--cream)",
            padding: "13px 22px",
            borderRadius: 999,
            zIndex: 150,
            fontSize: 14,
            fontWeight: 500,
            boxShadow: "0 20px 40px -20px rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ color: "oklch(0.8 0.1 152)" }}>✺</span>
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
