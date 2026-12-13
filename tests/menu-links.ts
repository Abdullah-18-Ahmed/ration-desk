import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Draws a screen to text, without a browser. */
export const draw = (screen: ComponentType): string => renderToStaticMarkup(createElement(screen));

/** The menu's links in order, and whether each is marked as the current screen. */
export const menuLinks = (html: string): { label: string; current: boolean }[] => {
  const menu = html.match(/<nav[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
  return [...menu.matchAll(/<a([^>]*)>([^<]*)<\/a>/g)].map((link) => ({
    label: link[2],
    current: link[1].includes('aria-current="page"'),
  }));
};

export const currentLabels = (html: string): string[] =>
  menuLinks(html)
    .filter((link) => link.current)
    .map((link) => link.label);
