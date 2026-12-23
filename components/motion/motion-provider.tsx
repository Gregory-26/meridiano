"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Respeita a preferência de movimento reduzido em todas as animações. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
