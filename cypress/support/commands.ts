// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

declare namespace Cypress {
  interface Chainable {
    changeFilter(filter: string): Chainable<void>;
    acceptCookieBanner(): Chainable<void>;
  }
}

// Add a custom command to change the filter in list view
Cypress.Commands.add("changeFilter", (filter) => {
  cy.get('[data-test-id="sort-by"]').click();
  cy.contains('div[role="option"]', filter).click();
  cy.get('[data-test-id="sort-by"]').should("have.attr", "value", filter);
});

Cypress.Commands.add("acceptCookieBanner", () => {
  cy.get('div[aria-label="Cookie Consent Banner"]')
    .find(".osano-cm-accept-all")
    .click();
});
