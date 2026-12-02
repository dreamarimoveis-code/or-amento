import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-brand-dark",
        dark: "bg-ink text-white hover:bg-ink-3",
        outline: "border border-input bg-white text-foreground hover:bg-secondary",
        ghost: "hover:bg-secondary",
        danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
        whatsapp: "bg-[#1faa59] text-white hover:bg-[#188a49]",
      },
      size: {
        default: "min-h-11 px-5 text-base",
        sm: "min-h-9 px-3.5 text-sm",
        lg: "min-h-12 px-6 text-base",
        xl: "min-h-14 w-full px-6 text-lg",
        icon: "h-10 w-10",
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
