import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Device management
  devices: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserDevices } = await import('./db');
      return getUserDevices(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        type: z.enum(["aircon", "light", "kettle", "vacuum", "blinds", "other"]),
        powerRating: z.number(),
        location: z.string().optional(),
        mqttTopic: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createDevice } = await import('./db');
        await createDevice({
          userId: ctx.user.id,
          ...input,
          status: "off",
          isSimulated: 1
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ deviceId: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteDevice } = await import('./db');
        await deleteDevice(input.deviceId);
        return { success: true };
      }),
    control: protectedProcedure
      .input(z.object({
        deviceId: z.number(),
        action: z.enum(["on", "off"])
      }))
      .mutation(async ({ input }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.controlDevice(input.deviceId, input.action, false);
      }),
  }),

  // Energy monitoring
  energy: router({
    deviceHistory: protectedProcedure
      .input(z.object({
        deviceId: z.number(),
        days: z.number().default(7)
      }))
      .query(async ({ input }) => {
        const { getDeviceEnergyHistory } = await import('./db');
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - input.days * 24 * 60 * 60 * 1000);
        return getDeviceEnergyHistory(input.deviceId, startDate, endDate);
      }),
    totalCost: protectedProcedure
      .input(z.object({
        days: z.number().default(30)
      }))
      .query(async ({ ctx, input }) => {
        const { getTotalEnergyCost } = await import('./db');
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - input.days * 24 * 60 * 60 * 1000);
        const cost = await getTotalEnergyCost(ctx.user.id, startDate, endDate);
        return { cost };
      }),
    stats: protectedProcedure
      .input(z.object({
        days: z.number().default(30)
      }))
      .query(async ({ ctx, input }) => {
        const { getEnergyStats } = await import('./db');
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - input.days * 24 * 60 * 60 * 1000);
        return getEnergyStats(ctx.user.id, startDate, endDate);
      }),
    monthlyComparison: protectedProcedure
      .query(async ({ ctx }) => {
        const { getMonthlyComparison } = await import('./db');
        return getMonthlyComparison(ctx.user.id);
      }),
  }),

  // Schedules
  schedules: router({
    list: protectedProcedure
      .input(z.object({ deviceId: z.number() }))
      .query(async ({ input }) => {
        const { getDeviceSchedules } = await import('./db');
        return getDeviceSchedules(input.deviceId);
      }),
    create: protectedProcedure
      .input(z.object({
        deviceId: z.number(),
        action: z.enum(["on", "off"]),
        scheduledTime: z.string(),
        daysOfWeek: z.array(z.number()),
        enabled: z.number().default(1)
      }))
      .mutation(async ({ input }) => {
        const { createSchedule } = await import('./db');
        await createSchedule({
          ...input,
          daysOfWeek: JSON.stringify(input.daysOfWeek),
          createdBy: "user",
          optimizationScore: 0
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ scheduleId: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteSchedule } = await import('./db');
        await deleteSchedule(input.scheduleId);
        return { success: true };
      }),
  }),

  // AI Agents
  agents: router({
    optimize: protectedProcedure
      .input(z.object({
        deviceIds: z.array(z.number()).optional()
      }))
      .mutation(async ({ ctx, input }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.optimizeSchedules(ctx.user.id, input.deviceIds);
      }),
    analyzePatterns: protectedProcedure
      .query(async ({ ctx }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.analyzePatterns(ctx.user.id);
      }),
    getRecommendations: protectedProcedure
      .query(async ({ ctx }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.getRecommendations(ctx.user.id);
      }),
    analyzeSavings: protectedProcedure
      .query(async ({ ctx }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.analyzeSavings(ctx.user.id);
      }),
    fullOptimization: protectedProcedure
      .mutation(async ({ ctx }) => {
        const { agentOrchestrator } = await import('./agents/AgentOrchestrator');
        return agentOrchestrator.runFullOptimization(ctx.user.id);
      }),
    decisions: protectedProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ input }) => {
        const { getRecentAgentDecisions } = await import('./db');
        return getRecentAgentDecisions(input.limit);
      }),
  }),

  // Seed data (for demo)
  seed: router({
    createDemo: protectedProcedure
      .mutation(async ({ ctx }) => {
        const { getUserDevices, deleteDevice } = await import('./db');
        const { seedDemoData } = await import('./seedData');
        
        // Delete all existing devices first
        const existingDevices = await getUserDevices(ctx.user.id);
        for (const device of existingDevices) {
          await deleteDevice(device.id);
        }
        
        // Create new demo data
        const devices = await seedDemoData(ctx.user.id);
        return { success: true, devicesCreated: devices.length, devicesDeleted: existingDevices.length };
      }),
    resetDemo: protectedProcedure
      .mutation(async ({ ctx }) => {
        const { getUserDevices, deleteDevice } = await import('./db');
        const { seedDemoData } = await import('./seedData');
        
        // Delete all existing devices
        const existingDevices = await getUserDevices(ctx.user.id);
        for (const device of existingDevices) {
          await deleteDevice(device.id);
        }
        
        // Create new demo data
        const devices = await seedDemoData(ctx.user.id);
        return { success: true, devicesCreated: devices.length, devicesDeleted: existingDevices.length };
      }),
  }),

  // Weather and Air Quality
  weather: router({ airQuality: publicProcedure
      .query(async () => {
        const { getPSI } = await import('./weatherService');
        return getPSI();
      }),
    current: publicProcedure
      .query(async () => {
        const { getWeather } = await import('./weatherService');
        return getWeather();
      }),
    sunTimes: publicProcedure
      .query(async () => {
        const { getSunTimes } = await import('./weatherService');
        return getSunTimes();
      }),
  }),

  // Sustainability & Anomalies
  sustainability: router({
    getScore: protectedProcedure
      .query(async ({ ctx }) => {
        const { getEnergyStats, getUserDevices } = await import('./db');
        const { calculateSustainabilityScore } = await import('./sustainabilityScoring');
        
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        const stats = await getEnergyStats(ctx.user.id, startDate, endDate);
        const devices = await getUserDevices(ctx.user.id);
        
        const activeDevices = devices.filter(d => d.status === 'on').length;
        
        return calculateSustainabilityScore({
          totalEnergyKwh: stats.totalKwh,
          totalCost: stats.totalCost,
          carbonEmissionKg: stats.carbonEmissionKg,
          peakUsagePercent: 0, // TODO: Calculate from peak hour data
          deviceCount: devices.length,
          activeDeviceCount: activeDevices,
        });
      }),
    getReport: protectedProcedure
      .query(async ({ ctx }) => {
        const { getEnergyStats, getUserDevices } = await import('./db');
        const { calculateSustainabilityScore, generateSustainabilityReport } = await import('./sustainabilityScoring');
        
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        const stats = await getEnergyStats(ctx.user.id, startDate, endDate);
        const devices = await getUserDevices(ctx.user.id);
        
        const activeDevices = devices.filter(d => d.status === 'on').length;
        const metrics = {
          totalEnergyKwh: stats.totalKwh,
          totalCost: stats.totalCost,
          carbonEmissionKg: stats.carbonEmissionKg,
          peakUsagePercent: 0, // TODO: Calculate from peak hour data
          deviceCount: devices.length,
          activeDeviceCount: activeDevices,
        };
        
        const score = calculateSustainabilityScore(metrics);
        const report = generateSustainabilityReport(score, metrics);
        
        return { report };
      }),
  }),

  anomalies: router({
    detect: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserDevices } = await import('./db');
        const { detectDevicesLeftOn, detectPhantomLoads } = await import('./anomalyDetection');
        
        const devices = await getUserDevices(ctx.user.id);
        
        // Mock patterns for demo (in production, calculate from historical data)
        const patterns = devices.map(d => ({
          deviceId: d.id,
          deviceName: d.name,
          avgPowerUsage: d.powerRating,
          avgDailyRuntime: d.status === 'on' ? 8 : 2,
          typicalOnTimes: ['09:00', '18:00'],
          lastSeenActive: new Date(Date.now() - (d.status === 'on' ? 2 : 24) * 60 * 60 * 1000),
        }));
        
        const deviceConsumption = devices.map(d => ({
          deviceId: d.id,
          deviceName: d.name,
          powerUsage: d.status === 'off' ? Math.random() * 10 : d.powerRating,
          status: d.status,
        }));
        
        const leftOnAlerts = detectDevicesLeftOn(patterns, new Date());
        const phantomAlerts = detectPhantomLoads(deviceConsumption);
        
        return [...leftOnAlerts, ...phantomAlerts];
      }),
  }),

  // User preferences
  preferences: router({
    get: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserPreferences, upsertUserPreferences } = await import('./db');
        let prefs = await getUserPreferences(ctx.user.id);
        
        // Create default preferences if they don't exist
        if (!prefs) {
          await upsertUserPreferences({
            userId: ctx.user.id,
            peakHourRate: 30,
            offPeakHourRate: 15,
            peakHoursStart: "18:00",
            peakHoursEnd: "22:00",
            autoOptimization: 1,
            comfortPriority: 50
          });
          prefs = await getUserPreferences(ctx.user.id);
        }
        
        return prefs;
      }),
    update: protectedProcedure
      .input(z.object({
        peakHourRate: z.number().optional(),
        offPeakHourRate: z.number().optional(),
        peakHoursStart: z.string().optional(),
        peakHoursEnd: z.string().optional(),
        autoOptimization: z.number().optional(),
        comfortPriority: z.number().optional(),
        // Smart automation fields
        targetAcTemp: z.number().optional(),
        arriveHomeTime: z.string().optional(),
        preCoolingEnabled: z.number().optional(),
        autoLightingEnabled: z.number().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        occupancyDetection: z.number().optional(),
        autoPurifierEnabled: z.number().optional(),
        airQualityThreshold: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { upsertUserPreferences, getUserPreferences } = await import('./db');
        const existing = await getUserPreferences(ctx.user.id);
        await upsertUserPreferences({
          userId: ctx.user.id,
          peakHourRate: input.peakHourRate ?? existing?.peakHourRate ?? 30,
          offPeakHourRate: input.offPeakHourRate ?? existing?.offPeakHourRate ?? 15,
          peakHoursStart: input.peakHoursStart ?? existing?.peakHoursStart ?? "18:00",
          peakHoursEnd: input.peakHoursEnd ?? existing?.peakHoursEnd ?? "22:00",
          autoOptimization: input.autoOptimization ?? existing?.autoOptimization ?? 1,
          comfortPriority: input.comfortPriority ?? existing?.comfortPriority ?? 50,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
