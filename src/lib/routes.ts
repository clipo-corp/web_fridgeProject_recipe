export type AppRoute =
  | { readonly kind: "home" }
  | { readonly kind: "catalog" }
  | { readonly kind: "install" }
  | { readonly kind: "privacy" }
  | { readonly kind: "terms" }
  | { readonly kind: "support" }
  | { readonly kind: "recipe-detail"; readonly recipeId: string };

const catalogPath = "/recipe-catalog";
const catalogPrefix = `${catalogPath}/`;

export function appRouteForPath(pathname: string): AppRoute {
  if (["/privacy", "/privacy/", "/privacy/index.html", "/privacy/index.ko.html", "/privacy-policy"].includes(pathname)) {
    return { kind: "privacy" };
  }

  if (pathname === "/terms" || pathname === "/terms-of-service") {
    return { kind: "terms" };
  }

  if (pathname === "/support" || pathname === "/help") {
    return { kind: "support" };
  }

  if (pathname === "/install" || pathname === "/app-download") {
    return { kind: "install" };
  }

  if (pathname === catalogPath) {
    return { kind: "catalog" };
  }

  if (pathname.startsWith(catalogPrefix)) {
    const recipeId = pathname.slice(catalogPrefix.length);
    if (recipeId.length === 0) {
      return { kind: "catalog" };
    }

    return {
      kind: "recipe-detail",
      recipeId: decodeURIComponent(recipeId),
    };
  }

  // The company and product introduction is the front door; unknown paths land there too.
  return { kind: "home" };
}

export function detailPathForRecipe(recipeId: string): string {
  if (recipeId.trim().length === 0) {
    return catalogPath;
  }

  return `${catalogPath}/${encodeURIComponent(recipeId)}`;
}
