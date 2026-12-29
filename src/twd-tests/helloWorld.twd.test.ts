import { twd, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";

describe("Hello World Page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  it("should display the welcome title and counter button", async () => {
    await twd.visit("/");

    twd.should(await screenDom.findByRole("heading", { name: "Welcome to TWD" }), "be.visible");

    const counterButton = screenDom.getByRole("button", { name: "Count is 0" });
    await userEvent.click(counterButton);
    twd.should(counterButton, "have.text", "Count is 1");

    await userEvent.click(counterButton);
    twd.should(counterButton, "have.text", "Count is 2");
  });

  it("should open the todos from the navigation", async () => {
    await twd.mockRequest("getTodoList", {
      method: "GET",
      url: "/api/todos",
      response: [],
      status: 200,
    });
    await twd.visit("/");
    await userEvent.click(await screenDom.findByRole("link", { name: "Todos" }));

    twd.should(await screenDom.findByRole("heading", { name: "Todo List" }), "be.visible");
    twd.should(screenDom.getByRole("link", { name: "Todos" }), "have.attr", "aria-current", "page");
  });
});
