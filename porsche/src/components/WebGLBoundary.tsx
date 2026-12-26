"use client";

import { Component, useEffect, useState, type ReactNode } from "react";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // The static fallback is shown instead; no need to surface the error to visitors.
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Mounts WebGL children only in the browser and only when a WebGL context exists.
 * Any runtime failure falls back to the supplied static composition.
 */
export function WebGLMount({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(!!gl);
    } catch {
      setSupported(false);
    }
  }, []);

  if (!supported) return <>{fallback}</>;
  return <Boundary fallback={fallback}>{children}</Boundary>;
}
