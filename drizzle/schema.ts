import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Devices table - Smart home devices that can be monitored and controlled
 */
export const devices = mysqlTable("devices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["aircon", "light", "kettle", "vacuum", "blinds", "other"]).notNull(),
  powerRating: int("powerRating").notNull(), // watts
  status: mysqlEnum("status", ["on", "off", "scheduled", "offline"]).default("off").notNull(),
  location: varchar("location", { length: 255 }),
  mqttTopic: varchar("mqttTopic", { length: 255 }),
  isSimulated: int("isSimulated").default(1).notNull(), // 1 = simulated, 0 = real device
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Device = typeof devices.$inferSelect;
export type InsertDevice = typeof devices.$inferInsert;

/**
 * Energy consumption records - Time-series data for device usage
 */
export const energyConsumption = mysqlTable("energyConsumption", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull().references(() => devices.id, { onDelete: "cascade" }),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  powerUsage: int("powerUsage").notNull(), // watts
  cost: int("cost").notNull(), // cost in cents (to avoid decimals)
  agentControlled: int("agentControlled").default(0).notNull(), // 1 = AI controlled, 0 = manual
});

export type EnergyConsumption = typeof energyConsumption.$inferSelect;
export type InsertEnergyConsumption = typeof energyConsumption.$inferInsert;

/**
 * Schedules table - Automated on/off schedules for devices
 */
export const schedules = mysqlTable("schedules", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull().references(() => devices.id, { onDelete: "cascade" }),
  action: mysqlEnum("action", ["on", "off"]).notNull(),
  scheduledTime: varchar("scheduledTime", { length: 5 }).notNull(), // HH:MM format
  daysOfWeek: text("daysOfWeek").notNull(), // JSON array: [0,1,2,3,4,5,6]
  enabled: int("enabled").default(1).notNull(), // 1 = enabled, 0 = disabled
  createdBy: mysqlEnum("createdBy", ["user", "ai_agent"]).default("user").notNull(),
  optimizationScore: int("optimizationScore").default(0), // 0-100 score
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = typeof schedules.$inferInsert;

/**
 * Agent decisions log - Track AI agent reasoning and actions
 */
export const agentDecisions = mysqlTable("agentDecisions", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  agentType: varchar("agentType", { length: 50 }).notNull(), // monitor, optimizer, controller, learning
  decision: text("decision").notNull(), // JSON object with decision details
  reasoning: text("reasoning"), // LLM-generated explanation
  outcome: varchar("outcome", { length: 50 }), // success, failed, pending
  deviceId: int("deviceId").references(() => devices.id, { onDelete: "set null" }),
});

export type AgentDecision = typeof agentDecisions.$inferSelect;
export type InsertAgentDecision = typeof agentDecisions.$inferInsert;

/**
 * User preferences for energy optimization
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  peakHourRate: int("peakHourRate").default(30).notNull(), // cents per kWh
  offPeakHourRate: int("offPeakHourRate").default(15).notNull(), // cents per kWh
  peakHoursStart: varchar("peakHoursStart", { length: 5 }).default("18:00").notNull(),
  peakHoursEnd: varchar("peakHoursEnd", { length: 5 }).default("22:00").notNull(),
  autoOptimization: int("autoOptimization").default(1).notNull(), // 1 = enabled, 0 = disabled
  comfortPriority: int("comfortPriority").default(50).notNull(), // 0-100, higher = prioritize comfort over savings
  // Smart AC automation
  targetAcTemp: int("targetAcTemp").default(24).notNull(), // Target AC temperature in Celsius (max 27)
  arriveHomeTime: varchar("arriveHomeTime", { length: 5 }).default("18:00").notNull(), // HH:MM format
  preCoolingEnabled: int("preCoolingEnabled").default(1).notNull(), // 1 = enabled, 0 = disabled
  // Smart lighting automation
  autoLightingEnabled: int("autoLightingEnabled").default(1).notNull(), // 1 = enabled, 0 = disabled
  latitude: varchar("latitude", { length: 20 }).default("1.3521"), // Singapore default
  longitude: varchar("longitude", { length: 20 }).default("103.8198"), // Singapore default
  occupancyDetection: int("occupancyDetection").default(1).notNull(), // 1 = enabled, 0 = disabled
  // Smart air quality automation
  autoPurifierEnabled: int("autoPurifierEnabled").default(1).notNull(), // 1 = enabled, 0 = disabled
  airQualityThreshold: int("airQualityThreshold").default(50).notNull(), // PSI threshold to turn on purifier
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;