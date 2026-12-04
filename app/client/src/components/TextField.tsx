import type { ComponentPropsWithoutRef } from "react";
import Field, { type FieldProps } from "@/components/Field";
import { classNames } from "@/helpers/classNames";

export type TextFieldProps = FieldProps &
  Omit<ComponentPropsWithoutRef<"input">, "type"> & {
    type?: "text" | "email" | "password" | "number" | "tel" | "search" | "date";
  };

export default function TextField({
  label,
  error,
  type = "text",
  className,
  ...props
}: TextFieldProps) {
  return (
    <Field label={label} error={error} id={props.id} required={props.required}>
      {(control) => (
        <input
          type={type}
          className={classNames("field__control", className)}
          {...props}
          {...control}
        />
      )}
    </Field>
  );
}
