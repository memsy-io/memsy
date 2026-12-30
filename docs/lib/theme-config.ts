export const siteConfig = {
  name: "Memsy",
  description:
    "Persistent memory for AI agents and applications — official SDKs for Python and Node.js, plus the raw HTTP API.",
  url: "https://docs.memsy.io",

  logo: {
    // The same mark as memsy.io. It is transparent, so one file works in both themes.
    src: "/logo.png",
    alt: "Memsy",
    width: 40,
    height: 28,
  },

  links: {
    console: "https://app.memsy.io/sign-up",
    website: "https://memsy.io",
    github: "https://github.com/memsy-io/memsy",
    discord: "",
    twitter: "",
    support: "mailto:cloudops@memsy.io",
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Memsy. All rights reserved.`,
    links: [
      { label: "memsy.io", href: "https://memsy.io" },
      { label: "Sign In", href: "https://app.memsy.io" },
      { label: "PyPI", href: "https://pypi.org/project/memsy/" },
      { label: "npm", href: "https://www.npmjs.com/package/@memsy-io/memsy" },
      {
        label: "GitHub",
        href: "https://github.com/memsy-io/memsy",
      },
    ],
  },
};

export const themeConfig = {
  colors: {
    light: {
      // Darker than the brand pink, which is too pale to read on white.
      accent: "#d0114f",
      accentForeground: "#ffffff",
      accentMuted: "rgba(255, 61, 127, 0.1)",
    },
    dark: {
      accent: "#ff3d7f",
      accentForeground: "#ffffff",
      accentMuted: "rgba(255, 61, 127, 0.08)",
    },
  },

  codeBlock: {
    light: {
      background: "#fafafa",
      titleBar: "#f3f3f4",
    },
    dark: {
      background: "#0b0b0d",
      titleBar: "#141416",
    },
  },

  ogImage: {
    gradient: "linear-gradient(90deg, #ff3d7f, #ff7233 25%, #ffd66b 45%, #27c93f 68%, #2f5bff)",
    background: "#050506",
    titleColor: "#ffffff",
    sectionColor: "#afafaf",
  },
};

export function getCSSVariables(mode: "light" | "dark") {
  const colors = themeConfig.colors[mode];
  return {
    "--accent": colors.accent,
    "--accent-foreground": colors.accentForeground,
    "--accent-muted": colors.accentMuted,
  };
}

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return siteConfig.url;
}
