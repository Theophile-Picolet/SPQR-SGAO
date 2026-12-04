import TextField, { type TextFieldProps } from "@/components/TextField";

// Native date picker: the value is "YYYY-MM-DD" whatever the display language of the browser.
export default function DateField(props: Omit<TextFieldProps, "type">) {
  return <TextField {...props} type="date" />;
}
