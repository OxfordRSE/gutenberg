import React, { useEffect, useState } from "react"
import { Control, Controller, FieldPath, FieldValues, useFormState } from "react-hook-form"
import { Label, Textarea as FlowbiteTextarea } from "flowbite-react"
import { useAtom } from "jotai"
import { textAreaValue } from "components/content/Comment"
import { text } from "stream/consumers"

type Props<T extends FieldValues> = {
  label?: string
  name: FieldPath<T>
  control: Control<T>
  rows?: number
  rules?: Object
}

function Textarea<T extends FieldValues>({ label, name, control, rows, rules }: Props<T>): React.ReactElement {
  const [textareaValue, setTextareaValue] = useAtom(textAreaValue)

  return (
    <div>
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field: { onChange, onBlur, value }, fieldState: { error, isDirty, isTouched } }) => {
          // Call the onValueChange callback whenever the value changes
          if (value !== textareaValue && textareaValue !== "") {
            setTextareaValue(value)
          }
          return (
            <>
              <div className="mb-1 block">
                <Label
                  htmlFor={name}
                  value={!error ? label : error?.message || (error?.type === "required" ? "Required" : "")}
                  className={error ? "text-red-600 dark:text-red-400" : undefined}
                />
              </div>
              <FlowbiteTextarea
                name={name}
                id={name}
                rows={rows}
                value={value === undefined || value === null ? "" : value}
                onChange={onChange}
                onBlur={onBlur}
              />
            </>
          )
        }}
      />
    </div>
  )
}

export default Textarea
