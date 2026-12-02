import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-extrabold transition active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/40",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_4px_0_hsl(var(--brand-dark))] hover:brightness-105",
        dark: "bg-ink text-white shadow-[0_4px_0_#000] hover:bg-ink-2",
        outline: "border-2 border-border bg-white text-foreground hover:bg-secondary",
        ghost: "hover:bg-secondary",
        danger: "border-2 border-red-200 bg-white text-red-700 hover:bg-red-50",
        whatsapp: "bg-[#1faa59] text-white shadow-[0_4px_0_#15803f] hover:brightness-105",
      },
      size: {
        default: "min-h-12 px-5 text-[17px]",
        sm: "min-h-10 px-3.5 text-[15px]",
        lg: "min-h-14 px-6 text-xl",
        xl: "min-h-16 w-full rounded-2xl px-6 text-xl",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, type, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} type={asChild ? undefined : type ?? "button"} {...props} />;
});
Button.displayName = "Button";

export { Button, buttonVariants };
