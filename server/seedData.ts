/**
 * Seed data for demo purposes
 * Creates sample devices and energy consumption data
 */

import { createDevice, recordEnergyConsumption, upsertUserPreferences } from "./db";

export async function seedDemoData(userId: number) {
  console.log(`[Seed] Creating demo data for user ${userId}...`);

  // Create user preferences
  await upsertUserPreferences({
    userId,
    peakHourRate: 30,
    offPeakHourRate: 15,
    peakHoursStart: "18:00",
    peakHoursEnd: "22:00",
    autoOptimization: 1,
    comfortPriority: 60
  });

  // Create demo devices
  const devices = [
    // Original devices
    {
      userId,
      name: "Living Room Aircon",
      type: "aircon" as const,
      powerRating: 2000,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Bedroom Light",
      type: "light" as const,
      powerRating: 60,
      location: "Bedroom",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Kitchen Kettle",
      type: "kettle" as const,
      powerRating: 1500,
      location: "Kitchen",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Robot Vacuum",
      type: "vacuum" as const,
      powerRating: 800,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Window Blinds",
      type: "blinds" as const,
      powerRating: 50,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Hallway Light",
      type: "light" as const,
      powerRating: 40,
      location: "Hallway",
      status: "off" as const,
      isSimulated: 1
    },
    // New devices
    {
      userId,
      name: "Washing Machine",
      type: "other" as const,
      powerRating: 1200,
      location: "Laundry Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "OSIM Massage Chair",
      type: "other" as const,
      powerRating: 300,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Samsung TV",
      type: "other" as const,
      powerRating: 150,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Prism TV",
      type: "other" as const,
      powerRating: 120,
      location: "Bedroom",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Sound System",
      type: "other" as const,
      powerRating: 200,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Karaoke Set",
      type: "other" as const,
      powerRating: 250,
      location: "Entertainment Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Disco Lights",
      type: "light" as const,
      powerRating: 100,
      location: "Entertainment Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Ambient Lights",
      type: "light" as const,
      powerRating: 30,
      location: "Living Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Main Fridge",
      type: "other" as const,
      powerRating: 150,
      location: "Kitchen",
      status: "on" as const, // Fridges should always be on
      isSimulated: 1
    },
    {
      userId,
      name: "Bar Fridge",
      type: "other" as const,
      powerRating: 80,
      location: "Entertainment Room",
      status: "on" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Wine Cooler",
      type: "other" as const,
      powerRating: 100,
      location: "Dining Room",
      status: "on" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "AlienWare Gaming PC",
      type: "other" as const,
      powerRating: 500,
      location: "Study Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Water Heater",
      type: "other" as const,
      powerRating: 3000,
      location: "Bathroom",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Macbook Pro Laptop",
      type: "other" as const,
      powerRating: 100,
      location: "Study Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "LG Gram Laptop",
      type: "other" as const,
      powerRating: 65,
      location: "Bedroom",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Wifi Router",
      type: "other" as const,
      powerRating: 20,
      location: "Study Room",
      status: "on" as const, // Router should always be on
      isSimulated: 1
    },
    {
      userId,
      name: "NetGear Access Point",
      type: "other" as const,
      powerRating: 15,
      location: "Hallway",
      status: "on" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Induction Cooker",
      type: "other" as const,
      powerRating: 2000,
      location: "Kitchen",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Air Purifier",
      type: "other" as const,
      powerRating: 60,
      location: "Bedroom",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Portable Air Conditioner",
      type: "aircon" as const,
      powerRating: 1200,
      location: "Study Room",
      status: "off" as const,
      isSimulated: 1
    },
    {
      userId,
      name: "Phone Chargers",
      type: "other" as const,
      powerRating: 25,
      location: "Bedroom",
      status: "on" as const,
      isSimulated: 1
    }
  ];

  const createdDevices = [];
  for (let i = 0; i < devices.length; i++) {
    const device = devices[i];
    await createDevice(device);
    // Assume sequential IDs starting from 1 for demo purposes
    createdDevices.push({ ...device, id: i + 1 });
    console.log(`[Seed] Created device: ${device.name}`);
  }

  // Generate historical energy consumption data (last 30 days with realistic patterns)
  const now = new Date();
  const daysToGenerate = 30;
  
  for (const device of createdDevices) {
    console.log(`[Seed] Generating 30-day history for: ${device.name}`);
    
    for (let daysAgo = daysToGenerate; daysAgo >= 0; daysAgo--) {
      const date = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      // Generate realistic usage patterns based on device type
      let usageHours: number[] = [];
      
      // Always-on devices
      if (['Main Fridge', 'Bar Fridge', 'Wine Cooler', 'Wifi Router', 'NetGear Access Point', 'Phone Chargers'].includes(device.name)) {
        usageHours = Array.from({length: 24}, (_, i) => i); // All 24 hours
      }
      // Air conditioners - hot hours
      else if (device.type === 'aircon') {
        usageHours = isWeekend ? [10,11,12,13,14,15,19,20,21,22,23] : [19,20,21,22,23];
      }
      // Lights - morning and evening
      else if (device.type === 'light') {
        usageHours = [6,7,18,19,20,21,22,23];
      }
      // Water heater - morning showers
      else if (device.name === 'Water Heater') {
        usageHours = [6,7,8];
      }
      // Entertainment - evening
      else if (['Samsung TV', 'Prism TV', 'Sound System', 'Karaoke Set', 'Disco Lights', 'OSIM Massage Chair'].includes(device.name)) {
        usageHours = isWeekend ? [14,15,16,19,20,21,22] : [19,20,21,22];
      }
      // Computers - work + evening
      else if (['AlienWare Gaming PC', 'Macbook Pro Laptop', 'LG Gram Laptop'].includes(device.name)) {
        usageHours = isWeekend ? [10,11,14,15,20,21,22] : [9,10,11,14,15,16,20,21,22];
      }
      // Kitchen - meal times
      else if (['Kitchen Kettle', 'Induction Cooker'].includes(device.name)) {
        usageHours = [7,12,18];
      }
      // Washing machine - weekends mostly
      else if (device.name === 'Washing Machine') {
        usageHours = isWeekend ? [10,14] : Math.random() > 0.7 ? [19] : [];
      }
      // Vacuum - occasional
      else if (device.name === 'Robot Vacuum') {
        usageHours = Math.random() > 0.5 ? [10] : [];
      }
      // Air purifier - continuous during day
      else if (device.name === 'Air Purifier') {
        usageHours = [8,9,10,11,12,13,14,15,16,17,18,19,20,21,22];
      }
      // Other devices - random usage
      else {
        const count = Math.floor(Math.random() * 3) + 1;
        usageHours = Array.from({length: count}, () => Math.floor(Math.random() * 16) + 7);
      }
      
      // Record consumption for each usage hour
      for (const hour of usageHours) {
        const timestamp = new Date(date);
        timestamp.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
        
        const isPeakHour = hour >= 18 && hour < 22;
        const rate = isPeakHour ? 30 : 15; // cents per kWh
        const energyKwh = device.powerRating / 1000;
        
        // Duration varies by device type
        let duration = 60; // default 1 hour
        if (['Kitchen Kettle', 'Induction Cooker'].includes(device.name)) {
          duration = 15; // 15 minutes
        } else if (device.name === 'Water Heater') {
          duration = 30; // 30 minutes
        } else if (device.name === 'Washing Machine') {
          duration = 90; // 1.5 hours
        }
        
        const cost = Math.round(energyKwh * (duration / 60) * rate);
        
        await recordEnergyConsumption({
          deviceId: device.id,
          timestamp,
          powerUsage: device.powerRating,
          cost,
          agentControlled: 0 // Historical data is manual
        });
      }
    }
  }

  console.log(`[Seed] Demo data creation complete!`);
  return createdDevices;
}
