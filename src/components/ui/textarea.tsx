import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full resize-y rounded-xl border-[2.5px] border-input bg-white px-3.5 py-3 text-[19px] ring-offset-background placeholder:text-steel-5/70 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
