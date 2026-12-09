describe("pit stop board", () => {
  beforeEach(() => {
    cy.login("Viewer");
    cy.visit("/race/9839");
    cy.get("[data-cy=leaderboard-row]").should("have.length", 20);
  });

  it("hides stops until the replay reaches them, then jumps to one", () => {
    cy.contains("#pit-stops-title", "Pit stops");
    cy.contains("No pit stops yet.");
    cy.get("[data-cy=pit-stops-whole-race]").click().should("have.attr", "aria-pressed", "true");
    cy.get("[data-cy=pit-stop-row]").should("have.length", 27).first().should("contain", "LEC").and("contain", "2.0 s");
    cy.get("[data-cy=quickest-crew]").should("contain", "Ferrari");
    cy.checkA11yStrict();
    cy.get("[data-cy=pit-stop-row]").first().click();
    cy.get("[data-cy=scrubber]").should("have.attr", "aria-valuetext").and("contain", "58:44");
    cy.get("[data-cy=leaderboard-row][aria-pressed=true]").should("have.length", 1).and("contain", "LEC");
  });

  it("reveals stops as the replay passes them", () => {
    cy.get("[data-cy=scrubber]").then(($el) => {
      const input = $el[0] as HTMLInputElement;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(input, "1500000");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    cy.get("[data-cy=pit-stop-row]").should("have.length", 12);
  });
});
