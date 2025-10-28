# Smart Energy AI - Agentic Device Control

An intelligent energy management system powered by multi-agent AI that monitors device electricity usage, optimizes on/off schedules, and autonomously controls smart home devices for maximum energy efficiency.

## 🌟 Features

### Multi-Agent AI System
- **Monitor Agent**: Tracks real-time energy consumption and detects anomalies
- **Optimizer Agent**: Uses LLM reasoning to generate optimal on/off schedules
- **Controller Agent**: Executes device control commands with retry logic
- **Learning Agent**: Analyzes patterns and provides personalized recommendations

### Device Management
- Add, edit, and delete smart home devices
- Support for multiple device types (aircon, lights, kettle, vacuum, blinds)
- Manual and AI-controlled device operation
- Real-time device status monitoring

### Energy Optimization
- Peak/off-peak electricity pricing integration
- Cost-based schedule optimization
- Comfort vs. savings priority control
- Historical usage pattern analysis
- Predictive scheduling based on user behavior

### Interactive Dashboard
- Real-time energy consumption monitoring
- Monthly cost tracking and visualization
- AI-generated insights and recommendations
- Savings opportunity analysis
- Agent decision logging and transparency

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- MySQL/TiDB database
- Manus account for authentication

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables (automatically configured in Manus platform)

4. Push database schema:
   ```bash
   pnpm db:push
   ```

5. Start development server:
   ```bash
   pnpm dev
   ```

### First-Time Setup

1. **Login**: Click "Sign in" to authenticate with your Manus account
2. **Create Demo Data**: Click "Create Demo Data" on the dashboard to populate sample devices
3. **Configure Preferences**: Visit Settings to set your electricity rates and optimization preferences
4. **Run Optimization**: Click "Run AI Optimization" to let AI agents create optimal schedules

## 📖 Usage Guide

### Managing Devices

Navigate to **Devices** to:
- Add new devices with name, type, power rating, and location
- Turn devices on/off manually
- Delete devices you no longer need

### AI Optimization

Navigate to **AI Agents** to:
- View usage patterns and insights
- Get personalized energy-saving recommendations
- Analyze savings opportunities
- Review AI agent decision logs

### Settings

Configure your preferences:
- **Electricity Rates**: Set peak and off-peak rates (cents/kWh)
- **Peak Hours**: Define when peak pricing applies
- **Auto Optimization**: Enable/disable AI scheduling
- **Comfort Priority**: Balance between savings (0%) and comfort (100%)

## 🏗️ Architecture

### Backend (Node.js + tRPC)
- **Database**: MySQL with Drizzle ORM
- **API**: Type-safe tRPC procedures
- **AI Integration**: OpenAI GPT-4.1-mini for agent reasoning
- **Authentication**: Manus OAuth

### Frontend (React + TypeScript)
- **UI Framework**: React 19 with Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: tRPC React Query
- **Routing**: Wouter

### Database Schema
- `users`: User accounts and authentication
- `devices`: Smart home device registry
- `energyConsumption`: Time-series energy usage data
- `schedules`: Automated on/off schedules
- `agentDecisions`: AI agent decision logs
- `userPreferences`: Optimization settings

## 🤖 AI Agent System

### How It Works

1. **Monitoring**: Monitor Agent tracks device power usage and calculates costs based on time-of-day pricing

2. **Analysis**: Learning Agent analyzes historical data to identify patterns and opportunities

3. **Optimization**: Optimizer Agent uses LLM reasoning to generate schedules that:
   - Minimize electricity costs
   - Respect user comfort preferences
   - Consider device usage patterns
   - Balance peak/off-peak pricing

4. **Execution**: Controller Agent implements schedules and controls devices

5. **Learning**: System adapts to user manual overrides and refines recommendations

### LLM Integration

Each agent uses GPT-4.1-mini for intelligent decision-making:
- Structured JSON outputs for reliability
- Explainable reasoning for transparency
- Context-aware optimization
- Natural language insights

## 🔌 Device Integration

### Current Support
- **Simulated Devices**: Built-in simulation for testing (default)
- **MQTT**: Framework ready for MQTT-based IoT devices
- **Home Assistant**: Architecture supports integration (requires setup)

### Adding Real Devices

To integrate real smart home devices:

1. **Home Assistant** (Recommended):
   - Set up Home Assistant hub
   - Add your Xiaomi/other devices to Home Assistant
   - Update `ControllerAgent.ts` to call Home Assistant API

2. **MQTT**:
   - Set up MQTT broker
   - Configure device MQTT topics
   - Update device `mqttTopic` field

3. **Direct API**:
   - Implement manufacturer API integration in `ControllerAgent.ts`

## 📊 Energy Optimization Algorithm

The Optimizer Agent considers:
- **Device Power Rating**: Higher-power devices prioritized for off-peak scheduling
- **Electricity Pricing**: Peak vs. off-peak rate differential
- **User Comfort**: Comfort priority setting (0-100%)
- **Historical Usage**: Past usage patterns inform scheduling
- **Device Type**: Critical devices (e.g., refrigerators) never auto-controlled

## 🔐 Security & Privacy

- **Authentication**: Secure OAuth 2.0 via Manus
- **Data Privacy**: All usage data stored locally in your database
- **User Control**: Manual override always takes precedence over AI
- **Audit Trail**: All AI decisions logged with reasoning

## 🛠️ Development

### Project Structure
```
smart-energy-ai/
├── client/                 # React frontend
│   └── src/
│       ├── pages/         # Page components
│       ├── components/    # Reusable UI components
│       └── lib/           # tRPC client
├── server/                # Backend API
│   ├── agents/           # AI agent implementations
│   ├── db.ts             # Database queries
│   ├── routers.ts        # tRPC API routes
│   └── seedData.ts       # Demo data generator
├── drizzle/              # Database schema
└── shared/               # Shared types
```

### Key Technologies
- **tRPC**: End-to-end type safety
- **Drizzle ORM**: Type-safe database queries
- **OpenAI API**: LLM-powered agent reasoning
- **shadcn/ui**: Beautiful, accessible components
- **Tailwind CSS**: Utility-first styling

## 📝 Future Enhancements

- [ ] Real-time WebSocket updates for device status
- [ ] Advanced energy usage charts and analytics
- [ ] Mobile app for remote control
- [ ] Voice control integration
- [ ] Weather-based optimization
- [ ] Machine learning for usage prediction
- [ ] Multi-home support
- [ ] Energy provider API integration

## 🤝 Contributing

This is a demonstration project showcasing agentic AI for energy management. Feel free to fork and extend!

## 📄 License

MIT License - feel free to use this project as a foundation for your own smart energy system.

## 🙏 Acknowledgments

- Built with [Manus](https://manus.im) platform
- UI components from [shadcn/ui](https://ui.shadcn.com)
- AI powered by OpenAI GPT-4.1-mini

---

**Note**: This application uses simulated devices by default. For production use with real smart home devices, integrate with Home Assistant or your device manufacturer's API.
