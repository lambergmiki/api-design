import "dotenv/config";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import jwt from "jsonwebtoken";

import { dbClient } from "./db/client.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";

async function startServer() {
    const server = new ApolloServer({
        typeDefs, // schema
        resolvers, // resolvers
    });

    // Passing an ApolloServer instance to the `startStandaloneServer` function:
    //  1. creates an Express app
    //  2. installs your ApolloServer instance as middleware
    //  3. prepares your app to handle incoming requests
    const { url } = await startStandaloneServer(server, {
        listen: { port: Number(process.env.APP_PORT) || 4000 },
        context: async ({ req }) => ({
            db: dbClient, // Database injected as context
            // Extract and verify JWT from Auth header
            user: () => {
                const auth = req.headers.authorization || "";
                const token = auth.replace("Bearer ", "");
                if (!token) return null;
                try {
                    return jwt.verify(token, process.env.JWT_SECRET);
                } catch {
                    return null;
                }
            },
        }),
    });

    console.log(`🚀  Server ready at: ${url}`);
}

startServer().catch((err) => {
    console.error("Server failed to start", err);
    process.exit = 1;
});
