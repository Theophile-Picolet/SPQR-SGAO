import { ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";
import Field, { type FieldProps } from "@/components/Field";
import { classNames } from "@/helpers/classNames";

export type SelectFieldProps = FieldProps &
  ComponentPropsWithoutRef<"select"> & {
    // Text of the empty choice ("Sélectionner..."), shown first; no empty choice when not set
    placeholder?: string;
  };

// Native list (keyboard, mobile pickers and screen readers for free), restyled; the options are the children.
export default function SelectField({
  label,
  error,
  placeholder,
  className,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <Field label={label} error={error} id={props.id} required={props.required}>
      {(control) => (
        <div className="field__select">
          <select
            className={classNames(
              "field__control",
              "field__control--select",
              className,
            )}
            {...props}
            {...control}
          >
            {placeholder !== undefined && (
              <option value="">{placeholder}</option>
            )}
            {children}
          </select>
          <ChevronDown aria-hidden="true" className="field__chevron" />
        </div>
      )}
    </Field>
  );
}
