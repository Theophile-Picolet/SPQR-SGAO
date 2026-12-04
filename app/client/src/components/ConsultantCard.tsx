import Avatar from "@/components/Avatar";

// A consultant: avatar, name, job title and a line of figures ("3 références · 1 demande en attente")
export default function ConsultantCard({
  name,
  jobTitle,
  info,
}: {
  name: string;
  jobTitle: string;
  info: string;
}) {
  return (
    <article className="surface surface--medium consultant-card">
      <Avatar name={name} size="l" />
      <div className="consultant-card__text">
        <h3 className="consultant-card__name">{name}</h3>
        <p className="consultant-card__role">{jobTitle}</p>
        <p className="consultant-card__info">{info}</p>
      </div>
    </article>
  );
}
