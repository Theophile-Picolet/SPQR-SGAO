// Vérifie l'environnement, puis tente la connexion à la base
import "./config/checkEnv";
import "./config/checkConnection";

// Importe l'application Fastify depuis ./app
import app from "./app";

// Récupère le port dans les variables d'environnement
const port = Number(process.env.APP_PORT);

// Démarre le serveur et écoute sur le port indiqué
// (0.0.0.0 est nécessaire pour être joignable depuis l'extérieur d'un conteneur Docker)
app
  .listen({ port, host: "0.0.0.0" })
  .then(() => {
    console.info(`Server is listening on port ${port}`);
  })
  .catch((err: Error) => {
    console.error("Error:", err.message);
    process.exit(1);
  });
