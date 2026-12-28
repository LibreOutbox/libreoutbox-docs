"use client";

import { use, useId, useSyncExternalStore } from "react";

/** Renders a Mermaid diagram in the browser, following the light or dark theme (official recipe). */
export function Mermaid({ chart }: { chart: string }) {
  // `false` on the server and during hydration.
  const isClient = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  if (!isClient) {
    return null;
  }

  return <MermaidContent chart={chart} />;
}

const cache = new Map<string, Promise<unknown>>();

function cachePromise<T>(key: string, create: () => Promise<T>): Promise<T> {
  const cached = cache.get(key);

  if (cached) {
    return cached as Promise<T>;
  }

  const promise = create();
  cache.set(key, promise);

  return promise;
}

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });

  return () => {
    observer.disconnect();
  };
}

function MermaidContent({ chart }: { chart: string }) {
  const id = useId();
  const theme = useSyncExternalStore(subscribeTheme, () =>
    document.documentElement.classList.contains("dark") ? "classic-dark" : "classic",
  );
  const { default: mermaid } = use(cachePromise("mermaid", () => import("mermaid")));

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    // Mermaid measures labels on a canvas, which cannot resolve `inherit`.
    fontFamily: getComputedStyle(document.body).fontFamily,
    theme,
  });

  const { svg, bindFunctions } = use(
    cachePromise(`${chart}-${theme}`, () => mermaid.render(id, chart.replaceAll("\\n", "\n"))),
  );

  return (
    <div
      className="mermaid-diagram"
      ref={(container) => {
        if (container) {
          bindFunctions?.(container);
        }
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
