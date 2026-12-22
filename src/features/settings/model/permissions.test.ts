import { describe, expect, it } from "vitest";
import { ADMIN_PERMISSION_CATEGORIES } from "@/features/users/constants";
import { PERMISSION_MAPPING, SETTINGS_PERMISSIONS } from "@/types/permissions";

describe("settings permission registration", () => {
  it("registers view_settings under the settings category", () => {
    expect(PERMISSION_MAPPING[SETTINGS_PERMISSIONS.view]).toBeDefined();
    expect(PERMISSION_MAPPING[SETTINGS_PERMISSIONS.view].category).toBe(
      "settings",
    );
    expect(
      ADMIN_PERMISSION_CATEGORIES.some(
        (category) => category.key === "settings",
      ),
    ).toBe(true);
  });
});
