import * as React from "react";
import { cn } from "@/lib/utils.js";

const Button = React.forwardRef(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90": variant === "default",
            "border border-border bg-surface text-ink hover:bg-subtle hover:text-ink dark:border-border dark:bg-surface dark:text-ink dark:hover:bg-subtle dark:hover:text-ink": variant === "outline",
            "text-ink hover:bg-subtle hover:text-ink dark:text-ink dark:hover:bg-subtle": variant === "ghost",
            "text-ink underline-offset-4 hover:underline dark:text-ink": variant === "link",
            "h-10 px-6 py-2": size === "default",
            "h-9 rounded-md px-3": size === "sm",
            "h-11 rounded-full px-8": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
