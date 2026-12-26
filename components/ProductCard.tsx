"use client";
import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";

type Props = { title: string; description: string; imageSrc: string; imageAlt: string; href: string };

export function ProductHighlightCard({ title, description, imageSrc, imageAlt, href }: Props) {
  const mouseX = useMotionValue(175);
  const mouseY = useMotionValue(175);
  const spring = { stiffness: 300, damping: 20 };
  const rotateX = useSpring(useTransform(mouseY, [0, 350], [10, -10]), spring);
  const rotateY = useSpring(useTransform(mouseX, [0, 350], [-10, 10]), spring);
  const glowX = useTransform(mouseX, [0, 350], [0, 100]);
  const glowY = useTransform(mouseY, [0, 350], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(120px at ${glowX}% ${glowY}%, var(--fg), transparent 70%)`;

  return (
    <motion.a
      href={href}
      className="pcard"
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - r.left);
        mouseY.set(e.clientY - r.top);
      }}
      onMouseLeave={() => { mouseX.set(175); mouseY.set(175); }}
    >
      <div className="pcard-in">
        <div className="pcard-grid" />
        <motion.div className="pcard-glow" style={{ background: glow }} />
        <div className="pcard-body">
          <div><h2>{title}</h2><p>{description}</p></div>
        </div>
        <motion.img src={imageSrc} alt={imageAlt} whileHover={{ scale: 1.1, y: -8 }} transition={{ type: "spring", ...spring }} />
      </div>
    </motion.a>
  );
}
