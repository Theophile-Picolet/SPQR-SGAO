import type { ComponentPropsWithoutRef } from "react";
import Field, { type FieldProps } from "@/components/Field";
import { classNames } from "@/helpers/classNames";

export type TextAreaFieldProps = FieldProps &
  ComponentPropsWithoutRef<"textarea">;

export default function TextAreaField({
  label,
  error,
  className,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  return (
    <Field label={label} error={error} id={props.id} required={props.required}>
      {(control) => (
        <textarea
          rows={rows}
          className={classNames(
            "field__control",
            "field__control--area",
            className,
          )}
          {...props}
          {...control}
        />
      )}
    </Field>
  );
}
