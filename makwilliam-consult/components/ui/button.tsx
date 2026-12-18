import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

const buttonVariants = cva(
  // Base styles applied to ALL buttons
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-ink text-white shadow-sm hover:bg-brand-ink-soft hover:shadow-lg hover:shadow-brand-ink/20 hover:-translate-y-0.5",
        lime:
          "bg-brand-lime text-brand-ink shadow-sm hover:bg-brand-lime-soft hover:shadow-lg hover:shadow-brand-lime/30 hover:-translate-y-0.5",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-surface-muted hover:border-foreground/20 hover:shadow-sm hover:-translate-y-0.5",
        ghost:
          "text-foreground hover:bg-surface-muted hover:text-foreground",
        link:
          "text-brand-ink-soft underline-offset-4 hover:underline hover:text-brand-lime active:scale-[1]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 hover:shadow-lg hover:shadow-destructive/20 hover:-translate-y-0.5",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };