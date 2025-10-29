# Smart Energy AI - Agentic Device Control 🏠⚡

> An intelligent energy management system powered by multi-agent AI that monitors device electricity usage, optimizes on/off schedules, and autonomously controls smart home devices for maximum energy efficiency and carbon reduction.

[![GitHub](https://img.shields.io/badge/GitHub-wleegt0702%2Fsmarter__home-blue)](https://github.com/wleegt0702/smarter_home)
[![Node.js](https://img.shields.io/badge/Node.js-22+-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.com/)

---

## 🌟 Features

### 🤖 Multi-Agent AI System
- **Monitor Agent**: Tracks real-time energy consumption and detects anomalies
- **Optimizer Agent**: Uses LLM reasoning (GPT-4o/Claude/DeepSeek) to generate optimal schedules
- **Controller Agent**: Executes device control commands with retry logic and error handling
- **Learning Agent**: Analyzes 90-day historical patterns and provides personalized recommendations

### 📱 Device Management (27 Pre-configured Devices)
- Living room aircon, bedroom lights, kitchen appliances
- Entertainment systems (Samsung TV, Prism TV, sound system, karaoke, disco lights)
- Cooling systems (main fridge, bar fridge, wine cooler, portable AC)
- Computing (AlienWare gaming PC, MacBook Pro, LG Gram laptop)
- Smart home (OSIM massage chair, air purifier, water heater, WiFi router)
- Manual and AI-controlled device operation with real-time status

### ⚡ Energy Optimization
- Peak/off-peak electricity pricing integration (Singapore rates)
- Cost-based schedule optimization with 90-day historical analysis
- Comfort vs. savings priority control (0-100% adjustable)
- Predictive scheduling based on usage patterns
- Monthly savings estimation and ROI calculation

### 🌍 Environmental Impact Tracking
- **Carbon Emissions Monitoring**: Track CO₂ footprint (kg) with real-time calculations
- **Month-on-Month Trends**: Compare energy, cost, and emissions across 3 months
- **Sustainability Scoring**: A+ to F rating with benchmark comparisons
- **Environmental Equivalents**: Car miles, trees needed for offset

### 🌤️ Smart Automation
- **Air Quality Integration**: Real-time Singapore PSI/PM2.5 monitoring
- **Smart Air Purifier Control**: Auto-activation based on air quality thresholds
- **Sunrise/Sunset Lighting**: AI-powered lighting schedules with occupancy detection
- **Smart AC Pre-cooling**: Temperature control with arrival-time optimization (max 27°C)
- **Weather-Responsive**: Temperature, humidity, and forecast integration

### 🔍 AI-Powered Insights
- **Sustainability Scoring**: A+ to F rating based on efficiency benchmarks
- **Anomaly Detection**: Identifies devices left on, phantom loads, consumption spikes
- **LLM Comparison Tool**: Compare GPT-4o, Claude, and DeepSeek for optimization quality
- **Simulation Engine**: Test different AI models and see projected savings
- **Export Reports**: Download sustainability reports in Markdown format

### 📊 Interactive Dashboard
- Real-time energy consumption monitoring with 90-day history
- Monthly cost tracking ($114.14 avg) and carbon emissions (309.3 kg CO₂)
- Environmental conditions card (air quality, temperature, humidity, weather)
- AI-generated insights and actionable recommendations
- Agent decision logging with full transparency

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 22+ ([Download](https://nodejs.org/))
- **MySQL/TiDB** database
- **Manus account** for authentication ([Sign up](https://manus.im))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/wleegt0702/smarter_home.git
   cd smarter_home
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Push database schema**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Access the app**
   ```
   http://localhost:3000
   ```

### First-Time Setup

1. **Login**: Click "Sign in" to authenticate with your Manus account
2. **Create Demo Data**: Click "Reset Demo Data (27 Devices)" to populate sample devices with 90-day history
3. **Configure Preferences**: Visit **Settings** to set electricity rates and optimization preferences
4. **Run Optimization**: Navigate to **AI Agents** and click "Run AI Optimization"
5. **Explore Features**: Check **Insights** for sustainability scoring and anomaly detection

---

## 📖 User Guide

### Dashboard
- **Overview Cards**: Total devices (27), monthly cost, carbon emissions, AI optimization status
- **Environmental Conditions**: Real-time Singapore air quality (PSI), temperature, humidity, weather
- **Month-on-Month Trends**: Track cost, emissions, and energy consumption across 3 months
- **Quick Actions**: Manage devices, run optimization, view insights, reset demo data

### Devices
- **Add/Edit/Delete**: Manage your smart home device registry
- **Manual Control**: Toggle devices on/off with instant feedback
- **Device Details**: View power rating, location, current status, and consumption

### AI Agents
- **Usage Insights**: View 90-day consumption patterns and trends
- **Optimization Results**: See AI-generated schedules and estimated savings
- **Agent Decisions**: Review decision logs with reasoning and confidence scores
- **Recommendations**: Get personalized energy-saving tips

### Automation
- **Smart AC Control**: Set target temperature (max 27°C) and arrival time for pre-cooling
- **Smart Lighting**: Configure sunrise/sunset-based lighting with occupancy detection
- **Air Quality Control**: Set PSI threshold for automatic air purifier activation
- **Occupancy Settings**: Define when people are home for smarter automation

### Simulation
- **LLM Comparison**: Test GPT-4o, Claude, and DeepSeek side-by-side
- **Savings Analysis**: See energy cost reductions for each model
- **Carbon Impact**: Compare CO₂ reduction across different AI models
- **ROI Calculation**: View LLM API cost vs. energy savings

### Insights
- **Sustainability Score**: A+ to F rating with strengths and improvement areas
- **Benchmark Comparison**: Compare vs. average and efficient households
- **Anomaly Alerts**: Real-time detection of unusual consumption patterns
- **Export Reports**: Download comprehensive sustainability reports

### Settings
- **Electricity Rates**: Peak (30¢/kWh) and off-peak (20¢/kWh) pricing
- **Peak Hours**: Define when peak pricing applies (9 AM - 10 PM)
- **Comfort Priority**: Balance savings (0%) vs. comfort (100%) - default 60%
- **Auto Optimization**: Enable/disable AI scheduling

---

## 🏗️ Architecture

### Technology Stack

**Frontend**
- **React 19** with TypeScript
- **Tailwind CSS 4** for styling
- **shadcn/ui** components
- **tRPC** for type-safe API calls
- **Wouter** for routing

**Backend**
- **Node.js 22** with Express 4
- **tRPC 11** for API layer
- **Drizzle ORM** for database
- **MySQL/TiDB** database
- **OpenAI API** for LLM integration

**AI & Integrations**
- **GPT-4o / Claude / DeepSeek** for agent reasoning
- **Singapore NEA API** for air quality (PSI/PM2.5)
- **Weather API** for temperature, humidity, forecast
- **Sunrise/Sunset API** for smart lighting

### Database Schema

```sql
-- Core Tables
users              # User accounts and authentication
devices            # Smart home device registry (27 devices)
energyConsumption  # Time-series usage data (90 days)
schedules          # AI-generated on/off schedules
agentDecisions     # AI decision logs with reasoning
userPreferences    # Optimization settings

-- Relationships
devices → energyConsumption (1:N)
devices → schedules (1:N)
users → userPreferences (1:1)
```

### Project Structure

```
smart-energy-ai/
├── client/                    # React frontend
│   └── src/
│       ├── pages/            # Dashboard, Devices, Agents, Automation, Simulation, Insights, Settings
│       ├── components/       # DashboardLayout, UI components
│       └── lib/trpc.ts       # tRPC client
├── server/                   # Backend API
│   ├── agents/              # AI agent implementations
│   │   ├── BaseAgent.ts     # Agent framework
│   │   ├── MonitorAgent.ts  # Energy tracking
│   │   ├── OptimizerAgent.ts # LLM-powered optimization
│   │   ├── ControllerAgent.ts # Device control
│   │   └── LearningAgent.ts  # Pattern analysis
│   ├── db.ts                # Database queries
│   ├── routers.ts           # tRPC API routes
│   ├── seedData.ts          # 27 devices + 90-day data
│   ├── weatherService.ts    # Air quality & weather
│   ├── sustainabilityScoring.ts # A+ to F rating
│   ├── anomalyDetection.ts  # AI anomaly detection
│   └── iotService.ts        # AWS IoT Core integration
├── drizzle/                 # Database schema
│   └── schema.ts
└── shared/                  # Shared types
```

---

## 🤖 AI Agent System

### How It Works

1. **Monitoring** (Monitor Agent)
   - Tracks device power usage every 30 minutes
   - Calculates costs based on time-of-day pricing
   - Detects anomalies (devices left on, phantom loads, spikes)

2. **Analysis** (Learning Agent)
   - Analyzes 90-day historical data
   - Identifies usage patterns and trends
   - Calculates peak hour usage percentage
   - Estimates potential savings opportunities

3. **Optimization** (Optimizer Agent)
   - Uses LLM reasoning (GPT-4o/Claude/DeepSeek) to generate schedules
   - Considers: electricity pricing, comfort priority, device types, usage patterns
   - Outputs: Optimal on/off schedules with reasoning
   - Respects: Critical devices (fridges, routers) never auto-controlled

4. **Execution** (Controller Agent)
   - Implements AI-generated schedules
   - Controls devices via MQTT, Home Assistant, or AWS IoT Core
   - Retry logic with exponential backoff
   - Logs all actions for audit trail

5. **Learning** (Continuous Improvement)
   - Adapts to user manual overrides
   - Refines recommendations based on feedback
   - Updates usage pattern models
   - Improves comfort vs. savings balance

### LLM Integration

Each agent uses structured LLM calls:

```typescript
const response = await invokeLLM({
  messages: [
    { role: "system", content: "You are an energy optimization expert..." },
    { role: "user", content: `Analyze this data: ${JSON.stringify(data)}` }
  ],
  response_format: {
    type: "json_schema",
    json_schema: {
      name: "optimization_result",
      schema: { /* structured output */ }
    }
  }
});
```

**Benefits:**
- ✅ Structured JSON outputs for reliability
- ✅ Explainable reasoning for transparency
- ✅ Context-aware optimization
- ✅ Natural language insights

---

## 🔌 Device Integration Options

### Option 1: Simulated Devices (Default)
- Built-in simulation for testing
- 27 pre-configured devices with realistic power ratings
- 90-day historical data generation
- Perfect for development and demo

### Option 2: AWS IoT Core (Recommended for Production)
- Connect real ESP32, Raspberry Pi, or smart plugs
- MQTT over TLS for secure communication
- Device Shadows for offline state management
- Only **~$2/month** for 27 devices

**Setup Guide:** See `AWS_DEPLOYMENT_GUIDE.md`

### Option 3: Home Assistant
- Integrate with existing Home Assistant setup
- Support for 1000+ device types (Xiaomi, Philips Hue, etc.)
- Local control without cloud dependency

**Integration:**
```typescript
// In server/agents/ControllerAgent.ts
async executeControl(deviceId: number, action: string) {
  const response = await fetch('http://homeassistant.local:8123/api/services/switch/turn_on', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.HA_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ entity_id: `switch.device_${deviceId}` })
  });
}
```

### Option 4: Direct MQTT
- Set up MQTT broker (Mosquitto)
- Configure device MQTT topics
- Update `ControllerAgent.ts` to publish commands

---

## ☁️ Deployment Options

### Option 1: Manus Platform (Easiest)
1. Click **"Publish"** button in Management UI
2. Get permanent URL: `https://your-app.manus.space`
3. Optional: Bind custom domain

**Pros:** Zero config, database included, auto-scaling, free tier

### Option 2: AWS Elastic Beanstalk
```bash
eb init -p node.js-18 smart-energy-ai
eb create smart-energy-prod --database.engine mysql
eb deploy
```

**Cost:** ~$30-50/month | **Best for:** Production with auto-scaling

### Option 3: AWS EC2 + RDS
```bash
# SSH into EC2
ssh -i key.pem ubuntu@ec2-ip

# Install Node.js, PM2, Nginx
# Clone repo, install deps, start with PM2
pm2 start server/_core/index.ts --name smart-energy
```

**Cost:** ~$15-25/month | **Best for:** Cost-effective, full control

### Option 4: Vercel (Frontend) + Railway (Backend)
- Deploy frontend to Vercel (free tier)
- Deploy backend to Railway ($5/month)
- Use PlanetScale for MySQL (free tier)

**Cost:** ~$5-10/month | **Best for:** Hobby projects

**Detailed Guide:** See `AWS_DEPLOYMENT_GUIDE.md`

---

## 🌐 AWS IoT Core Integration

### Why IoT Core?

- ✅ **Real Device Control**: Connect actual smart home devices
- ✅ **MQTT Protocol**: Industry-standard IoT communication
- ✅ **Device Shadows**: Maintain state even when offline
- ✅ **Scalability**: Handle millions of devices
- ✅ **Security**: Certificate-based authentication
- ✅ **Cost-Effective**: ~$2/month for 27 devices

### Architecture

```
Smart Devices (ESP32/RPi)
    ↓ MQTT over TLS
AWS IoT Core (Device Gateway + Message Broker)
    ↓ Device Shadows
Your Web App (Node.js Backend)
    ↓ WebSocket
Users (React Dashboard)
```

### Quick Setup

1. **Create IoT Things** in AWS Console
2. **Install SDK**: `npm install aws-iot-device-sdk-v2`
3. **Update Backend**: Use `server/iotService.ts`
4. **Program Devices**: Flash ESP32 with MQTT client code

**Complete Guide:** See `AWS_DEPLOYMENT_GUIDE.md` for step-by-step instructions

---

## 📊 Energy Optimization Algorithm

The Optimizer Agent considers multiple factors:

### Input Factors
- **Device Power Rating**: Higher-power devices prioritized (aircon: 2000W, lights: 60W)
- **Electricity Pricing**: Peak (30¢/kWh) vs. off-peak (20¢/kWh) differential
- **User Comfort**: Comfort priority setting (0-100%, default 60%)
- **Historical Usage**: 90-day pattern analysis
- **Device Type**: Critical devices (fridges, routers, chargers) never auto-controlled
- **Time of Day**: Peak hours (9 AM - 10 PM) vs. off-peak
- **Occupancy**: Only control devices when people are home

### Optimization Goals
1. **Minimize Cost**: Shift high-power devices to off-peak hours
2. **Maintain Comfort**: Respect user preferences and lifestyle
3. **Reduce Carbon**: Lower overall energy consumption
4. **Learn Patterns**: Adapt to user behavior over time

### Example Optimization

**Before AI:**
- Aircon runs 9 AM - 11 PM (peak hours): $3.60/day
- Water heater heats 7 AM - 9 AM (peak): $0.60/day
- **Total: $126/month**

**After AI (60% comfort):**
- Aircon pre-cools 8:30 AM, runs 9 AM - 10 PM: $3.30/day
- Water heater heats 6 AM - 8 AM (off-peak): $0.40/day
- Gaming PC suggested off-peak gaming hours
- **Total: $106/month | Savings: $20/month (16%)**

---

## 🌍 Sustainability Features

### Carbon Emissions Tracking
- **Real-time Calculation**: 0.5 kg CO₂ per kWh (Singapore grid average)
- **Monthly Totals**: Track CO₂ footprint over time
- **Environmental Equivalents**: 
  - Driving distance (2.5 km per kg CO₂)
  - Trees needed for offset (20 kg CO₂ per tree per year)

### Sustainability Scoring (A+ to F)

**Scoring Factors:**
- Energy efficiency (kWh per month)
- Peak hour usage percentage
- Carbon intensity
- Device optimization potential

**Benchmarks:**
- **A+ (90-100)**: Top 5% most efficient homes
- **A (80-89)**: Top 10% efficient homes
- **B (70-79)**: Above average efficiency
- **C (60-69)**: Average efficiency
- **D (50-59)**: Below average
- **F (0-49)**: Significant improvement needed

**Example Score:**
```
Grade: B (75/100)
Category: Above Average Efficiency

Strengths:
- Low peak hour usage (35%)
- Efficient device usage patterns
- Good carbon intensity

Improvements:
- Reduce overall consumption by 15%
- Shift more usage to off-peak hours
- Consider upgrading to energy-efficient appliances
```

### Anomaly Detection

**Types Detected:**
1. **Devices Left On**: Devices running longer than usual
2. **Phantom Loads**: Standby power consumption
3. **Consumption Spikes**: Unusual power usage patterns

**Alert Example:**
```
⚠️ High Severity
Kitchen Kettle left on for 3 hours
Estimated waste: $0.45
Recommendation: Turn off immediately
```

---

## 🔐 Security & Privacy

### Authentication
- **OAuth 2.0** via Manus platform
- **JWT tokens** for session management
- **Role-based access**: Admin vs. user permissions

### Data Privacy
- All usage data stored in **your database**
- No third-party data sharing
- Energy data never leaves your infrastructure
- LLM calls use anonymized data (no personal info)

### User Control
- **Manual override** always takes precedence over AI
- **Disable AI** anytime in settings
- **Audit trail**: All AI decisions logged with reasoning
- **Data export**: Download your data anytime

### Device Security
- **Certificate-based auth** for IoT devices (AWS IoT Core)
- **TLS encryption** for all communications
- **Device shadows** prevent unauthorized access
- **Retry limits** prevent brute force attacks

---

## 🛠️ Development

### Running Tests

```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Type checking
pnpm type-check
```

### Database Migrations

```bash
# Generate migration
pnpm drizzle-kit generate

# Apply migration
pnpm db:push

# View database
pnpm drizzle-kit studio
```

### Environment Variables

```bash
# Required
DATABASE_URL=mysql://user:pass@host:3306/dbname
JWT_SECRET=your-random-secret-key

# Optional (auto-configured in Manus)
OAUTH_SERVER_URL=https://api.manus.im
VITE_APP_TITLE=Smart Energy AI
VITE_APP_LOGO=https://your-logo-url.com/logo.png
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.manus.im
```

### Adding New Devices

1. **Add to seed data** (`server/seedData.ts`):
```typescript
{
  name: "Smart Plug 1",
  type: "plug",
  powerRating: 100,
  location: "Living Room",
  status: "off"
}
```

2. **Reset demo data** in dashboard
3. **Device appears** in Devices page

### Extending AI Agents

Create new agent in `server/agents/`:

```typescript
import { BaseAgent } from './BaseAgent';

export class CustomAgent extends BaseAgent {
  async analyze(data: any) {
    const result = await this.callLLM({
      messages: [
        { role: "system", content: "You are a custom agent..." },
        { role: "user", content: JSON.stringify(data) }
      ]
    });
    
    return result;
  }
}
```

---

## 📝 Roadmap

### Completed ✅
- [x] Multi-agent AI system with 4 specialized agents
- [x] 27 device types with 90-day historical data
- [x] Carbon emissions tracking and month-on-month trends
- [x] Singapore air quality integration (PSI/PM2.5)
- [x] Smart automation (AC, lighting, air purifier)
- [x] Sustainability scoring (A+ to F)
- [x] AI anomaly detection
- [x] LLM comparison tool (GPT-4o, Claude, DeepSeek)
- [x] Export reports functionality
- [x] AWS IoT Core integration guide

### In Progress 🚧
- [ ] Real-time WebSocket updates for device status
- [ ] Push notifications for high consumption and air quality alerts
- [ ] Dynamic electricity pricing integration
- [ ] Energy savings goals with progress tracking

### Future Enhancements 🔮
- [ ] Mobile app (React Native)
- [ ] Voice control (Alexa, Google Assistant)
- [ ] Solar panel integration
- [ ] Battery storage optimization
- [ ] Multi-home support
- [ ] Energy provider API integration
- [ ] Machine learning for usage prediction
- [ ] Community energy comparison (anonymized)

---

## 🤝 Contributing

Contributions are welcome! This project showcases agentic AI for energy management.

### How to Contribute

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use tRPC for type-safe APIs
- Write tests for new features
- Update documentation
- Maintain code quality with ESLint

---

## 📄 License

MIT License - feel free to use this project as a foundation for your own smart energy system.

```
MIT License

Copyright (c) 2025 Smart Energy AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **Platform**: Built with [Manus](https://manus.im)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com)
- **AI Models**: OpenAI GPT-4o, Anthropic Claude, DeepSeek
- **Data Sources**: 
  - Singapore NEA (Air Quality)
  - OpenWeatherMap (Weather)
  - Sunrise-Sunset.org (Solar times)

---

## 📞 Support & Contact

- **GitHub Issues**: [Report bugs or request features](https://github.com/wleegt0702/smarter_home/issues)
- **Documentation**: See `AWS_DEPLOYMENT_GUIDE.md` for deployment help
- **Email**: wayno110@gmail.com

---

## 📸 Screenshots

### Dashboard
![Dashboard showing energy overview, environmental conditions, and month-on-month trends]

### Devices
![Device management interface with 27 smart home devices]

### AI Agents
![AI optimization results with insights and recommendations]

### Automation
![Smart automation controls for AC, lighting, and air quality]

### Simulation
![LLM comparison tool showing GPT-4o, Claude, and DeepSeek results]

### Insights
![Sustainability scoring and anomaly detection]

---

**Built with ❤️ for a sustainable future 🌍**

**Note**: This application uses simulated devices by default. For production use with real smart home devices, integrate with AWS IoT Core, Home Assistant, or your device manufacturer's API. See `AWS_DEPLOYMENT_GUIDE.md` for detailed instructions.
