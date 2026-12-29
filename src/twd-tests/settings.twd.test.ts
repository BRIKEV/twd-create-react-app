import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import settingsMock from "./mocks/settings.json";

const mockSettings = (response: unknown = settingsMock, status = 200) =>
  twd.mockRequest("getSettings", {
    method: "GET",
    url: "/api/settings",
    response,
    status,
  });

const mockSave = (response: unknown, status = 200) =>
  twd.mockRequest("saveSettings", {
    method: "PATCH",
    url: "/api/settings",
    response,
    status,
  });

const openTab = (name: RegExp) => userEvent.click(screenDom.getByRole("tab", { name }));
const saveChanges = async () =>
  userEvent.click(await screenDom.findByRole("button", { name: "Save changes" }));

describe("Settings Page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  it("should save the changes of two tabs together", async () => {
    await mockSettings();
    await twd.visit("/settings");

    const name = await screenDom.findByLabelText("Name");
    await userEvent.clear(name);
    await userEvent.type(name, "Grace Hopper");
    await openTab(/Notifications/);
    await userEvent.click(screenDom.getByRole("switch", { name: "Weekly digest" }));
    await userEvent.click(await screenDom.findByRole("radio", { name: "Friday" }));

    twd.should(
      screenDom.getByRole("status"),
      "have.text",
      "Unsaved changes in Profile and Notifications",
    );

    const changes = {
      profile: { ...settingsMock.profile, name: "Grace Hopper" },
      notifications: { ...settingsMock.notifications, weeklyDigest: true, digestDay: "friday" },
    };
    // React Router runs the loader again after the action: mock the new settings first.
    await mockSettings({ ...settingsMock, ...changes });
    await mockSave({ ...settingsMock, ...changes });
    await saveChanges();

    // Preferences was not edited, so it is not sent.
    const rule = await twd.waitForRequest("saveSettings");
    expect(rule.request).to.deep.equal(changes);
    twd.should(await screenDom.findByText("All changes saved"), "be.visible");
    expect(screenDom.queryByRole("tab", { name: /edited/ })).to.equal(null);
  });

  it("should discard the changes", async () => {
    await mockSettings();
    await twd.visit("/settings");

    await userEvent.type(await screenDom.findByLabelText("Bio"), " Coffee helps.");
    await openTab(/Preferences/);
    await userEvent.selectOptions(screenDom.getByLabelText("Language"), "Español");
    await userEvent.click(screenDom.getByRole("radio", { name: "Sunday" }));
    expect(screenDom.getAllByRole("tab", { name: /edited/ })).to.have.length(2);

    await userEvent.click(screenDom.getByRole("button", { name: "Discard" }));

    await twd.waitFor(() =>
      expect(screenDom.queryByRole("button", { name: "Discard" })).to.equal(null),
    );
    twd.should(screenDom.getByLabelText("Language"), "have.value", "en");
    // The focus goes to the open tab, ready to move with the keyboard.
    await userEvent.keyboard("{ArrowRight}");
    twd.should(screenDom.getByLabelText("Bio"), "have.value", settingsMock.profile.bio);
  });

  it("should go back to the tab with an invalid email", async () => {
    await mockSettings();
    await twd.visit("/settings");

    const email = await screenDom.findByLabelText("Email");
    await userEvent.clear(email);
    await userEvent.type(email, "grace@");
    await openTab(/Preferences/);
    await userEvent.click(screenDom.getByRole("switch", { name: "Compact lists" }));
    await saveChanges();

    twd.should(screenDom.getByRole("tab", { name: /Profile/ }), "have.attr", "aria-selected", "true");
    twd.should(await screenDom.findByText("Enter an email like ada@example.com."), "be.visible");
    twd.should(email, "be.focused");

    await userEvent.type(email, "example.com");
    await twd.waitFor(() =>
      expect(screenDom.queryByText("Enter an email like ada@example.com.")).to.equal(null),
    );
  });

  it("should keep the changes when saving fails, and save on the next try", async () => {
    await mockSettings();
    await mockSave({ message: "Internal server error" }, 500);
    await twd.visit("/settings");

    const name = await screenDom.findByLabelText("Name");
    await userEvent.type(name, " King");
    await saveChanges();

    twd.should(
      await screenDom.findByRole("alert"),
      "have.text",
      "Your changes could not be saved. Nothing was lost: try again.",
    );
    twd.should(name, "have.value", "Ada Lovelace King");

    const saved = { ...settingsMock, profile: { ...settingsMock.profile, name: "Ada Lovelace King" } };
    await mockSettings(saved);
    await mockSave(saved);
    await saveChanges();

    twd.should(await screenDom.findByText("All changes saved"), "be.visible");
    expect(screenDom.queryByRole("alert")).to.equal(null);
  });
});
