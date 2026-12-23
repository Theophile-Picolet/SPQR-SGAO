// Deux projets :
// - unit : sans conteneur, la base et les routes sont remplacées dans les tests ;
// - integration : les vrais conteneurs (npm run docker:up), appelés en HTTP comme le ferait un navigateur.
// @swc/jest compile les sources TypeScript ; les types sont vérifiés par `npm run check-types`.
const transform = {
  "^.+\\.[tj]s$": [
    "@swc/jest",
    { jsc: { target: "es2022", parser: { syntax: "typescript" } } },
  ],
};

// `cookie` est uniquement un module ES (chargé par l'outil de test de Fastify). Jest le charge nativement
// depuis Node 24.9 ; le compiler garde les tests fonctionnels sur les versions plus anciennes (Node 22 sur un poste).
// `@fastify/cookie` charge `cookie` par un import() dynamique, que Jest refuse sans --experimental-vm-modules :
// une fois compilé, cet import() devient un require().
const transformIgnorePatterns = ["/node_modules/(?!(cookie|@fastify/cookie)/)"];

export default {
  // L'application, le routeur et le client de base tournent dans les conteneurs : les tests d'intégration
  // les exercent, mais Jest ne peut pas les mesurer de l'extérieur.
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/main.ts",
    "!src/app.ts",
    "!src/router.ts",
    "!src/types/**",
    "!src/config/**",
  ],
  coverageDirectory: "coverage",
  // Arrêter et relancer la base prend du temps (option globale, pas une option de projet)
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
