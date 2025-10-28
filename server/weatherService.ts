/**
 * Weather and Air Quality Service
 * Integrates with Singapore government APIs for real-time environmental data
 */

interface PSIReading {
  north: number;
  south: number;
  east: number;
  west: number;
  central: number;
  national: number;
}

interface PM25Reading {
  north: number;
  south: number;
  east: number;
  west: number;
  central: number;
}

interface WeatherReading {
  temperature: number;
  humidity: number;
  timestamp: string;
}

interface AirQualityData {
  psi: PSIReading;
  pm25: PM25Reading;
  timestamp: string;
  status: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  healthAdvice: string;
}

interface WeatherData {
  temperature: number;
  humidity: number;
  forecast: string;
  timestamp: string;
}

/**
 * Get current PSI (Pollutant Standards Index) readings
 */
export async function getPSI(): Promise<AirQualityData> {
  try {
    const response = await fetch('https://api-open.data.gov.sg/v2/real-time/api/psi');
    const data = await response.json();
    
    if (data.code !== 1 || !data.data?.items?.[0]) {
      throw new Error('Invalid PSI data response');
    }

    const item = data.data.items[0];
    const readings = item.readings.psi_twenty_four_hourly;
    const pm25Readings = item.readings.pm25_one_hourly;

    // Calculate national average
    const regions = ['north', 'south', 'east', 'west', 'central'] as const;
    const nationalPSI = Math.round(
      regions.reduce((sum, region) => sum + readings[region], 0) / regions.length
    );

    const psi: PSIReading = {
      north: readings.north,
      south: readings.south,
      east: readings.east,
      west: readings.west,
      central: readings.central,
      national: nationalPSI,
    };

    const pm25: PM25Reading = {
      north: pm25Readings.north,
      south: pm25Readings.south,
      east: pm25Readings.east,
      west: pm25Readings.west,
      central: pm25Readings.central,
    };

    const { status, healthAdvice } = getAirQualityStatus(nationalPSI);

    return {
      psi,
      pm25,
      timestamp: item.timestamp,
      status,
      healthAdvice,
    };
  } catch (error) {
    console.error('Failed to fetch PSI data:', error);
    // Return mock data for development
    return getMockAirQuality();
  }
}

/**
 * Get current weather data (temperature, humidity)
 */
export async function getWeather(): Promise<WeatherData> {
  try {
    // Fetch temperature
    const tempResponse = await fetch(
      'https://api-open.data.gov.sg/v2/real-time/api/air-temperature'
    );
    const tempData = await tempResponse.json();

    // Fetch humidity
    const humidityResponse = await fetch(
      'https://api-open.data.gov.sg/v2/real-time/api/relative-humidity'
    );
    const humidityData = await humidityResponse.json();

    if (tempData.code !== 1 || humidityData.code !== 1) {
      throw new Error('Invalid weather data response');
    }

    // Get average readings across all stations
    const tempReadings = tempData.data.readings;
    const avgTemp = tempReadings.reduce((sum: number, r: any) => sum + r.value, 0) / tempReadings.length;

    const humidityReadings = humidityData.data.readings;
    const avgHumidity = humidityReadings.reduce((sum: number, r: any) => sum + r.value, 0) / humidityReadings.length;

    const forecast = getWeatherForecast(avgTemp, avgHumidity);

    return {
      temperature: Math.round(avgTemp * 10) / 10,
      humidity: Math.round(avgHumidity),
      forecast,
      timestamp: tempData.data.timestamp,
    };
  } catch (error) {
    console.error('Failed to fetch weather data:', error);
    // Return mock data for development
    return getMockWeather();
  }
}

/**
 * Get sunrise and sunset times for Singapore
 */
export async function getSunTimes(): Promise<{ sunrise: string; sunset: string }> {
  try {
    // Singapore coordinates
    const lat = 1.3521;
    const lon = 103.8198;
    
    const response = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`
    );
    const data = await response.json();

    if (data.status !== 'OK') {
      throw new Error('Invalid sunrise-sunset API response');
    }

    // Convert to Singapore time (UTC+8)
    const sunrise = new Date(data.results.sunrise);
    const sunset = new Date(data.results.sunset);

    return {
      sunrise: sunrise.toLocaleTimeString('en-SG', { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'Asia/Singapore'
      }),
      sunset: sunset.toLocaleTimeString('en-SG', { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'Asia/Singapore'
      }),
    };
  } catch (error) {
    console.error('Failed to fetch sun times:', error);
    // Return typical Singapore sunrise/sunset times
    return {
      sunrise: '07:00',
      sunset: '19:00',
    };
  }
}

/**
 * Determine air quality status from PSI value
 */
function getAirQualityStatus(psi: number): { 
  status: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  healthAdvice: string;
} {
  if (psi <= 50) {
    return {
      status: 'Good',
      healthAdvice: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    };
  } else if (psi <= 100) {
    return {
      status: 'Moderate',
      healthAdvice: 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.',
    };
  } else if (psi <= 200) {
    return {
      status: 'Unhealthy',
      healthAdvice: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
    };
  } else if (psi <= 300) {
    return {
      status: 'Very Unhealthy',
      healthAdvice: 'Health alert: The risk of health effects is increased for everyone. Reduce prolonged or heavy outdoor exertion.',
    };
  } else {
    return {
      status: 'Hazardous',
      healthAdvice: 'Health warning of emergency conditions: everyone is more likely to be affected. Avoid outdoor activities.',
    };
  }
}

/**
 * Generate weather forecast description
 */
function getWeatherForecast(temp: number, humidity: number): string {
  if (temp > 32 && humidity > 70) {
    return 'Hot and humid with possible thunderstorms';
  } else if (temp > 32) {
    return 'Hot and sunny';
  } else if (temp > 28 && humidity > 80) {
    return 'Warm and humid with cloudy skies';
  } else if (humidity > 80) {
    return 'Cloudy with possible rain';
  } else if (temp < 26) {
    return 'Cool and pleasant';
  } else {
    return 'Partly cloudy';
  }
}

/**
 * Mock air quality data for development/fallback
 */
function getMockAirQuality(): AirQualityData {
  const mockPSI = 45; // Good air quality
  return {
    psi: {
      north: 42,
      south: 48,
      east: 45,
      west: 44,
      central: 46,
      national: mockPSI,
    },
    pm25: {
      north: 18,
      south: 22,
      east: 20,
      west: 19,
      central: 21,
    },
    timestamp: new Date().toISOString(),
    ...getAirQualityStatus(mockPSI),
  };
}

/**
 * Mock weather data for development/fallback
 */
function getMockWeather(): WeatherData {
  return {
    temperature: 30.5,
    humidity: 75,
    forecast: 'Partly cloudy with possible afternoon showers',
    timestamp: new Date().toISOString(),
  };
}
