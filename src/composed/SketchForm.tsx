import type { ReactNode, FormEvent } from "react";
import { SketchCard } from "../primitives";

interface SketchFormProps {
  children: ReactNode;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}

export const SketchForm = ({ children, onSubmit }: SketchFormProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit?.(e);
  };

  return (
    <SketchCard block>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          padding: 32,
          fontFamily: "inherit",
          color: "var(--sketch-fg)",
        }}
      >
        {children}
      </form>
    </SketchCard>
  );
};
