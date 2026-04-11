/**
 * @file Entry point for the Apollo Server.
 * Initialises the GraphQL server with schema, resolvers, and context.
 * Uses expressMiddleware to allow REST endpoints alongside GraphQL.
 * @author Miki Lamberg
 */
import "dotenv/config";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { extractUser } from "./utils/auth.js";
import { dbClient } from "./db/client.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";
import { authRouter } from "./routes/auth.js";

/**
 * Initialises and starts the Express + Apollo Server.
 * Express handles REST routes (for OAuth callbacks)
 * and Apollo is mounted as middleware on /graphql.
 * @returns {Promise<void>}
 */
async function startServer() {
    const app = express();
    app.use(cors());
    app.use(express.json());
    app.use("/auth", authRouter); // Mount OAuth routes

    const server = new ApolloServer({
        typeDefs, // schema
        resolvers, // resolvers
    });

    /**
     * Mounts Apollo on /graphql with context (database pool and user auth)
     */
    await server.start();

    app.use(
        "/graphql",
        expressMiddleware(server, {
            context: async ({ req }) => ({
                db: dbClient,
                // user is a lazy function — it's only called inside requireAuth,
                // so JWT verification only runs on protected mutations for performance reasons
                user: () => extractUser(req),
            }),
        })
    );

    const port = Number(process.env.APP_PORT) || 4000;
    app.listen(port, () => {
        console.log(`🚀  Server ready at: ${process.env.APP_URL}/graphql`);
    });
}

startServer().catch((err) => {
    console.error("Server failed to start", err);
    process.exit(1);
});
