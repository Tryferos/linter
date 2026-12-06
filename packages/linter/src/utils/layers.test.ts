import { expect, it } from "vitest";
import { compileLayers, DEFAULT_LAYERS, type Layer, matchLayer, toPascalCase } from "./layers.ts";

function match(path: string, layers: Layer[] = DEFAULT_LAYERS) {
  return matchLayer(path, compileLayers(layers));
}

it("strips script extensions only at the end", () => {
  expect(match("features/home/index.ts")?.isEntry).toBe(true);
  expect(match("features/home/index.mts")?.isEntry).toBe(true);
  expect(match("features/home.ts/index.ts")?.module).toBe("features/home.ts");
});

it("ignores trailing slashes in layer paths", () => {
  expect(match("components/Card.tsx", [{ name: "components", paths: ["components/"] }])?.layer.name).toBe("components");
});

it("matches no layer for a path shorter than every layer path", () => {
  expect(match("features")).toBeNull();
});

it("prefers the deeper layer path", () => {
  const layers = [
    { name: "components", paths: ["components"] },
    { name: "ui", paths: ["components/ui"] },
  ];
  expect(match("components/ui/button.tsx", layers)?.layer.name).toBe("ui");
});

it("prefers the earlier layer between equally deep paths", () => {
  const layers = [
    { name: "shared", paths: ["lib"] },
    { name: "anything", paths: ["*"] },
  ];
  expect(match("lib/format.ts", layers)?.layer.name).toBe("shared");
});

it("matches nested entries", () => {
  const layers = [{ name: "features", paths: ["features/*"], entries: ["main/index"] }];
  expect(match("features/home/main/index.ts", layers)?.isEntry).toBe(true);
});

it("matches entries as globs", () => {
  const layers = [{ name: "services", paths: ["coros"], entries: ["index", "actions/**"] }];
  expect(match("coros/actions/sign-in/start.ts", layers)?.isEntry).toBe(true);
  expect(match("coros/parsers/activity.ts", layers)?.isEntry).toBe(false);
});

it("treats only direct entry files as entries", () => {
  expect(match("features/home/components/index.ts")?.isEntry).toBe(false);
});

it("joins words in PascalCase", () => {
  expect(toPascalCase("site-layout_main.page title")).toBe("SiteLayoutMainPageTitle");
});

it("nests submodules inside submodules", () => {
  const layers = [{ name: "features", paths: ["features/*"], submodules: { paths: ["{name}.*"] } }];
  expect(match("features/article/article.body/article.body.code/Code.tsx", layers)?.modules).toEqual([
    "features/article",
    "features/article/article.body",
    "features/article/article.body/article.body.code",
  ]);
  expect(match("features/article/article.body/index.ts", layers)?.isEntry).toBe(true);
  expect(match("features/article/article.share.ts", layers)?.isEntry).toBe(true);
});

it("stops nesting when a submodule path matches an empty rest", () => {
  const layers = [{ name: "features", paths: ["features/*"], submodules: { paths: ["*"] } }];
  expect(match("features/home/search", layers)?.modules).toEqual(["features/home", "features/home/search"]);
});
