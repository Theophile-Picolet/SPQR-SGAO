import Avatar from "@/components/Avatar";

// The people of a team, overlapping. Past `max`, a last circle gives the number of people left out.
export default function AvatarStack({
  names,
  max = 3,
}: {
  names: string[];
  max?: number;
}) {
  const shown = names.slice(0, max);
  const hidden = names.slice(max);

  return (
    <span className="avatar-stack">
      {shown.map((name) => (
        <Avatar key={name} name={name} />
      ))}
      {hidden.length > 0 && (
        <span
          role="img"
          aria-label={hidden.join(", ")}
          className="avatar avatar--m"
        >
          +{hidden.length}
        </span>
      )}
    </span>
  );
}
