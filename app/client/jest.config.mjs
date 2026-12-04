// next/jest compiles the sources like `next build` does (SWC), reads next.config.ts and replaces
// the CSS and image imports by empty modules. The tests run in jsdom, a DOM simulated in Node.
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: import.meta.dirname });

export default createJestConfig({
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/tests/unit/**/*.test.{ts,tsx}"],
  // Adds the DOM assertions (toBeInTheDocument, toHaveClass...) to expect
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // Same alias as tsconfig.json
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  // The root layout renders <html>, which a component test cannot mount; the style guide only shows the components
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/app/layout.tsx",
    "!src/app/styleguide/**",
  ],
  coverageDirectory: "coverage",
});
