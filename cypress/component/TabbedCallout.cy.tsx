import Content from "components/content/Content"

describe("Tabbed Markdown callouts", () => {
  it("renders the tabs in order and lets a reader switch panels using the keyboard", () => {
    cy.mount(
      <Content
        markdown={`::::tabbed{title="Installation"}
:::tab{title="Linux"}
Use **apt** to install the package.
:::

:::tab{title="macOS"}
Use \`brew\` to install the package.
:::
::::
`}
      />
    )

    cy.contains('[role="tabpanel"]:visible strong', "apt")
    cy.get('[role="tablist"][aria-label="Installation"]').within(() => {
      cy.contains('button[role="tab"]', /^Linux$/)
        .should("have.attr", "aria-selected", "true")
        .and("have.attr", "tabindex", "0")
        .focus()
      cy.press(Cypress.Keyboard.Keys.RIGHT)
      cy.contains('button[role="tab"]', /^macOS$/).should("be.focused")
    })

    cy.contains('button[role="tab"]', /^macOS$/).should("have.attr", "aria-selected", "true")
    cy.contains('[role="tabpanel"]:visible code', "brew")
    cy.contains('[role="tabpanel"]', "Use apt").should("not.be.visible")

    cy.contains('button[role="tab"]', /^Linux$/)
      .click()
      .should("have.attr", "aria-selected", "true")
    cy.contains('[role="tabpanel"]:visible strong', "apt")
  })

  it("keeps ordinary Markdown readable inside an incomplete tab group", () => {
    cy.mount(
      <Content
        markdown={`:::tabbed
Install the package before starting.
:::
`}
      />
    )

    cy.contains("Install the package before starting.").should("be.visible")
    cy.get('[role="tablist"]').should("not.exist")
  })
})
