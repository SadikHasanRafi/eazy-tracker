'use client';


// import type { Metadata } from "next";
import "./globals.css";

// export const metadata: Metadata = {
//   title: "Comeback Tracker",
//   description: "Phase → Week → Todo tracker for your comeback journey",
// };

import React, { useEffect, useState, createContext } from "react";

export const ThemeContext = createContext({
  theme: "dark",
  setTheme: (_: string) => {},
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    // Try to load theme from localStorage or system
    const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
    } else {
      // Default to system preference
      const prefers = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      setTheme(prefers);
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  return (
    <html lang="en" data-theme={theme}>
      <body>
        <ThemeContext.Provider value={{ theme, setTheme }}>
          {children}
        </ThemeContext.Provider>
      </body>
    </html>
  );
}
