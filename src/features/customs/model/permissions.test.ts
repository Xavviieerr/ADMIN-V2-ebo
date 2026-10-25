import { describe, expect, it } from "vitest";
import { PERMISSION_MAPPING } from "@/types/permissions";
import { CUSTOM_PERMISSIONS } from "./constants";

describe("customs permission registration", () => {
  it.each(Object.values(CUSTOM_PERMISSIONS))(
    "registers the backend key %s under the custom category",
    (permission) => {
      expect(PERMISSION_MAPPING[permission]).toBeDefined();
      expect(PERMISSION_MAPPING[permission].category).toBe("custom");
    },
  );

  it("uses the verified backend keys unchanged", () => {
    expect(CUSTOM_PERMISSIONS).toEqual({
      view: "view_custom",
      create: "create_custom",
      edit: "edit_custom",
      delete: "delete_custom",
      moderate: "moderate_custom",
    });
  });
});
