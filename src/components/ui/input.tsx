import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex min-h-[54px] w-full rounded-xl border-[2.5px] border-input bg-white px-3.5 py-2 text-[19px] ring-offset-background placeholder:text-steel-5/70 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
