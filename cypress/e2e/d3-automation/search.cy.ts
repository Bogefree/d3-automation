/// <reference types="cypress" />

describe("search test cases", () => {
  const SEL = {
    ITEM_TITLE: "[data-testid='virtuoso-item-list'] div[title]",
    SEARCH_INPUT: 'input[placeholder="Search items"]',
  };

  beforeEach(() => {
    cy.visit("/collections/polygon/0xa9a6a3626993d487d2dbda3173cf58ca1a9d9e9f");
    // NOTE: Cookie banner check for visibility is inconsistent, so we're skipping it for now as it does not impact test validity.
    // cy.get('div[aria-label="Cookie Consent Banner"]').then(($banner) => {
    //   if ($banner.is(":visible")) {
    //     cy.get(
    //       'div[aria-label="Cookie Consent Banner"] .osano-cm-accept-all'
    //     ).click();
    //   } else {
    //     cy.log("Cookie banner not visible");
    //   }
    // });
  });

  it("STC-01	Search For Full Name", () => {
    //Check that there are at least 10 items in the list
    cy.get(SEL.ITEM_TITLE).should("have.length.at.least", 10);
    // Intercept the search API call BEFORE typing
    cy.intercept("GET", "**/v4/assets?**").as("searchResults");

    cy.get(SEL.ITEM_TITLE)
      .first()
      .should("exist")
      .invoke("attr", "title")
      .then((title) => {
        cy.get(SEL.SEARCH_INPUT).type(title);
        // Wait for the search results API call to complete
        cy.wait("@searchResults");
        // Verify that only one item is displayed and that it has the searched title
        cy.get(SEL.ITEM_TITLE)
          .should("have.length", 1)
          .should("have.attr", "title", title);
        // Check URL for searched name
        cy.url().should("include", encodeURIComponent(title));
      });
  });

  it("STC-02	Search For Partial Name", () => {
    //Check that there are at least 10 items in the list
    cy.get(SEL.ITEM_TITLE).should("have.length.at.least", 10);

    // Intercept the search API call BEFORE typing
    cy.intercept("GET", "**/v4/assets?**").as("searchResults");

    cy.get(SEL.ITEM_TITLE)
      .first()
      .should("exist")
      .invoke("attr", "title")
      .then((title) => {
        // Extract partial name (first 4 characters)
        const partialName = title.substring(0, 4);
        cy.log(partialName); // Log the partial name for debugging

        cy.get(SEL.SEARCH_INPUT).type(partialName);
        // Wait for the search results API call to complete
        cy.wait("@searchResults");
        // Verify that all items contain the partial name in their title
        cy.get(SEL.ITEM_TITLE).each(($item) => {
          cy.wrap($item)
            .invoke("attr", "title")
            .then((itemTitle) => {
              expect(itemTitle).to.include(partialName);
            });
        });
        // Check URL for searched name
        cy.url().should("include", encodeURIComponent(partialName));
      });
  });

  it("STC-03 Test Case Insensitivity", () => {
    // Check that there are at least 10 items in the list
    cy.get(SEL.ITEM_TITLE).should("have.length.at.least", 10);

    // Intercept the search API call BEFORE typing
    cy.intercept("GET", "**/v4/assets?**").as("searchResults");

    // Retrieve name of an item in list
    cy.get(SEL.ITEM_TITLE)
      .first()
      .should("exist")
      .invoke("attr", "title")
      .then((title) => {
        // Convert to uppercase to test case insensitivity
        const searchTerm = title.toUpperCase();
        cy.log(`Original: ${title}, Search term: ${searchTerm}`);

        // Fill "Search items" field with uppercase version
        cy.get(SEL.SEARCH_INPUT).type(searchTerm);

        // Wait for the search results API call to complete
        cy.wait("@searchResults");

        // Verify visibility in list - items should still appear despite case difference
        cy.get(SEL.ITEM_TITLE)
          .should("have.length.at.least", 1)
          .first()
          .should("be.visible");

        // Check URL for searched name
        cy.url().should("include", encodeURIComponent(searchTerm));
      });
  });
});
