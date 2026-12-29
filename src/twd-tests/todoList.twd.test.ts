import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import todoListMock from "./mocks/todoList.json";

const mockTodoList = (response: unknown, status = 200) =>
  twd.mockRequest("getTodoList", {
    method: "GET",
    url: "/api/todos",
    response,
    status,
  });

describe("Todo List Page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  it("should display the todo list", async () => {
    await mockTodoList(todoListMock);
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
    twd.should(await screenDom.findByRole("heading", { name: "Build Todo App" }), "be.visible");
    twd.should(
      screenDom.getByText("Understand how to use TWD for testing web applications"),
      "be.visible",
    );
    twd.should(screenDom.getByText("Date: 2024-12-20"), "be.visible");
    twd.should(screenDom.getByText("Date: 2024-12-25"), "be.visible");
  });

  it("should create a todo", async () => {
    await mockTodoList([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: "/api/todos",
      response: todoListMock[0],
      status: 201,
    });
    await twd.visit("/todos");
    twd.should(await screenDom.findByText("No todos yet. Create one above!"), "be.visible");

    await userEvent.type(screenDom.getByLabelText("Title"), "Learn TWD");
    await userEvent.type(
      screenDom.getByLabelText("Description"),
      "Understand how to use TWD for testing web applications",
    );
    await userEvent.type(screenDom.getByLabelText("Date"), "2024-12-20");

    // React Router runs the loader again after the action: mock the new list first.
    await mockTodoList([todoListMock[0]]);
    await userEvent.click(screenDom.getByRole("button", { name: "Create Todo" }));

    const rule = await twd.waitForRequest("createTodo");
    expect(rule.request).to.deep.equal({
      title: "Learn TWD",
      description: "Understand how to use TWD for testing web applications",
      date: "2024-12-20",
    });
    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
    twd.should(screenDom.getByLabelText("Title"), "have.value", "");
  });

  it("should delete a todo", async () => {
    await mockTodoList(todoListMock);
    await twd.mockRequest("deleteTodo", {
      method: "DELETE",
      url: "/api/todos/1",
      response: {},
      status: 200,
    });
    await twd.visit("/todos");
    const deleteButton = await screenDom.findByRole("button", { name: "Delete Learn TWD" });

    await mockTodoList([todoListMock[1]]);
    await userEvent.click(deleteButton);

    await twd.waitForRequest("deleteTodo");
    await twd.waitFor(() =>
      expect(screenDom.queryByRole("heading", { name: "Learn TWD" })).to.equal(null),
    );
    twd.should(screenDom.getByRole("heading", { name: "Build Todo App" }), "be.visible");
  });

  it("should keep the form when the todo cannot be created", async () => {
    await mockTodoList([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: "/api/todos",
      response: {},
      status: 500,
    });
    await twd.visit("/todos");

    await userEvent.type(await screenDom.findByLabelText("Title"), "Learn TWD");
    await userEvent.type(screenDom.getByLabelText("Description"), "Try the error path");
    await userEvent.type(screenDom.getByLabelText("Date"), "2024-12-20");
    await userEvent.click(screenDom.getByRole("button", { name: "Create Todo" }));

    twd.should(
      await screenDom.findByRole("alert"),
      "have.text",
      "The todo could not be created. Try again.",
    );
    twd.should(screenDom.getByLabelText("Title"), "have.value", "Learn TWD");
  });

  it("should load the list again after an error", async () => {
    await mockTodoList({}, 500);
    await twd.visit("/todos");
    twd.should(
      await screenDom.findByRole("alert"),
      "have.text",
      "The todos could not be loaded.",
    );

    await mockTodoList(todoListMock);
    await userEvent.click(screenDom.getByRole("button", { name: "Try again" }));

    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
  });
});
