import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Cart } from "../Cart";

jest.mock("react-router-dom", () => ({
  useHistory: () => ({ push: jest.fn() }),
}));
jest.mock("../../../services/cartService", () => ({
  cartService: { removeProductFromCart: jest.fn(() => Promise.resolve([])) },
}));
jest.mock("../../../services/event-bus", () => ({
  eventBus: { dispatch: jest.fn() },
}));

const order = {
  _id: "o1",
  sizeToOrder: 500,
  priceToShow: 40,
  product: { displayName: "קובה", Price: { priceType: "weight" } },
};

const setup = (cart = [order]) => {
  const anchorEl = document.createElement("button");
  document.body.appendChild(anchorEl);
  const setAnchorEl = jest.fn();
  const utils = render(
    <ThemeProvider theme={createTheme()}>
      <Cart
        cart={cart}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        setCart={jest.fn()}
        setIsOpenMenu={jest.fn()}
      />
    </ThemeProvider>,
  );
  return { setAnchorEl, ...utils };
};

test('the cart paper is a modal dialog named "העגלה"', () => {
  setup();
  const dialog = screen.getByRole("dialog", { name: "העגלה" });
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  expect(dialog.className).toMatch(/paper/);
});

test("the title is an h2 heading", () => {
  setup();
  expect(screen.getByRole("heading", { level: 2, name: "העגלה" })).toBeTruthy();
});

test("the list has role presentation, not menu", () => {
  const { baseElement } = setup();
  expect(baseElement.querySelector('ul[role="presentation"]')).toBeTruthy();
  expect(baseElement.querySelector('[role="menu"]')).toBeNull();
});

test("Tab inside the cart does not close it", () => {
  const { setAnchorEl } = setup();
  fireEvent.keyDown(screen.getByRole("button", { name: "סגירת העגלה" }), {
    key: "Tab",
  });
  expect(setAnchorEl).not.toHaveBeenCalled();
});

test("empty cart shows the empty message inside the dialog", () => {
  setup([]);
  const dialog = screen.getByRole("dialog", { name: "העגלה" });
  expect(dialog.textContent).toContain("אין מוצרים בעגלה");
});
