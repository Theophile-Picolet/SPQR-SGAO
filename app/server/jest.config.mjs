// Two projects:
// - unit: no container, the database and the routes are replaced in the tests;
// - integration: the real containers (npm run docker:up), called over HTTP like a browser would.
// @swc/jest compiles the TypeScript sources; the types are checked by `npm run check-types`.
const transform = {
  "^.+\\.[tj]s$": [
    "@swc/jest",
    { jsc: { target: "es2022", parser: { syntax: "typescript" } } },
  ],
};

// `cookie` is an ES module only (it is loaded by Fastify's test tool). Jest loads it natively
// from Node 24.9; compiling it keeps the tests working on older versions (Node 22 on a workstation).
const transformIgnorePatterns = ["/node_modules/(?!cookie/)"];

export default {
  // The app, the router and the database client run inside the containers: the integration
  // tests exercise them, but Jest cannot measure them from outside.
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/main.ts",
    "!src/app.ts",
    "!src/router.ts",
    "!src/types/**",
    "!src/config/**",
  ],
  coverageDirectory: "coverage",
  // Stopping and restarting the database takes time (a global option, not a project one)
  testTimeout: 30_000,
  projects: [
    {
      displayName: "unit",
      rootDir: import.meta.dirname,
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/unit/**/*.test.ts"],
      transform,
      transformIgnorePatterns,
    },
    {
      displayName: "integration",
      rootDir: import.meta.dirname,
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/integration/**/*.test.ts"],
      setupFiles: ["<rootDir>/tests/setupEnv.ts"],
      transform,
      transformIgnorePatterns,
    },
  ],
};
