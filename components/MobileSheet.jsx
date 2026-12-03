"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSelect } from "@/components/LanguageSelect";
import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "@/components/icons";
import { EASE } from "@/lib/motion";

/* ---- Mobile slide menu ---- */
export function MobileSheet({ open, onClose, onNav }) {
  const { t } = useLanguage();
  const go = (to, label) => {
    onClose();
    onNav(to, label);
  };
  return (
    <AnimatePresence>
      {open && (
        <div className="msheet open">
          <motion.div
            className="msheet__scrim"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          />
          <motion.div
            className="msheet__panel"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <button className="icon-btn" onClick={onClose} aria-label={t("Close")} style={{ marginBottom: 18, marginLeft: -4 }}>
              <Icon.close />
            </button>
            <a onClick={() => go("shop", "Shop")}>{t("Shop")}</a>
            <a onClick={() => go("new-arrivals", "New In")}>{t("New In")}</a>
            <a onClick={() => go("collections", "Collections")}>{t("Collections")}</a>
            <LanguageSelect />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
