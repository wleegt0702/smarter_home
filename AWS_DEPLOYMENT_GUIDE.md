# AWS Deployment & IoT Core Integration Guide

## Part 1: Deploying Your Smart Energy AI App to AWS

### Option A: AWS Elastic Beanstalk (Easiest - Recommended)

**Best for:** Quick deployment with minimal configuration

#### Steps:

1. **Install AWS CLI and EB CLI**
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Install EB CLI
pip install awseb

# Configure AWS credentials
aws configure
# Enter: Access Key ID, Secret Access Key, Region (e.g., ap-southeast-1 for Singapore)
```

2. **Prepare Your Application**
```bash
cd /home/ubuntu/smart-energy-ai

# Create .ebignore file
echo "node_modules/
.git/
*.log" > .ebignore

# Update package.json with start script
# Ensure "start": "node server/_core/index.ts" exists
```

3. **Initialize Elastic Beanstalk**
```bash
eb init -p node.js-18 smart-energy-ai --region ap-southeast-1

# Create environment
eb create smart-energy-prod --database.engine mysql --database.username admin
```

4. **Set Environment Variables**
```bash
eb setenv \
  DATABASE_URL="mysql://admin:password@rds-endpoint:3306/ebdb" \
  JWT_SECRET="your-secret-key" \
  NODE_ENV="production"
```

5. **Deploy**
```bash
eb deploy
eb open  # Opens your deployed app
```

**Pros:** 
- Automatic load balancing
- Auto-scaling
- Managed database (RDS)
- Health monitoring
- Easy rollbacks

**Cost:** ~$30-50/month (t3.small instance + RDS)

---

### Option B: AWS EC2 + RDS (More Control)

**Best for:** Custom configuration and cost optimization

#### Steps:

1. **Launch EC2 Instance**
```bash
# From AWS Console:
# - Launch Ubuntu 22.04 t3.medium instance
# - Security Group: Allow ports 22 (SSH), 80 (HTTP), 443 (HTTPS), 3000 (Node)
# - Create and download .pem key file
```

2. **SSH into EC2**
```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx
```

4. **Clone and Setup Application**
```bash
cd /home/ubuntu
git clone https://github.com/wleegt0702/smarter_home.git
cd smarter_home
npm install
npm run build  # Build frontend
```

5. **Setup MySQL Database (RDS)**
```bash
# From AWS Console:
# - Create RDS MySQL instance (db.t3.micro for free tier)
# - Security Group: Allow port 3306 from EC2 security group
# - Note down endpoint, username, password
```

6. **Configure Environment Variables**
```bash
cd /home/ubuntu/smarter_home
nano .env

# Add:
DATABASE_URL=mysql://admin:password@rds-endpoint.ap-southeast-1.rds.amazonaws.com:3306/smartenergy
JWT_SECRET=your-random-secret-key
NODE_ENV=production
PORT=3000
```

7. **Start Application with PM2**
```bash
pm2 start server/_core/index.ts --name smart-energy
pm2 startup  # Auto-start on reboot
pm2 save
```

8. **Configure Nginx Reverse Proxy**
```bash
sudo nano /etc/nginx/sites-available/smart-energy

# Add:
server {
    listen 80;
    server_name your-domain.com;  # or EC2 public IP

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/smart-energy /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

9. **Setup SSL with Let's Encrypt (Optional)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

**Pros:**
- Full control
- Cost-effective (~$15-25/month)
- Can optimize for your needs

**Cost:** ~$15-25/month (t3.small + db.t3.micro)

---

### Option C: AWS Amplify (Simplest for Frontend)

**Best for:** Quick frontend deployment (backend needs separate hosting)

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

**Note:** This only deploys frontend. Backend needs separate hosting (Lambda, EC2, or Elastic Beanstalk).

**Cost:** Free tier available, then ~$0.15 per GB served

---

## Part 2: AWS IoT Core Integration

### Why Use AWS IoT Core?

**Benefits:**
1. **Real Device Control** - Connect actual smart home devices (not simulations)
2. **MQTT Protocol** - Industry-standard IoT communication
3. **Device Shadows** - Maintain device state even when offline
4. **Scalability** - Handle millions of devices
5. **Security** - Certificate-based authentication
6. **Integration** - Works with Lambda, DynamoDB, S3, etc.

### Architecture Overview

```
Smart Devices (ESP32, Raspberry Pi, etc.)
    ↓ MQTT over TLS
AWS IoT Core (Device Gateway + Message Broker)
    ↓ Rules Engine
Your Web App (via WebSocket or API)
    ↓
Users (Dashboard)
```

---

### Step-by-Step IoT Core Integration

#### 1. Create IoT Things in AWS Console

```bash
# For each device (e.g., Living Room Aircon):
1. Go to AWS IoT Core Console
2. Click "Manage" → "Things" → "Create things"
3. Create thing: "living-room-aircon"
4. Download certificates (device cert, private key, root CA)
5. Attach policy allowing publish/subscribe
```

**IoT Policy Example:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "iot:Connect",
        "iot:Publish",
        "iot:Subscribe",
        "iot:Receive"
      ],
      "Resource": [
        "arn:aws:iot:ap-southeast-1:YOUR_ACCOUNT_ID:topic/devices/*",
        "arn:aws:iot:ap-southeast-1:YOUR_ACCOUNT_ID:client/*"
      ]
    }
  ]
}
```

#### 2. Install AWS IoT SDK in Your App

```bash
cd /home/ubuntu/smart-energy-ai
npm install aws-iot-device-sdk-v2
```

#### 3. Create IoT Service Module

Create `server/iotService.ts`:

```typescript
import { mqtt, iot } from 'aws-iot-device-sdk-v2';
import { TextDecoder } from 'util';

