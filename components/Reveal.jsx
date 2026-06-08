"use client";
import { Children } from "react";
import { motion } from "framer-motion";
import { fadeUp, clipReveal, staggerContainer, staggerItem, viewportOnce } from "@/lib/motion";

/* Single-element scroll reveal — fade-up by default, or clip-path wipe with `clip`. */
export function Reveal({ as = "div", clip, className = "", children, ...rest }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={clip ? clipReveal : fadeUp}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Staggered scroll reveal — each direct child rises in sequence. */
export function Stagger({ as = "div", className = "", children, ...rest }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={staggerContainer}
      {...rest}
    >
      {Children.map(children, (child) =>
        child == null ? child : <motion.div variants={staggerItem}>{child}</motion.div>
      )}
    </Tag>
  );
}
