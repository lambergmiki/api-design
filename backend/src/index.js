/**
 * @file Entry point for the Apollo Server.
 * Initialises the GraphQL server with schema, resolvers, and context.
 */
import "dotenv/config";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { extractUser } from "./utils/auth.js";
import { dbClient } from "./db/client.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";

/**
 * Initialises and starts the Apollo Server.
 * @returns {Promise<void>}
 */
async function startServer() {
    const server = new ApolloServer({
        typeDefs, // schema
        resolvers, // resolvers
    });

    /**
     * Passing an ApolloServer instance to the `startStandaloneServer` function which
     * creates an Express app, installs the ApolloServer instance as middleware
     * and starts the the server together with context - a database pool and
     * a user function for JWT verification.
     */
    const { url } = await startStandaloneServer(server, {
        listen: { port: Number(process.env.APP_PORT) || 4000 },
        context: async ({ req }) => ({
            db: dbClient,
            // user is a lazy function — it's only called inside requireAuth,
            // so JWT verification only runs on protected mutations for performance reasons
            user: () => extractUser(req),
        }),
    });

    console.log(`🚀  Server ready at: ${url}`);
}

startServer().catch((err) => {
    console.error("Server failed to start", err);
    process.exit(1);
});
