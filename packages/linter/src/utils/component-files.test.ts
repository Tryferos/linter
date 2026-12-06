import { expect, it } from "vitest";
import { getComponentName } from "./component-files.ts";

it("names PascalCase files after their first part", () => {
  expect(getComponentName("src/components/Card.tsx")).toBe("Card");
  expect(getComponentName("src/components/Card.shared.tsx")).toBe("Card");
  expect(getComponentName("src/components/Badge.native.tsx")).toBe("Badge");
});

it("names lowercase files after their whole name in PascalCase", () => {
  expect(getComponentName("src/components/workouts.tab/workouts.tab.tsx")).toBe("WorkoutsTab");
  expect(getComponentName("src\\components\\site-header.shared.tsx")).toBe("SiteHeader");
  expect(getComponentName("src/components/chart.shared-legend.tsx")).toBe("ChartSharedLegend");
  expect(getComponentName("src/components/use-OAuth.tsx")).toBe("UseOAuth");
});
