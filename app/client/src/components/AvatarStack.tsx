import Avatar from "@/components/Avatar";
import { classNames } from "@/helpers/classNames";

// The people of a team, overlapping. Past `max`, a last circle gives the number of people left out.
export default function AvatarStack({
  names,
  max = 3,
  size = "m",
}: {
  names: string[];
  max?: number;
  size?: "s" | "m" | "l";
}) {
  const shown = names.slice(0, max);
  const hidden = names.slice(max);

  return (
    <span className="avatar-stack">
      {shown.map((name) => (
        <Avatar key={name} name={name} size={size} />
      ))}
      {hidden.length > 0 && (
        <span
          role="img"
          aria-label={hidden.join(", ")}
          className={classNames("avatar", `avatar--${size}`)}
        >
          +{hidden.length}
        </span>
      )}
    </span>
  );
}
