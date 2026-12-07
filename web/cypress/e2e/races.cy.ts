describe("race picker", () => {
  it("lists cached races and opens a replay", () => {
    cy.login("Viewer");
    cy.visit("/");
    cy.contains("h1", "See the race the way the strategists did.");
    cy.get("[data-cy=race-card]").should("have.length.at.least", 1);
    cy.checkA11yStrict();
    cy.contains("[data-cy=race-card]", "Abu Dhabi Grand Prix").click();
    cy.location("pathname").should("eq", "/race/9839");
    cy.contains("h1", "Abu Dhabi Grand Prix");
  });

  it("shows the podium from the snapshot on each card", () => {
    cy.login("Viewer");
    cy.visit("/");
    cy.contains("[data-cy=race-card]", "British Grand Prix").within(() => {
      cy.get("[data-cy=podium] li").should("have.length", 3);
      cy.get("[data-cy=podium] li").eq(0).should("contain", "Lando Norris");
      cy.get("[data-cy=podium] li").eq(2).should("contain", "Nico Hulkenberg").and("contain", "▲16");
    });
  });
});
