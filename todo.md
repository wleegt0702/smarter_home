# Smart Energy AI - Project TODO

## Phase 1: Database Schema & Backend Foundation
- [x] Design and implement database schema for devices, energy consumption, schedules, and agent decisions
- [x] Create database migration and push schema
- [x] Implement device CRUD operations in tRPC
- [x] Add energy consumption tracking endpoints

## Phase 2: AI Agent System
- [x] Create AI agent framework with base agent class
- [x] Implement Monitor Agent for tracking device usage
- [x] Implement Optimizer Agent with LLM integration for schedule generation
- [x] Implement Controller Agent for device control execution
- [x] Implement Learning Agent for pattern recognition
- [x] Add agent decision logging system

## Phase 3: Device Integration & Control
- [x] Create device simulation system for testing
- [ ] Implement MQTT broker integration (optional for real devices)
- [ ] Add Home Assistant API integration support
- [x] Create device control API endpoints
- [ ] Implement real-time device status updates via WebSocket

## Phase 4: Optimization Engine
- [x] Build energy cost calculation engine
- [x] Implement schedule optimization algorithms
- [x] Add electricity pricing integration (peak/off-peak)
- [x] Create usage pattern analysis system
- [x] Implement predictive scheduling based on historical data

## Phase 5: Frontend Dashboard
- [x] Design and implement dashboard layout with navigation
- [x] Create device management interface (add/edit/delete devices)
- [x] Build real-time energy monitoring dashboard with charts
- [x] Implement schedule management UI
- [x] Add AI agent activity log viewer
- [x] Create settings page for user preferences
- [x] Add manual device control interface

## Phase 6: Testing & Polish
- [ ] Test AI agent decision-making with various scenarios
- [ ] Verify energy optimization calculations
- [ ] Test device control simulation
- [ ] Add error handling and user feedback
- [ ] Create user documentation
- [ ] Perform end-to-end testing

## Phase 7: Deployment
- [ ] Create first checkpoint with working MVP
- [ ] Prepare deployment documentation
- [ ] Add README with setup instructions

## Bugs to Fix
- [x] Fix preferences query returning undefined for new users - ensure default preferences are created

## New Features
- [x] Add additional devices to seed data: washing machine, OSIM massage chair, Samsung TV, Prism TV, Sound System, Karaoke Set, Disco Lights, Ambient Lights, Main Fridge, Bar Fridge, Wine Cooler, AlienWare Gaming PC, Water Heater, Macbook Pro Laptop, LG Gram Laptop, Wifi Router, NetGear access point, Induction Cooker Heater, Air Purifier, Portable Air Conditioner, Phone Chargers
- [x] Add "Reset Demo Data" button to clear existing devices and recreate with full device list
- [x] Make "Create Demo Data" automatically reset existing devices instead of requiring separate reset button
- [x] Generate historical energy consumption data for all devices to show realistic monthly costs
- [x] Enhance LLM optimization to analyze usage patterns and provide smarter scheduling recommendations

## Bugs to Fix
- [x] Fix energy consumption insert error when resetting demo data
- [x] Extend historical energy data generation from 30 days to 90 days (3 months)
- [x] Add carbon emission tracking to dashboard based on energy consumption
- [x] Implement month-on-month comparison showing cost and emission improvements
- [x] Add environmental impact metrics (trees equivalent, car miles, etc)
- [x] Create trend charts showing monthly improvements over 3-month period
- [x] Add air-con temperature control interface with LLM-suggested optimal temperature (below 27°C)
- [x] Implement pre-cooling timer to turn on AC before user arrives home from work
- [x] Add "arrive home time" setting for automatic AC scheduling
- [x] Integrate sunrise/sunset API to fetch real-time data
- [x] Implement AI-powered smart lighting based on sunrise/sunset times
- [x] Add occupancy detection logic - only turn on lights if someone's home
- [x] Create Automation tab in navigation for smart home controls

## LLM Simulation & Comparison Features
- [x] Create Simulation tab in navigation for multi-LLM comparison
- [x] Add LLM model selection interface (GPT-4o, GPT-4.1-mini, GPT-3.5-turbo)
- [x] Implement simulation engine that runs optimization with different LLMs
- [x] Create side-by-side comparison view showing cost savings for each model
- [x] Add carbon emission comparison across different LLM models
- [x] Display LLM API cost vs energy savings ROI calculation
- [x] Show performance metrics (response time, optimization quality, comfort score)
- [x] Add recommendation system to suggest best LLM based on net savings
- [x] Create tabbed visualization for simulation results (savings, environment, performance)

## Air Quality & Weather Integration
- [x] Integrate Singapore NEA API for real-time PSI/PM2.5 air quality data
- [x] Add weather API for temperature, humidity, and weather forecast
- [x] Create Environmental Conditions card on Dashboard showing air quality, temp, humidity, weather
- [x] Add Smart Air Quality Control section to Automation tab
- [x] Implement auto-purifier control based on PSI threshold settings
- [x] Add air quality threshold configuration (turn on purifier when PSI > X)
- [x] Add color-coded air quality indicators (Good/Moderate/Unhealthy/Very Unhealthy/Hazardous)
- [x] Integrate occupancy detection with air purifier (don't run when nobody's home)
- [x] Add weather forecast display for Singapore
- [x] Display sunrise/sunset times from API for smart lighting control
- [x] Add health advisory messages based on air quality status

## UI Updates
- [x] Change GPT-4.1-mini to Claude in Simulation page
- [x] Change GPT-3.5 Turbo to DeepSeek in Simulation page

## Innovation Features
- [x] Implement Sustainability Scoring system (A+ to F rating based on energy efficiency)
- [x] Add personalized improvement recommendations for sustainability score
- [x] Create AI-Powered Anomaly Detection for unusual consumption patterns
- [x] Add smart alerts for devices left on accidentally
- [x] Implement phantom load detection (standby power waste)
- [x] Add Export Reports functionality (Markdown) for energy data
- [ ] Integrate Dynamic Pricing for real-time electricity rates
- [ ] Add auto-shifting of high-power tasks to cheapest hours
- [ ] Implement Energy Savings Goals with monthly targets
- [ ] Add progress tracking dashboard for savings goals
- [ ] Create Push Notifications system for real-time alerts
- [ ] Add notifications for high consumption events
- [ ] Add notifications for poor air quality alerts

## Bugs to Fix
- [x] Fix totalCost.toFixed error in sustainability report generation
