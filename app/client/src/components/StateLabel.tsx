import { classNames } from "@/helpers/classNames";

// State of an account or a record in a table: green "Actif" or grey "Désactivé". The dot is decoration, the word says it.
export default function StateLabel({ active }: { active: boolean }) {
  return (
    <span
      className={classNames(
        "state-label",
        active ? "state-label--active" : "state-label--inactive",
      )}
    >
      <span aria-hidden="true">● </span>
      {active ? "Actif" : "Désactivé"}
    </span>
  );
}
