import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

import { createClient } from "./db/client.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";

async function startServer() {
    // Create a Postgres instance
    const db = createClient();
    // Connect to database
    await db.connect();

    console.log("db connected");

    if (!db) console.log("db connection failed");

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
        context: async () => ({
            db, // injected db in resolvers?
        }),
    });

    console.log(`🚀  Server ready at: ${url}`);
}

startServer().catch((err) => {
    console.error("Server failed to start", err);
    process.exit = 1;
});