class IoTService {
  private connection: mqtt.MqttClientConnection | null = null;

  async connect() {
    const config = iot.AwsIotMqttConnectionConfigBuilder.new_mtls_builder_from_path(
      'path/to/device-cert.pem',
      'path/to/private-key.pem'
    )
      .with_certificate_authority_from_path('path/to/root-CA.pem')
      .with_clean_session(false)
      .with_client_id('smart-energy-backend')
      .with_endpoint('your-iot-endpoint.iot.ap-southeast-1.amazonaws.com')
      .build();

    const client = new mqtt.MqttClient();
    this.connection = client.new_connection(config);

    await this.connection.connect();
    console.log('Connected to AWS IoT Core');
  }

  async publishDeviceCommand(deviceId: string, command: { action: string; value: any }) {
    if (!this.connection) throw new Error('Not connected to IoT Core');

    const topic = `devices/${deviceId}/commands`;
    const payload = JSON.stringify(command);

    await this.connection.publish(topic, payload, mqtt.QoS.AtLeastOnce);
    console.log(`Published to ${topic}:`, command);
  }

  async subscribeToDeviceStatus(deviceId: string, callback: (status: any) => void) {
    if (!this.connection) throw new Error('Not connected to IoT Core');

    const topic = `devices/${deviceId}/status`;

    await this.connection.subscribe(
      topic,
      mqtt.QoS.AtLeastOnce,
      (topic, payload) => {
        const decoder = new TextDecoder('utf8');
        const message = JSON.parse(decoder.decode(payload));
        callback(message);
      }
    );

    console.log(`Subscribed to ${topic}`);
  }

  async updateDeviceShadow(deviceId: string, state: any) {
    const topic = `$aws/things/${deviceId}/shadow/update`;
    const payload = JSON.stringify({
      state: {
        desired: state
      }
    });

    await this.connection?.publish(topic, payload, mqtt.QoS.AtLeastOnce);
  }

  async disconnect() {
    await this.connection?.disconnect();
  }
}

export const iotService = new IoTService();
```

#### 4. Update Your Device Control Router

Update `server/routers.ts`:

```typescript
import { iotService } from './iotService';

// In devices router:
control: protectedProcedure
  .input(z.object({
    id: z.number(),
    status: z.enum(['on', 'off'])
  }))
  .mutation(async ({ ctx, input }) => {
    const { updateDeviceStatus } = await import('./db');
    await updateDeviceStatus(input.id, input.status);

    // Send command to real device via IoT Core
    await iotService.publishDeviceCommand(`device-${input.id}`, {
      action: 'set_power',
      value: input.status
    });

    return { success: true };
  }),
```

#### 5. Device-Side Code (ESP32/Raspberry Pi Example)

**For ESP32 (Arduino):**

```cpp
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>

const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";
const char* mqtt_server = "your-endpoint.iot.ap-southeast-1.amazonaws.com";
const int mqtt_port = 8883;

WiFiClientSecure espClient;
PubSubClient client(espClient);

void callback(char* topic, byte* payload, unsigned int length) {
  // Parse command from AWS IoT
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  
  // Control device based on command
  if (message.indexOf("\"action\":\"set_power\"") > 0) {
    if (message.indexOf("\"value\":\"on\"") > 0) {
      digitalWrite(RELAY_PIN, HIGH);  // Turn on device
    } else {
      digitalWrite(RELAY_PIN, LOW);   // Turn off device
    }
  }
}

