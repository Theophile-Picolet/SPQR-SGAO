import type { ComponentPropsWithRef } from "react";
import { classNames } from "@/helpers/classNames";

type IconButtonProps = ComponentPropsWithRef<"button"> & {
  // The accessible name: the button has no text, only an icon
  label: string;
};

// A square button with an icon only: <IconButton label="Fermer"><X aria-hidden="true" /></IconButton>
// The type is "button" unless set, like Button.
export default function IconButton({
  label,
  type = "button",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={classNames("icon-button", className)}
      {...props}
    />
  );
}
