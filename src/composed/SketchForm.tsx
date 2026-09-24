import type { ReactNode, FormEvent } from "react";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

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
          gap: space[4],
          padding: space[8],
          fontFamily: "inherit",
          color: "var(--sketch-fg)",
        }}
      >
        {children}
      </form>
    </SketchCard>
  );
};
