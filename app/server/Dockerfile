# Le contexte de build est le dossier app/ : le fichier de verrouillage est partagé par tous les workspaces.
#   docker build -f server/Dockerfile --target dev .
FROM node:26-alpine AS base
WORKDIR /app
# Les manifestes d'abord, pour que la couche des dépendances reste en cache tant qu'aucun package.json ne change.
# Le manifeste du client est aussi nécessaire : npm vérifie le fichier de verrouillage avec chaque workspace.
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/

# Développement (utilisé par docker-compose.yml) : toutes les dépendances ; server/src est monté pour le rechargement à chaud
FROM base AS dev
ENV NODE_ENV=development
RUN --mount=type=cache,target=/root/.npm npm ci --workspace server
COPY --chown=node:node server server
USER node
WORKDIR /app/server
EXPOSE 3001
CMD ["npm", "run", "dev"]

# Compilation des sources TypeScript dans server/dist
FROM base AS build
RUN --mount=type=cache,target=/root/.npm npm ci --workspace server
COPY server server
RUN npm run build --workspace server

# Image d'exécution (utilisée à partir de l'epic L) : dépendances de production et code compilé seulement, sans utilisateur root
FROM base AS runtime
ENV NODE_ENV=production
RUN --mount=type=cache,target=/root/.npm npm ci --workspace server --omit=dev
COPY --from=build /app/server/dist server/dist
USER node
WORKDIR /app/server
EXPOSE 3001
CMD ["node", "dist/main.js"]
