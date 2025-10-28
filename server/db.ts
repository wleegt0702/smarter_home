import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  devices, 
  Device, 
  InsertDevice,
  energyConsumption,
  InsertEnergyConsumption,
  schedules,
  Schedule,
  InsertSchedule,
  agentDecisions,
  InsertAgentDecision,
  userPreferences,
  UserPreference,
  InsertUserPreference
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Device Management ============

export async function createDevice(device: InsertDevice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(devices).values(device);
  // Get the inserted device with its auto-generated ID
  const insertedId = Number(result[0].insertId);
  const insertedDevice = await getDeviceById(insertedId);
  return insertedDevice;
}

export async function getUserDevices(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(devices).where(eq(devices.userId, userId));
}

export async function getDeviceById(deviceId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(devices).where(eq(devices.id, deviceId)).limit(1);
  return result[0];
}

export async function updateDeviceStatus(deviceId: number, status: "on" | "off" | "scheduled" | "offline") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(devices).set({ status, updatedAt: new Date() }).where(eq(devices.id, deviceId));
}

export async function deleteDevice(deviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(devices).where(eq(devices.id, deviceId));
}

// ============ Energy Consumption ============

export async function recordEnergyConsumption(record: InsertEnergyConsumption) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(energyConsumption).values(record);
}

export async function getDeviceEnergyHistory(deviceId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  return db.select()
    .from(energyConsumption)
    .where(
      and(
        eq(energyConsumption.deviceId, deviceId),
        gte(energyConsumption.timestamp, startDate),
        lte(energyConsumption.timestamp, endDate)
      )
    )
    .orderBy(desc(energyConsumption.timestamp));
}

export async function getTotalEnergyCost(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({
    totalCost: sql<number>`SUM(${energyConsumption.cost})`
  })
  .from(energyConsumption)
  .innerJoin(devices, eq(energyConsumption.deviceId, devices.id))
  .where(
    and(
      eq(devices.userId, userId),
      gte(energyConsumption.timestamp, startDate),
      lte(energyConsumption.timestamp, endDate)
    )
  );
  
  return result[0]?.totalCost || 0;
}

export async function getEnergyStats(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return { totalCost: 0, totalKwh: 0, carbonEmissionKg: 0 };
  
  const result = await db.select({
    totalCost: sql<number>`SUM(${energyConsumption.cost})`,
    totalPowerUsage: sql<number>`SUM(${energyConsumption.powerUsage})`
  })
  .from(energyConsumption)
  .innerJoin(devices, eq(energyConsumption.deviceId, devices.id))
  .where(
    and(
      eq(devices.userId, userId),
      gte(energyConsumption.timestamp, startDate),
      lte(energyConsumption.timestamp, endDate)
    )
  );
  
  const totalCost = result[0]?.totalCost || 0;
  const totalPowerUsage = result[0]?.totalPowerUsage || 0;
  
  // Convert watt-hours to kWh (assuming each record is 1 hour of usage)
  const totalKwh = totalPowerUsage / 1000;
  
  // Carbon emission factor: 0.5 kg CO2 per kWh (average global grid)
  const carbonEmissionKg = totalKwh * 0.5;
  
  return {
    totalCost,
    totalKwh: Math.round(totalKwh * 100) / 100,
    carbonEmissionKg: Math.round(carbonEmissionKg * 100) / 100
  };
}

export async function getMonthlyComparison(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  const months = [];
  
  // Get last 3 months
  for (let i = 2; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    
    const stats = await getEnergyStats(userId, monthStart, monthEnd);
    
    months.push({
      month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      monthIndex: now.getMonth() - i,
      ...stats
    });
  }
  
  return months;
}

// ============ Schedules ============

export async function createSchedule(schedule: InsertSchedule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schedules).values(schedule);
  return result;
}

export async function getDeviceSchedules(deviceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(schedules).where(eq(schedules.deviceId, deviceId));
}

export async function updateSchedule(scheduleId: number, updates: Partial<Schedule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(schedules).set({ ...updates, updatedAt: new Date() }).where(eq(schedules.id, scheduleId));
}

export async function deleteSchedule(scheduleId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(schedules).where(eq(schedules.id, scheduleId));
}

export async function getActiveSchedules() {
  const db = await getDb();
  if (!db) return [];
  return db.select()
    .from(schedules)
    .innerJoin(devices, eq(schedules.deviceId, devices.id))
    .where(eq(schedules.enabled, 1));
}

// ============ Agent Decisions ============

export async function logAgentDecision(decision: InsertAgentDecision) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(agentDecisions).values(decision);
}

export async function getRecentAgentDecisions(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select()
    .from(agentDecisions)
    .orderBy(desc(agentDecisions.timestamp))
    .limit(limit);
}

export async function getAgentDecisionsByDevice(deviceId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select()
    .from(agentDecisions)
    .where(eq(agentDecisions.deviceId, deviceId))
    .orderBy(desc(agentDecisions.timestamp))
    .limit(limit);
}

// ============ User Preferences ============

export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result[0];
}

export async function upsertUserPreferences(prefs: InsertUserPreference) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(userPreferences)
    .values(prefs)
    .onDuplicateKeyUpdate({
      set: {
        peakHourRate: prefs.peakHourRate,
        offPeakHourRate: prefs.offPeakHourRate,
        peakHoursStart: prefs.peakHoursStart,
        peakHoursEnd: prefs.peakHoursEnd,
        autoOptimization: prefs.autoOptimization,
        comfortPriority: prefs.comfortPriority,
        updatedAt: new Date()
      }
    });
}
