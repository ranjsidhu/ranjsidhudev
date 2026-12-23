import * as components from "@/components";

describe("components barrel", () => {
  it.each(Object.entries(components))(
    "exports %s as a component",
    (_name, component) => {
      expect(typeof component).toBe("function");
    },
  );
});
