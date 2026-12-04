describe("event group material order", () => {
  let eventId

  beforeEach(() => {
    eventId = undefined
    cy.login({ name: "admin", email: "admin@localhost" })
  })

  afterEach(() => {
    if (eventId) cy.request("DELETE", "/api/event/" + eventId)
  })

  it("displays material links in the saved lesson order", () => {
    const material = "HPCu.software_architecture_and_design.procedural."
    const items = [
      { order: 2, section: material + "containers_cpp" },
      { order: 1, section: material + "containers_python" },
    ]

    cy.request("POST", "/api/event", { name: "Material order", startAt: "2026-04-01T09:00:00.000Z" }).then(
      ({ body }) => {
        eventId = body.event.id

        cy.request("PUT", "/api/event/" + eventId, {
          event: {
            ...body.event,
            UserOnEvent: [],
            EventGroup: [
              {
                name: "Lessons",
                start: "2026-04-01T09:00:00.000Z",
                end: "2026-04-01T10:00:00.000Z",
                EventItem: items,
              },
            ],
          },
        }).then(({ body }) => {
          const [group] = body.event.EventGroup
          cy.visit("/event/" + eventId + "/" + group.id)
          cy.contains("p", /^Material$/)
            .next("ul")
            .find("a")
            .should(($links) => {
              const sections = Array.from($links, (link) => link.getAttribute("href").split("/").at(-1))
              expect(sections).to.deep.equal(["containers_python", "containers_cpp"])
            })

          cy.request("PUT", "/api/eventGroup/" + group.id, {
            eventGroup: { ...group, EventItem: items },
          }).then(({ body }) => {
            expect(body.eventGroup.EventItem.map((item) => item.order)).to.deep.equal([1, 2])
          })
        })
      }
    )
  })
})
