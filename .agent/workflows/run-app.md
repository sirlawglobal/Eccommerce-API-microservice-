---
description: How to run the microservices application
---

Follow these steps to get the entire multi-service ecosystem running on your machine.

### 1. Start Infrastructure (Docker)
Ensure you have Docker Desktop running. In the root directory (`credpalmicro`), run:
// turbo
```bash
docker-compose up -d
```
> [!NOTE]
> This starts MySQL (port 3306), Redis (port 6379), and RabbitMQ (Management UI on port 15672).

### 2. Configure Environment Variables
Each service requires a `.env` file. Most are pre-configured to look at `localhost`. 
Verify that `services/auth-service/.env` and others have the correct credentials matching `docker-compose.yml`.

### 3. Install Dependencies
You must install dependencies for the shared `common` logic and each service. Run `npm install` in these directories:
- `common/` (if it has a package.json, otherwise it's just shared files)
- `gateway/`
- `services/auth-service/`
- `services/order-service/`
- `services/notification-service/`

### 4. Run the Services
Open a separate terminal for each service and run:
```bash
npm run start:dev
```
Run them in this recommended order:
1. `auth-service` (Port 3001)
2. `order-service` (Port 3003)
3. `notification-service`
4. `gateway` (Port 3000)

### 5. Verify Successful Startup
- **RabbitMQ**: Visit `http://localhost:15672` (guest/guest) to see the exchanges and queues created by the workers and processors.
- **Logs**: Watch the terminal logs for `🚀 Outbox worker started` and `RabbitMQ connected successfully`.
