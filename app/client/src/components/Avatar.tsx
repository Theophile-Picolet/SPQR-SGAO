import { classNames } from "@/helpers/classNames";
import { getInitials } from "@/helpers/getInitials";

// The initials of a person in a circle. The full name is the accessible name: screen readers do not spell "LP".
export default function Avatar({
  name,
  size = "m",
}: {
  name: string;
  size?: "s" | "m" | "l";
}) {
  return (
    <span
      role="img"
      aria-label={name}
      className={classNames("avatar", `avatar--${size}`)}
    >
      {getInitials(name)}
    </span>
  );
}
