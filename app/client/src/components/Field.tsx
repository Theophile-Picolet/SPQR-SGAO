import type { ReactNode } from "react";
import { useId } from "react";
import FieldError from "@/components/FieldError";
import { classNames } from "@/helpers/classNames";

// What a control needs to be linked to its label and to its error message
export type ControlProps = {
  id: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

// Props shared by every field component
export type FieldProps = {
  label: string;
  // The message of the error; the field is shown as invalid while it is set
  error?: string;
};

type FieldShellProps = FieldProps & {
  id?: string;
  required?: boolean;
  children: (control: ControlProps) => ReactNode;
};

// Label, control and error message of a field. The control is drawn by the caller, which receives
// the props that link it to the label (htmlFor/id) and to the error (aria-invalid, aria-describedby).
export default function Field({
  label,
  error,
  id,
  required,
  children,
}: FieldShellProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;

  return (
    <div className={classNames("field", error && "field--invalid")}>
      <label className="field__label" htmlFor={controlId}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children({
        id: controlId,
        required,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
