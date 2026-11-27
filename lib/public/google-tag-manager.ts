/** Read installation IDs from the saved text without embedding pasted HTML or JS. */
export function googleTagIds(value: unknown): string[] {
  if (typeof value !== "string") return [];
  const ids = new Set<string>();
  function add(candidate: string) {
    const id = candidate.trim().toUpperCase();
    if (/^(?:GTM|AW|G|GT|DC)-[A-Z0-9]+$/.test(id)) ids.add(id);
  }

  // Accept a bare ID on its own line, including alongside pasted snippets.
  const outsideScripts = value.replace(/<!--[\s\S]*?-->/g, "").replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,
    (_, attributes: string, body: string) => {
      const src = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(attributes)?.[1];
      if (src && URL.canParse(src)) {
        const url = new URL(src);
        if (url.origin === "https://www.googletagmanager.com" &&
            ["/gtag/js", "/gtm.js"].includes(url.pathname)) {
          add(url.searchParams.get("id") ?? "");
        }
      }
      for (const match of body.matchAll(/\bgtag\s*\(\s*["']config["']\s*,\s*["']([^"']+)["']/gi))
        add(match[1]);
      // The standard Tag Manager bootstrap passes the container as a quoted argument.
      for (const match of body.matchAll(/["'](GTM-[A-Z0-9]+)["']/gi))
        add(match[1]);
      return "\n";
    },
  );
  for (const line of outsideScripts.split(/\r?\n/)) add(line);
  return [...ids];
}
