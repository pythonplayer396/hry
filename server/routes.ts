import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { discordAPI } from "./discord";
import {
  requireAuth,
  requirePermission,
  loadUserMiddleware,
  AuthenticatedRequest,
} from "./auth";
import {
  insertUpdateSchema,
  updateUpdateSchema,
  insertContributionSchema,
  updateContributionSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply user loading middleware to all routes
  app.use(loadUserMiddleware);

  // Discord OAuth2 Routes
  app.get("/api/auth/discord", (req, res) => {
    const discordAuthUrl =
      "https://discord.com/oauth2/authorize?client_id=1401262869752057966&response_type=code&redirect_uri=https%3A%2F%2Fa8e09dcf-c005-4892-b1e4-6a3c2579a17a-00-rqj6efw2trmn.sisko.replit.dev%2Fcallback&scope=identify+email+connections";
    res.redirect(discordAuthUrl);
  });

  app.get("/callback", async (req, res) => {
    try {
      const { code, error: oauthError } = req.query;

      // Check if Discord returned an error
      if (oauthError) {
        console.error("Discord OAuth error:", oauthError);
        return res.redirect("/?error=oauth_cancelled");
      }

      if (!code || typeof code !== "string") {
        console.error("No authorization code provided");
        return res.redirect("/?error=no_code");
      }

      console.log("Exchanging code for token...");
      // Exchange code for token
      const tokens = await discordAPI.exchangeCodeForToken(code);
      console.log("Token exchange successful");

      // Get Discord user info
      console.log("Fetching Discord user info...");
      const discordUser = await discordAPI.getDiscordUser(tokens.access_token);
      console.log("Discord user fetched:", discordUser.username);

      // Get guild member info (if user is in server)
      console.log("Fetching guild member info...");
      const guildMember = await discordAPI.getGuildMember(
        tokens.access_token,
        discordUser.id,
      );
      console.log("Guild member status:", guildMember ? "Member" : "Not in server");

      // Check if user exists in our database
      let user = await storage.getDiscordUserByDiscordId(discordUser.id);

      if (!user) {
        // Create new user
        console.log("Creating new user...");
        const newUserData = discordAPI.convertDiscordUserToInsert(
          discordUser,
          tokens,
          guildMember,
        );
        user = await storage.createDiscordUser(newUserData);
        console.log("New user created:", user.id);
      } else {
        // Update existing user
        console.log("Updating existing user...");
        const updateData = discordAPI.convertDiscordUserToInsert(
          discordUser,
          tokens,
          guildMember,
        );
        user = (await storage.updateDiscordUser(user.id, updateData)) || user;
        console.log("User updated:", user.id);
      }

      // Set session
      req.session.userId = user.id;
      req.session.discordId = user.discordId;

      // Redirect to dashboard
      console.log("Authentication successful, redirecting...");
      res.redirect("/");
    } catch (error) {
      console.error("Discord auth error:", error);
      if (error instanceof Error) {
        console.error("Error details:", error.message);
        console.error("Stack trace:", error.stack);
      }
      res.redirect("/?error=auth_failed");
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // User Info Routes
  app.get("/api/user", requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await storage.getDiscordUser(req.session.userId!);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      id: user.id,
      discordId: user.discordId,
      username: user.username,
      globalName: user.globalName,
      avatar: user.avatar,
      roles: user.roles,
      isStaff: user.isStaff,
      permissions: discordAPI.getUserPermissions(user.roles || []),
    });
  });

  // Server Stats Routes
  app.get("/api/server/stats", async (req, res) => {
    try {
      const stats = await discordAPI.getServerMembers();

      // Update or create server stats in database
      await storage.updateServerStats({
        totalMembers: stats.total,
        activeMembers: stats.active,
        staffCount: stats.staff,
      });

      res.json(stats);
    } catch (error) {
      console.error("Server stats error:", error);
      res.status(500).json({ error: "Failed to fetch server stats" });
    }
  });

  // Staff Routes
  app.get("/api/staff", async (req, res) => {
    try {
      const allStaff = await storage.getAllStaff();
      const staffByRole = discordAPI.getStaffByRole(allStaff);

      res.json({
        staff: allStaff,
        byRole: staffByRole,
      });
    } catch (error) {
      console.error("Staff fetch error:", error);
      res.status(500).json({ error: "Failed to fetch staff" });
    }
  });

  // Contact Form Route
  app.post("/api/contact", async (req, res) => {
    try {
      const { firstName, lastName, email, subject, message } = req.body;
      
      // Here you would typically send an email or save to database
      // For now, we'll just log it and return success
      console.log("Contact form submission:", {
        firstName,
        lastName,
        email,
        subject,
        message,
        timestamp: new Date().toISOString()
      });

      res.json({ success: true, message: "Contact form submitted successfully" });
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ error: "Failed to submit contact form" });
    }
  });

  // Updates Routes
  app.get("/api/updates", async (req, res) => {
    try {
      const updates = await storage.getAllUpdates();
      res.json(updates);
    } catch (error) {
      console.error("Updates fetch error:", error);
      res.status(500).json({ error: "Failed to fetch updates" });
    }
  });

  app.post(
    "/api/updates",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const validatedData = insertUpdateSchema.parse(req.body);
        const update = await storage.createUpdate({
          ...validatedData,
          authorId: req.user!.id,
        });
        res.status(201).json(update);
      } catch (error) {
        console.error("Update creation error:", error);
        res.status(400).json({ error: "Invalid update data" });
      }
    },
  );

  app.put(
    "/api/updates/:id",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const { id } = req.params;
        const validatedData = updateUpdateSchema.parse(req.body);
        const update = await storage.updateUpdate(id, validatedData);

        if (!update) {
          return res.status(404).json({ error: "Update not found" });
        }

        res.json(update);
      } catch (error) {
        console.error("Update modification error:", error);
        res.status(400).json({ error: "Invalid update data" });
      }
    },
  );

  app.delete(
    "/api/updates/:id",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const { id } = req.params;
        const deleted = await storage.deleteUpdate(id);

        if (!deleted) {
          return res.status(404).json({ error: "Update not found" });
        }

        res.json({ success: true });
      } catch (error) {
        console.error("Update deletion error:", error);
        res.status(500).json({ error: "Failed to delete update" });
      }
    },
  );

  // Contributions Routes
  app.get("/api/contributions", async (req, res) => {
    try {
      const contributions = await storage.getAllContributions();
      res.json(contributions);
    } catch (error) {
      console.error("Contributions fetch error:", error);
      res.status(500).json({ error: "Failed to fetch contributions" });
    }
  });

  app.post(
    "/api/contributions",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const validatedData = insertContributionSchema.parse(req.body);
        const contribution = await storage.createContribution({
          ...validatedData,
          authorId: req.user!.id,
        });
        res.status(201).json(contribution);
      } catch (error) {
        console.error("Contribution creation error:", error);
        res.status(400).json({ error: "Invalid contribution data" });
      }
    },
  );

  app.put(
    "/api/contributions/:id",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const { id } = req.params;
        const validatedData = updateContributionSchema.parse(req.body);
        const contribution = await storage.updateContribution(
          id,
          validatedData,
        );

        if (!contribution) {
          return res.status(404).json({ error: "Contribution not found" });
        }

        res.json(contribution);
      } catch (error) {
        console.error("Contribution modification error:", error);
        res.status(400).json({ error: "Invalid contribution data" });
      }
    },
  );

  app.delete(
    "/api/contributions/:id",
    requirePermission("edit"),
    async (req: AuthenticatedRequest, res) => {
      try {
        const { id } = req.params;
        const deleted = await storage.deleteContribution(id);

        if (!deleted) {
          return res.status(404).json({ error: "Contribution not found" });
        }

        res.json({ success: true });
      } catch (error) {
        console.error("Contribution deletion error:", error);
        res.status(500).json({ error: "Failed to delete contribution" });
      }
    },
  );

  // Development only - Add test staff
  app.post("/api/dev/add-test-staff", async (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ error: "Only available in development" });
    }

    try {
      const testStaffMembers = [
        {
          discordId: "123456789012345678",
          username: "TestOwner",
          discriminator: "0001",
          globalName: "Test Owner",
          avatar: null,
          email: "owner@test.com",
          accessToken: "test_token",
          refreshToken: "test_refresh",
          roles: ["1296065345424986183"], // Owner role
          isStaff: true,
        },
        {
          discordId: "234567890123456789",
          username: "TestAdmin",
          discriminator: "0002",
          globalName: "Test Admin",
          avatar: null,
          email: "admin@test.com",
          accessToken: "test_token2",
          refreshToken: "test_refresh2",
          roles: ["1246460181110460417"], // Admin role
          isStaff: true,
        },
        {
          discordId: "345678901234567890",
          username: "TestDeveloper",
          discriminator: "0003",
          globalName: "Test Developer",
          avatar: null,
          email: "dev@test.com",
          accessToken: "test_token3",
          refreshToken: "test_refresh3",
          roles: ["1383482472368439376"], // Developer role
          isStaff: true,
        }
      ];

      for (const staffData of testStaffMembers) {
        await storage.createDiscordUser(staffData);
      }

      res.json({ success: true, message: "Test staff added" });
    } catch (error) {
      console.error("Test staff creation error:", error);
      res.status(500).json({ error: "Failed to create test staff" });
    }
  });

  // Check authentication status
  app.get("/api/auth/status", (req: AuthenticatedRequest, res) => {
    res.json({
      authenticated: !!req.session.userId,
      user: req.user || null,
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
