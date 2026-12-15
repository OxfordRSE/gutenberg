import React from "react"
import { useForm } from "react-hook-form"
import DateTimeField from "components/forms/DateTimeField"

function ScheduleField() {
  const { control } = useForm({ defaultValues: { start: new Date(2026, 3, 1, 9, 7) } })
  return <DateTimeField label="Start" name="start" control={control} />
}

describe("<DateTimeField />", () => {
  it("offers quarter-hour options and keeps an existing custom time until changed", () => {
    cy.mount(<ScheduleField />)

    cy.get('input[name="start"]').should("have.value", "2026-04-01 09:07")
    cy.get('button[aria-label^="Choose date"]').click()

    cy.get('[role="option"][aria-label$=" minutes"]').should(($options) => {
      const labels = Array.from($options, (option) => option.getAttribute("aria-label"))
      expect(labels).to.deep.equal(["0 minutes", "15 minutes", "30 minutes", "45 minutes"])
    })
    cy.get('[role="option"][aria-label="15 minutes"]').click()
    cy.get('input[name="start"]').should("have.value", "2026-04-01 09:15")
  })

  it("accepts an exact minute from the keyboard", () => {
    cy.mount(<ScheduleField />)

    cy.get('input[name="start"]').type("{selectall}{leftarrow}{rightarrow}{rightarrow}{rightarrow}{rightarrow}08")
    cy.get('input[name="start"]').should("have.value", "2026-04-01 09:08")
  })
})
