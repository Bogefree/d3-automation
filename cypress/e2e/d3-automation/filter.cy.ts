/// <reference types="cypress" />

describe("filter test cases", () => {
  const SEL = {
    COOKIE_BANNER_ACCEPT:
      "div[aria-label='Cookie Consent Banner'] .osano-cm-accept-all",
    ITEM_TITLE: "[data-testid='virtuoso-item-list'] div[title]",
    ITEM_LIST: "[data-testid='virtuoso-item-list']",
    RADIO_GROUP: "[role='radiogroup']",
    FILTER_TOGGLE: "[data-test-id='traits-filter']",
    FILTER_GROUP_STATUS: "[data-testid='filter-group-status']",
    NO_ITEMS_FOUND: "#firstTip .text",
  };

  beforeEach(() => {
    cy.visit("/collections/polygon/0xa9a6a3626993d487d2dbda3173cf58ca1a9d9e9f");
    cy.acceptCookieBanner();
  });

  describe("Filter Panel)", () => {
    it("FTC-01 Verify Filter Toggle Functionality", () => {
      // Open filter menu
      cy.get(SEL.FILTER_TOGGLE).click();
      // Filter menu is displayed
      cy.get("h4").contains("Filters").should("be.visible");
      // Verify visibility of default filter groups (Status, Marketplaces, Price, Rarity, Traits)
      cy.get("button").contains("Status").should("be.visible");
      cy.get("button").contains("Marketplaces").should("be.visible");
      cy.get("button").contains("Price").should("be.visible");
      cy.get("button").contains("Rarity").should("be.visible");
      cy.get("button").contains("Traits").should("be.visible");
    });
  });

  describe("Status Filter", () => {
    it("FTC-02 Test Status Filter With Dataset", () => {
      // Intercept the filter API call
      cy.intercept("GET", "**/v4/assets?**").as("filterResults");

      // Open filter menu
      cy.get(SEL.FILTER_TOGGLE).click();
      // Filter menu is displayed
      cy.get("h4").contains("Filters").should("be.visible");
      // Expand filter group "Status"
      cy.get("button").contains("Traits").click();
      cy.get("button").contains("Status").click();

      // "Show all" and "Buy now" buttons are visible
      cy.get(SEL.RADIO_GROUP).contains("Show all").should("be.visible");
      cy.get(SEL.RADIO_GROUP).contains("Buy now").should("be.visible");
      // Sort by Rare to Common
      cy.changeFilter("Rare to Common");

      // Confirm at least one unlisted item before applying filters
      cy.get(SEL.ITEM_LIST)
        .contains(".text-secondary", "Unlisted")
        .should("be.visible");

      // Select filter "Buy now"
      cy.get(SEL.RADIO_GROUP).contains("Buy now").click();
      // Wait for filter results
      cy.wait("@filterResults");

      // Radio button displayed as selected
      cy.contains("span", "Buy now")
        .closest(".mantine-Radio-root")
        .should("have.attr", "data-checked", "true");

      // Wait for skeletons to be gone and actual prices visible
      cy.wait(1000); // This could be improved to wait for the skeleton to disappear

      cy.get(SEL.ITEM_LIST).each(($card) => {
        cy.wrap($card)
          .find(".font-semibold > span.text")
          .should("be.visible")
          .and("not.be.empty") // Chainable assertion
          .invoke("text")
          .then((priceText) => {
            // Additional validation - ensure it's numeric format
            expect(priceText.trim()).to.match(/[\d.]+/);
          });
      });

      // Verify the page URL contains 'status="buy_now"'
      cy.url().should("include", "status");
      cy.url().should("include", "buy_now");
    });

    it("FTC-03 Test Status Filter Without Dataset", () => {
      // Intercept the filter API call with no results
      cy.intercept("GET", "**/v4/assets?**", {
        statusCode: 200,
        body: { data: [], total: 0 },
      }).as("filterResults");

      // Open filter menu
      cy.get(SEL.FILTER_TOGGLE).click();
      // Filter menu is displayed
      cy.get("h4").contains("Filters").should("be.visible");
      // Close filter group "Traits" to improve performance
      cy.get("button").contains("Traits").click();
      cy.get("button").contains("Status").click();

      // "Show all" and "Buy now" buttons are visible
      cy.get(SEL.RADIO_GROUP).contains("Show all").should("be.visible");
      cy.get(SEL.RADIO_GROUP).contains("Buy now").should("be.visible");

      // Confirm at least one unlisted item before applying filters
      cy.get(SEL.ITEM_LIST).children().should("have.length.at.least", 5); // Ensure there are enough items to filter

      // Select filter "Buy now"
      cy.get(SEL.RADIO_GROUP).contains("Buy now").click();
      // Wait for filter results
      cy.wait("@filterResults");

      // Radio button displayed as selected
      cy.contains("span", "Buy now")
        .closest(".mantine-Radio-root")
        .should("have.attr", "data-checked", "true");

      // Wait for skeletons to be gone and actual prices visible
      cy.wait(1000); // This could be improved to wait for the skeleton to disappear

      cy.get("[id='firstTip']").contains("No listings found");
    });
  });

  describe("Marketplace Filter", () => {
    it("FTC-04 Verify Marketplace Filter Functionality With Listings", () => {
      // Intercept the filter API call
      cy.intercept("GET", "**/v4/assets?**").as("filterResults");

      // Open filter menu
      cy.get(SEL.FILTER_TOGGLE).click();
      // Filter menu is displayed
      cy.get("h4").contains("Filters").should("be.visible");
      // Close filter group "Traits" to improve performance
      cy.get("button").contains("Traits").click();
      cy.get("button").contains("Marketplaces").click();
      // List of supported marketplaces is visible
      cy.get("[aria-labelledby*='marketplaces']").within(() => {
        cy.contains("Magic Eden").should("be.visible");
        cy.contains("OpenSea").should("be.visible");
      });
      // Select "Magic Eden" marketplace
      cy.get("input[value='magicEden']").click({ force: true });
      // Wait for filter results
      cy.wait("@filterResults");
      // Checkbox displayed as selected
      cy.get("input[value='magicEden']").should("be.checked");
      // Wait for skeletons to be gone and actual items visible
      cy.wait(1000);
      // Verify displayed listings - Only items listed on Magic Eden
      // NOTE: Didn't find a reliable way to verify marketplace per item in the UI or API response
      cy.get(SEL.ITEM_LIST).children().should("have.length.at.least", 1);

      // Verify the page URL contains marketplaces parameter with magicEden
      cy.url().should("include", "marketplaces");
      cy.url().should("include", "magicEden");
    });
  });
});
