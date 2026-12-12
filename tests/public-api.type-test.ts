import { BackstageClient, defineConfig } from "@antlur/backstage";
import { resolveDesignTokenSource, type DesignTokenSource, type DesignTokensConfig } from "@antlur/backstage";
import { PageService } from "@antlur/backstage/endpoints/pages";
import { createBackstageClient, readSite, resolveCanonicalPageRoutes } from "@antlur/backstage/website";
import type { BackstageUserConfig } from "@antlur/backstage/config";
import type { AccountBlock, HeadlessPageBlock, LayoutConfigDefinition, PageBlocksWriteInput, StructuredDataDocument } from "@antlur/backstage";
import type { ResolvedRoute } from "@antlur/backstage/types";

const config: BackstageUserConfig = defineConfig({
  accountId: "account-id",
  baseURL: "https://example.com/api",
  token: "api-token",
  blockManifestDirectory: "src/blocks",
});
const client = new BackstageClient(config);
const siteClient: BackstageClient = createBackstageClient(config);
void readSite(siteClient).then(async ({ pages, routePaths }) => {
  const result = await resolveCanonicalPageRoutes(routePaths, pages, path => siteClient.routes.resolve(path));
  const blocks: HeadlessPageBlock[] = result.pages[0].blocks;
  return blocks;
});
void readSite(siteClient, async () => [{ custom: true }]).then(({ pages }) => pages[0].custom);
const pages = new PageService(client);
type AccountBlockId = AccountBlock["id"];
type ResolvedRoutePath = ResolvedRoute["meta"]["path"];

const structuredData: Promise<StructuredDataDocument> = client.structuredData.get();
void structuredData;
const locationHoursFooter: Promise<"show" | "hide" | undefined> = client.website.getWebsite()
  .then((website) => website.location_hours_footer);
void locationHoursFooter;
void pages.getPages();
void pages.createPage({ title: "About", slug: "/about", website_id: "website-id", parent_id: null });
void pages.updatePage("page-id", { website_id: "website-id", parent_id: null });
const pageBlocks: PageBlocksWriteInput = {
  blocks: [{
    id: "block-id",
    type: "hero",
    variant: "default",
    data: { heading: "Welcome", actions: [{ label: "About", href: "/about" }] },
  }],
};
void pages.createPage({ title: "About", slug: "about", website_id: "website-id", blocks: pageBlocks });
void pages.updatePage("page-id", { blocks: pageBlocks });
const headlessResponseBlock: HeadlessPageBlock = { id: "block-id", type: "hero", variant: null, fields: {} };
// @ts-expect-error Headless response blocks use transformed fields, not raw write data.
const invalidWriteBlocks: PageBlocksWriteInput = { blocks: [headlessResponseBlock] };
void invalidWriteBlocks;
void (null as unknown as AccountBlockId);
void (null as unknown as ResolvedRoutePath);
const pageLayout: LayoutConfigDefinition = {
  manifest_version: 1,
  type: "layout",
  name: "Standard Page",
  slug: "standard-page",
  schema: { fields: [] },
};
void defineConfig({ layouts: [pageLayout] });
void defineConfig({ layouts: [{ name: "Legacy Inline", slug: "legacy-inline", schema: { fields: [] } }] });
void defineConfig({ layouts: [{ name: "Extended Inline", slug: "extended-inline", schema: { fields: [] }, description: "Existing config metadata" }] });

import { normalizeThemeFontStack, normalizeThemeRadius } from "@antlur/backstage";
import type { ColorThemeToken, FontThemeToken, FontThemeTokenValue, RadiusThemeToken, RadiusThemeTokenValue, ThemeTokensUpdate, WebsiteThemeTokens } from "@antlur/backstage";
const colorToken: ColorThemeToken = { label: "Action", type: "color", cssVariable: "--theme-color-action", default: "#294C3D" };
const radiusToken: RadiusThemeToken = { label: "Button radius", type: "radius", cssVariable: "--theme-radius-button", default: "pill" };
const radiusValue: RadiusThemeTokenValue | null = normalizeThemeRadius(" 12px ");
const tokenUpdate: ThemeTokensUpdate = { tokens: { action: colorToken, "button-radius": radiusToken }, values: { action: "palette:primary", "button-radius": radiusValue ?? "pill" } };
void client.website.updateWebsite("website-id", { theme_tokens: tokenUpdate });
void defineConfig({ themeTokens: { action: colorToken } });
const websiteThemeTokens: WebsiteThemeTokens = { tokens: { action: colorToken, "button-radius": radiusToken }, values: { action: "#fff", "button-radius": "pill" } };
void websiteThemeTokens;
const source: DesignTokenSource = resolveDesignTokenSource({ designTokens: { source: "backstage" } });
const localDesign: DesignTokensConfig = { source: "local" };
void source;
void defineConfig({ designTokens: localDesign });
// @ts-expect-error Design ownership is explicit, not an inferred or arbitrary source.
void defineConfig({ designTokens: { source: "auto" } });
const fontToken: FontThemeToken = { label: "Body font", type: "font", cssVariable: "--theme-font-body", default: normalizeThemeFontStack("system-ui, sans-serif") ?? "sans-serif" };
const fontValue: FontThemeTokenValue = "font:Editorial Sans";
void defineConfig({ themeTokens: { "body-font": fontToken } });
void client.website.updateWebsite("website-id", { theme_tokens: { values: { "body-font": fontValue } } });
// @ts-expect-error A font role uses the font variable namespace.
const invalidFont: FontThemeToken = { ...fontToken, cssVariable: "--theme-color-body" };
void invalidFont;
// @ts-expect-error Radius defaults are limited to pill or 0px through 32px.
const invalidRadius: RadiusThemeToken = { label: "Button radius", type: "radius", cssVariable: "--theme-radius-button", default: "33px" };
void invalidRadius;
// @ts-expect-error Invalid literal override formats are rejected by the typed update surface.
void client.website.updateWebsite("website-id", { theme_tokens: { values: { action: "red" } } });
