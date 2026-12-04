import { ChevronRight } from "lucide-react";
import AvatarStack from "@/components/AvatarStack";
import Badge, { type TenderResult } from "@/components/Badge";
import IconButton from "@/components/IconButton";
import { formatAmount } from "@/helpers/formatAmount";
import { RESULT_LABELS } from "@/helpers/resultLabels";

// A reference as a card, the mobile version of a table row. The arrow shows only when `onOpen` is given.
export default function ReferenceCard({
  community,
  subject,
  result,
  amount,
  year,
  consultants,
  onOpen,
}: {
  community: string;
  subject: string;
  result: TenderResult;
  amount: number;
  year: number;
  // Full names of the assigned consultants
  consultants: string[];
  onOpen?: () => void;
}) {
  return (
    <article className="reference-card">
      <div className="reference-card__head">
        <h3 className="reference-card__community">{community}</h3>
        <Badge result={result}>{RESULT_LABELS[result]}</Badge>
      </div>
      <p className="reference-card__subject">{subject}</p>
      <p className="reference-card__meta">
        <span>{formatAmount(amount)}</span>
        <span>{year}</span>
      </p>
      <div className="reference-card__foot">
        <AvatarStack names={consultants} size="s" />
        {onOpen && (
          <IconButton label={`Voir le détail : ${community}`} onClick={onOpen}>
            <ChevronRight aria-hidden="true" />
          </IconButton>
        )}
      </div>
    </article>
  );
}
