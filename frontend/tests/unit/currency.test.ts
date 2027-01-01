import { expect, test } from "bun:test";
import { formatCurrency } from "../../lib/utils";

test("formats register amounts using the selected currency", () => {
  expect(formatCurrency(94.5, "INR")).toBe("₹94.50");
  expect(formatCurrency(123456.5, "INR")).toBe("₹1,23,456.50");
  expect(formatCurrency(94.5, "USD")).toBe("$94.50");
});
