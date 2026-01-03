/// <reference types="cypress" />

describe("add to cart test cases", () => {
  const SEL = {
    CART_BUTTON: "[data-test-id='cart-icon']",
    CART_COUNTER_BADGE: "h3 > div", // Sibling div to "Cart" text, would need a more specific selector
    CART_TOTAL_PRICE: "[data-test-id='total']",
    CART_CONTAINER: "[data-test-id='cart-container']", // Only visible when items are in cart
    CART_CLOSE_BUTTON: "[data-test-id='close-cart']",
    ITEM_IMAGE: "[data-test-id='nft-media-v2']",
    ITEM_PRICE: ".font-semibold > span.text", // Would need a more specific selector
  };

  beforeEach(() => {
    cy.visit("/collections/polygon/0xa9a6a3626993d487d2dbda3173cf58ca1a9d9e9f");
    cy.acceptCookieBanner();
  });

  describe("Cart Panel", () => {
    it("ATCTC-01 Verify Cart Button Functionality", () => {
      // Verify cart window is hidden by default
      cy.get(SEL.CART_CLOSE_BUTTON).should("not.exist");

      // Click the cart button
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is displayed
      cy.get(SEL.CART_CLOSE_BUTTON).should("be.visible");

      // Verify current cart state - displays "No items added to cart"
      cy.get("[role='dialog']")
        .contains("No items added to cart")
        .should("be.visible");

      // Cart counter badge hidden (no items)
      cy.contains("span", "Cart")
        .siblings("div.rounded-full")
        .should("not.exist");

      // Verify total cart price is "0"
      cy.get(SEL.CART_TOTAL_PRICE).should("contain", "0");

      // Click cart button again
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is hidden again
      cy.get(SEL.CART_CLOSE_BUTTON).should("not.be.visible");
    });
  });

  describe("Add To Cart Functionality", () => {
    it("ATCTC-02 Add Single Item To Cart", () => {
      // Wait for items to load
      cy.get(SEL.ITEM_IMAGE).should("have.length.at.least", 1);
      // "Add To Cart" button exists
      cy.get(SEL.ITEM_IMAGE)
        .first()
        .parent()
        .find("button")
        .should("exist")
        .as("addToCartButton");

      // Get the item price before adding to cart
      cy.get("[data-index]")
        .find(SEL.ITEM_PRICE)
        .first()
        .invoke("text")
        .as("itemPrice");

      // Click "Add To Cart" button
      cy.get("@addToCartButton").click();

      // Click cart button
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is displayed
      cy.get(SEL.CART_CONTAINER).should("be.visible");

      // Verify current cart state - contains the item that was added
      cy.get(SEL.CART_CONTAINER).children().should("have.length", 1);

      // Cart counter badge shows "1"
      cy.get(SEL.CART_COUNTER_BADGE).should("contain", "1");

      // Verify total cart price is identical with the single item in the cart
      cy.get("@itemPrice").then((itemPrice) => {
        cy.get(SEL.CART_TOTAL_PRICE)
          .invoke("text")
          .then((cartTotalText) => {
            const itemPriceNum = parseFloat(itemPrice as unknown as string);
            const cartTotalNum = parseFloat(cartTotalText.trim());
            expect(cartTotalNum).to.be.equal(itemPriceNum);
          });
      });

      // Click cart button again
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is hidden again
      cy.get(SEL.CART_CONTAINER).should("not.be.visible");
    });

    it("ATCTC-03 Verify Adding Multiple Items And Total Price Calculation", () => {
      // Wait for items to load
      cy.get(SEL.ITEM_IMAGE).children().should("have.length.at.least", 1);

      // Store prices for verification
      let itemAPrice = 0;
      let itemBPrice = 0;

      // "Add To Cart" button exists for item A
      cy.get(SEL.ITEM_IMAGE)
        .eq(0)
        .parent()
        .find("button")
        .should("exist")
        .as("addToCartButtonA");

      // Get first item price and add to cart (Item A)
      cy.get("[data-index='1']")
        .find(SEL.ITEM_PRICE)
        .invoke("text")
        .then((priceText) => {
          itemAPrice = parseFloat(priceText.trim());
        });

      // Click "Add To Cart" button for Item A
      cy.get("@addToCartButtonA").click();

      // "Add To Cart" button exists for item B
      cy.get(SEL.ITEM_IMAGE)
        .eq(1)
        .parent()
        .find("button")
        .should("exist")
        .as("addToCartButtonB");

      // Get second item price (Item B)
      cy.get("[data-index='2']")
        .find(SEL.ITEM_PRICE)
        .invoke("text")
        .then((priceText) => {
          itemBPrice = parseFloat(priceText.trim());
        });

      // Click "Add To Cart" button for Item B
      cy.get("@addToCartButtonB").click();

      // Click cart button
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is displayed
      cy.get(SEL.CART_CONTAINER).should("be.visible");

      // Verify cart items - Cart list displays both Item A and Item B
      cy.get(SEL.CART_CONTAINER).children().should("have.length", 2);

      // Cart counter badge shows "2"
      cy.get(SEL.CART_COUNTER_BADGE).should("contain", "2");

      // Needs improvement: Higher prices are not correctly displayed in UI
      // Verify total cart price - Total price matches the sum of Item A + Item B
      cy.get(SEL.CART_TOTAL_PRICE)
        .invoke("text")
        .then((totalText) => {
          const totalPrice = parseFloat(totalText.trim());
          const expectedTotal = itemAPrice + itemBPrice;
          expect(totalPrice).to.be.equal(expectedTotal);
        });

      // Click cart button again
      cy.get(SEL.CART_BUTTON).click();

      // Cart window is hidden again
      cy.get(SEL.CART_CONTAINER).should("not.be.visible");
    });
  });
});
