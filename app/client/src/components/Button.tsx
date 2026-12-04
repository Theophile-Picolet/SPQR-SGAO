import type { ComponentPropsWithoutRef } from "react";
import { classNames } from "@/helpers/classNames";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  // "large" is the height of the buttons of the modals and of the login card
  size?: "default" | "large";
  // Takes the whole width of its container
  block?: boolean;
};

// An icon goes in the children, before the text: <Button><Plus aria-hidden="true" />New reference</Button>
// The type is "button" unless set, so that a button in a form does not submit it by accident.
export default function Button({
  variant = "primary",
  size = "default",
  block = false,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(
        "button",
        `button--${variant}`,
        size === "large" && "button--large",
        block && "button--block",
        className,
      )}
      {...props}
    />
  );
}
