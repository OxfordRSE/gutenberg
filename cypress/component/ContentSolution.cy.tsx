import Content from "components/content/Content"

describe("solution directives", () => {
  it("uses the supplied title and defaults to Solution for missing or blank titles", () => {
    const markdown = `:::solution{title="Transcript"}
Transcript text.
:::

:::solution
Default solution text.
:::

:::solution{title=" "}
Blank title solution text.
:::`

    cy.mount(<Content markdown={markdown} />)

    cy.get("button[aria-controls]").should((buttons) => {
      expect(buttons.toArray().map((button) => button.textContent)).to.deep.equal([
        "Transcript",
        "Solution",
        "Solution",
      ])
    })
    cy.contains("button", "Transcript").click().should("have.attr", "aria-expanded", "true")
  })
})