void setup() {
  WiFi.begin(ssid, password);
  
  // Load certificates
  espClient.setCACert(root_ca);
  espClient.setCertificate(device_cert);
  espClient.setPrivateKey(private_key);
  
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
  
  // Subscribe to commands topic
  client.subscribe("devices/device-1/commands");
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();
  
  // Publish status every 30 seconds
  static unsigned long lastPublish = 0;
  if (millis() - lastPublish > 30000) {
    String status = "{\"power\":\"on\",\"consumption\":2000}";
    client.publish("devices/device-1/status", status.c_str());
    lastPublish = millis();
  }
}
```

#### 6. Real-Time Updates via WebSocket

Add WebSocket support for real-time device updates:

```typescript
// In server/_core/index.ts
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: { origin: '*' }
});

// Subscribe to IoT device updates
iotService.subscribeToDeviceStatus('*', (status) => {
  io.emit('device-status-update', status);
});

// Frontend can listen:
// socket.on('device-status-update', (status) => { ... });
```

---

### Device Shadow Pattern (Recommended)

**Why Device Shadows?**
- Devices can be offline, shadow maintains last known state
- Apps can update desired state, device syncs when online
- Persistent storage of device state

**Shadow Document Structure:**
```json
{
  "state": {
    "desired": {
      "power": "on",
      "temperature": 24
    },
    "reported": {
      "power": "on",
      "temperature": 24,
      "consumption": 2000
    }
  },
  "metadata": {
    "desired": {
      "power": { "timestamp": 1698765432 }
    }
  }
}
```

**Update Shadow from App:**
```typescript
await iotService.updateDeviceShadow('living-room-aircon', {
  power: 'on',
  temperature: 24
});
```

**Device Subscribes to Shadow Updates:**
```cpp
// Subscribe to: $aws/things/living-room-aircon/shadow/update/delta
// Delta = difference between desired and reported state
```

---

## Cost Comparison

### Deployment Costs (Monthly)

| Option | Cost | Best For |
|--------|------|----------|
| Elastic Beanstalk | $30-50 | Quick deployment, auto-scaling |
| EC2 + RDS | $15-25 | Cost-effective, full control |
| Amplify (frontend only) | $5-10 | Static frontend |

### IoT Core Costs

- **Connectivity:** $0.08 per million minutes connected
- **Messaging:** $1.00 per million messages
- **Device Shadow:** $1.25 per million updates
- **Rules Engine:** $0.15 per million rules triggered

**Example:** 27 devices, always connected, 1 message/min each:
- Connectivity: 27 devices × 43,200 min/month = ~$0.35
- Messaging: 27 × 43,200 = 1.17M messages = ~$1.17
- **Total: ~$2/month for IoT Core**

---

## Recommended Architecture

```
┌─────────────────────────────────────────────────────┐
│                   AWS Cloud                          │
│                                                      │
│  ┌──────────────┐      ┌──────────────┐            │
│  │ Elastic      │      │  RDS MySQL   │            │
│  │ Beanstalk    │◄────►│  Database    │            │
│  │ (Web App)    │      │              │            │
│  └──────┬───────┘      └──────────────┘            │
│         │                                           │
│         │                                           │
│  ┌──────▼───────────────────────────┐              │
│  │      AWS IoT Core                │              │
│  │  ┌────────────┐  ┌─────────────┐ │              │
│  │  │ Device     │  │ Device      │ │              │
│  │  │ Gateway    │  │ Shadows     │ │              │
│  │  └────────────┘  └─────────────┘ │              │
│  └──────┬───────────────────────────┘              │
│         │ MQTT/TLS                                  │
└─────────┼───────────────────────────────────────────┘
          │
          │
    ┌─────▼──────┐
    │  Smart     │
    │  Devices   │
    │  (ESP32,   │
    │   RPi)     │
    └────────────┘
```

---

## Next Steps

1. **Start with EC2 deployment** (easier to debug)
2. **Test with simulated devices** first
3. **Add one real IoT device** (ESP32 with relay)
4. **Scale to more devices** once working
5. **Consider Elastic Beanstalk** for production

---

## Useful AWS Resources

- AWS IoT Core Getting Started: https://aws.amazon.com/iot-core/getting-started/
- AWS IoT Device SDK: https://github.com/aws/aws-iot-device-sdk-js-v2
- Elastic Beanstalk Node.js: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_nodejs.html
- EC2 Pricing Calculator: https://calculator.aws/

---

**Need help with implementation? Let me know which deployment option you'd like to proceed with!**
