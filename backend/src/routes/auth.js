/**
 * @file GitHub OAuth 2.0 callback routes.
 * Handles the authorization code flow with GitHub.
 * On success, finds or creates a local user and redirects to the
 * frontend with a signed JWT as a query parameter.
 * @author Miki Lamberg
 */
import { Router } from "express";
import jwt from "jsonwebtoken";
import { findOrCreateOAuthUser } from "../repositories/usersRepository.js";
import { dbClient } from "../db/client.js";

export const authRouter = Router();

/**
 * Initiates GitHub OAuth flow by redirecting to GitHub's authorization page
 * with client data from GitHub.
 */
authRouter.get("/github", (req, res) => {
    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
        scope: "read:user",
    });
    res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

/**
 * GitHub OAuth callback.
 * Exchanges the authorization code for an access token, fetches the
 * GitHub user identity, finds or creates a local user, then redirects
 * to the app with a signed JWT.
 *
 * Follows the web application flow as described in the official docs:
 * https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#web-application-flow
 */
authRouter.get("/github/callback", async (req, res) => {
    const { code } = req.query;

    if (!code) {
        return res.status(400).json({ error: "Missing authorization code parameter" });
    }

    try {
        // Exchange authorization code for access token
        const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: process.env.GITHUB_CALLBACK_URL,
            }),
        });

        /**
         * tokenData's structure:
         * {
         * "access_token": string,
         * "scope": "repo,gist",
         * "token_type": "bearer"
         * }
         */
        const tokenData = await tokenRes.json();

        if (tokenData.error) {
            return res.status(401).json({ error: tokenData.error_description });
        }

        // Fetch GitHub user identity using the access token
        const userRes = await fetch("https://api.github.com/user", {
            headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
                Accept: "application/vnd.github+json",
            },
        });

        const githubUser = await userRes.json();

        // Find existing user or create a new one based on stable GitHub id
        const user = await findOrCreateOAuthUser(dbClient, {
            provider: "github",
            providerId: String(githubUser.id),
            displayName: githubUser.login,
        });

        // Sign JWT with internal user id as sub
        const token = jwt.sign(
            { sub: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "5m" }
        );

        // Redirect to app with token as query parameter
        res.redirect(`${process.env.FRONTEND_URL}/dashboard?token=${token}`);
    } catch (err) {
        console.error("OAuth callback error:", err);
        res.status(500).json({ error: "Authentication failed" });
    }
});
