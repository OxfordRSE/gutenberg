import Content from "components/content/Content"

describe("<Content /> display maths", () => {
  it("scrolls a wide equation inside a solution panel", () => {
    cy.viewport(1024, 768)
    const terms = Array.from({ length: 20 }, (_, i) => `x_{${i + 1}}^2`).join(" + ")
    cy.mount(<Content markdown={`:::solution\n\n$$\n${terms}\n$$\n\n:::`} />)

    cy.findByRole("button", { name: "Solution" }).click()
    cy.findByRole("region", { name: "Solution" })
      .find(".katex-display")
      .scrollTo("right")
      .should(($equation) => {
        const equation = $equation[0]
        expect(equation.scrollLeft).to.be.greaterThan(0)
        expect(equation.scrollLeft + equation.clientWidth).to.be.closeTo(equation.scrollWidth, 1)
      })
  })
})
