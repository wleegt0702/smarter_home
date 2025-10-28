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

  // Generate historical energy consumption data (last 7 days)
  const now = new Date();
  const daysToGenerate = 7;
  
  for (const device of createdDevices) {
    // Generate random usage patterns
    for (let day = 0; day < daysToGenerate; day++) {
      const recordsPerDay = Math.floor(Math.random() * 10) + 5; // 5-15 records per day
      
      for (let i = 0; i < recordsPerDay; i++) {
        const timestamp = new Date(now.getTime() - (day * 24 * 60 * 60 * 1000) - (Math.random() * 24 * 60 * 60 * 1000));
        
        // Simulate varying power usage (0-100% of rated power)
        const powerUsage = Math.floor(Math.random() * device.powerRating);
        
        // Calculate cost (simplified)
        const hour = timestamp.getHours();
        const isPeakHour = hour >= 18 && hour <= 22;
        const rate = isPeakHour ? 30 : 15;
        const cost = Math.round((powerUsage / 1000) * rate);
        
        await recordEnergyConsumption({
          deviceId: device.id,
          timestamp,
          powerUsage,
          cost,
          agentControlled: Math.random() > 0.7 ? 1 : 0 // 30% AI controlled
        });
      }
    }
    
    console.log(`[Seed] Generated energy history for: ${device.name}`);
  }

  console.log(`[Seed] Demo data creation complete!`);
  return createdDevices;
}
