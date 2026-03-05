import { it, expect, describe, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Product } from "./Product";

// Mock axios so no real API calls happen
vi.mock("axios");

describe("Product component", () => {
  let product;
  let loadCart;

  beforeEach(() => {
    // Clear mock history before each test
    vi.clearAllMocks();

    // Sample product used in tests
    product = {
      id: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
      image: "images/products/athletic-cotton-socks-6-pairs.jpg",
      name: "Black and Gray Athletic Cotton Socks - 6 Pairs",
      rating: {
        stars: 4.5,
        count: 87,
      },
      priceCents: 1090,
      keywords: ["socks", "sports", "apparel"],
    };

    // Mock function for reloading the cart
    loadCart = vi.fn();
  });

  it("displays the product details correctly", () => {
    // Render the component before testing anything
    render(<Product product={product} loadCart={loadCart} />);

    // ❌ Previously expect() had multiple arguments (invalid)
    // ✅ Each element must be asserted separately

    expect(
      screen.getByText("Black and Gray Athletic Cotton Socks - 6 Pairs")
    ).toBeInTheDocument();

    expect(screen.getByText("87")).toBeInTheDocument();

    expect(screen.getByText("$10.90")).toBeInTheDocument();

    expect(screen.getByTestId("product-image")).toBeInTheDocument();

    // Check image source
    expect(screen.getByTestId("product-image")).toHaveAttribute(
      "src",
      "images/products/athletic-cotton-socks-6-pairs.jpg"
    );

    // Check rating stars image source
    expect(
      screen.getByTestId("product-rating-stars-image")
    ).toHaveAttribute("src", "images/ratings/rating-45.png");
  });

  it("adds a product to the cart", async () => {
    // ❗ IMPORTANT FIX:
    // The component must be rendered in THIS test too.
    // Each test runs independently.
    render(<Product product={product} loadCart={loadCart} />);

    const user = userEvent.setup();

    // Find the Add to Cart button
    const addToCartButton = screen.getByTestId("add-to-cart-button");

    // Simulate user clicking the button
    await user.click(addToCartButton);

    // Verify API call was made with correct data
    expect(axios.post).toHaveBeenCalledWith("/api/cart-items", {
      productId: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
      quantity: 1,
    });

    // Verify cart reload function was called
    expect(loadCart).toHaveBeenCalled();
  });
});
