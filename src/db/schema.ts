import { relations } from "drizzle-orm";
import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  numeric,
  boolean,
  unique,
  primaryKey,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "@auth/core/adapters";

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: integer("owner_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  balance: numeric("balance").notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    {
      compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
      }),
    },
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => [
    {
      compositePk: primaryKey({
        columns: [verificationToken.identifier, verificationToken.token],
      }),
    },
  ]
);

export const authenticators = pgTable(
  "authenticator",
  {
    credentialID: text("credentialID").notNull().unique(),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: text("providerAccountId").notNull(),
    credentialPublicKey: text("credentialPublicKey").notNull(),
    counter: integer("counter").notNull(),
    credentialDeviceType: text("credentialDeviceType").notNull(),
    credentialBackedUp: boolean("credentialBackedUp").notNull(),
    transports: text("transports"),
  },
  (authenticator) => [
    {
      compositePK: primaryKey({
        columns: [authenticator.userId, authenticator.credentialID],
      }),
    },
  ]
);

export const userBets = pgTable("user_bets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  event: text("event").notNull(),
  stake: numeric("stake", { precision: 10, scale: 2 }).notNull(),
  odds: numeric("odds", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userBetsToBets = pgTable(
  "user_bets_to_bets",
  {
    id: serial("id").primaryKey(),
    userBetId: integer("user_bet_id")
      .notNull()
      .references(() => userBets.id),
    betId: integer("bet_id")
      .notNull()
      .references(() => bets.id),
  },
  (table) => [unique().on(table.userBetId, table.betId)]
);

export const betCategories = pgTable("bet_categories", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  imageUrl: text("image_url").notNull(),
});

export const bets = pgTable("bets", {
  id: serial("id").primaryKey(),
  allowMultipleSelections: boolean("allow_multiple_selections").notNull(),
  label: text("label").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const betSelections = pgTable("bet_selections", {
  id: serial("id").primaryKey(),
  betId: integer("bet_id")
    .notNull()
    .references(() => bets.id),
  label: text("label").notNull(),
  odds: numeric("odds", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const betsToCategories = pgTable(
  "bets_to_categories",
  {
    id: serial("id").primaryKey(),
    betId: integer("bet_id")
      .notNull()
      .references(() => bets.id),
    categoryId: integer("category_id")
      .notNull()
      .references(() => betCategories.id),
  },
  (table) => [unique().on(table.betId, table.categoryId)]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  bets: many(userBets),
}));

export const organizationsRelations = relations(
  organizations,
  ({ one, many }) => ({
    owner: one(users, {
      fields: [organizations.ownerId],
      references: [users.id],
    }),
    members: many(users),
  })
);

export const userBetsRelations = relations(userBets, ({ one, many }) => ({
  user: one(users, {
    fields: [userBets.userId],
    references: [users.id],
  }),
  betConnections: many(userBetsToBets),
}));

export const userBetsToBetsRelations = relations(userBetsToBets, ({ one }) => ({
  userBet: one(userBets, {
    fields: [userBetsToBets.userBetId],
    references: [userBets.id],
  }),
  bet: one(bets, {
    fields: [userBetsToBets.betId],
    references: [bets.id],
  }),
}));

export const betSelectionsRelations = relations(betSelections, ({ one }) => ({
  bet: one(bets, {
    fields: [betSelections.betId],
    references: [bets.id],
  }),
}));

export const betCategoriesRelations = relations(betCategories, ({ many }) => ({
  betConnections: many(betsToCategories),
}));

export const betsRelations = relations(bets, ({ many }) => ({
  categoryConnections: many(betsToCategories),
  selections: many(betSelections),
  userBetConnections: many(userBetsToBets),
}));

export const betsToCategoresRelations = relations(
  betsToCategories,
  ({ one }) => ({
    bet: one(bets, {
      fields: [betsToCategories.betId],
      references: [bets.id],
    }),
    category: one(betCategories, {
      fields: [betsToCategories.categoryId],
      references: [betCategories.id],
    }),
  })
);
