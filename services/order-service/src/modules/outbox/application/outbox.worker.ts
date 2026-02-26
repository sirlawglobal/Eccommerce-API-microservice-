import { Injectable, OnApplicationBootstrap, OnApplicationShutdown } from "@nestjs/common";
import { OutboxService } from "./outbox.service";

@Injectable()
export class OutboxWorker implements OnApplicationBootstrap, OnApplicationShutdown {
    private isRunning = false;
    private shouldRun = true;
    private loopPromise: Promise<void> | null = null;
    private isShuttingDown = false;

    constructor(private readonly outboxService: OutboxService) { }

    onApplicationBootstrap() {
        if (this.isRunning) {
            console.warn("⚠️ Outbox worker already running, skipping start");
            return;
        }

        this.registerSignals();

        this.isRunning = true;
        this.loopPromise = this.startWorker();
    }

    private registerSignals() {
        const handler = this.shutdown.bind(this);
        process.once("SIGTERM", handler);
        process.once("SIGINT", handler);
        process.once("SIGUSR2", handler);
    }

    private sleep(ms: number) {
        return new Promise((res) => setTimeout(res, ms));
    }

    private async startWorker() {
        console.log("🚀 Order Outbox worker started");

        await this.sleep(5000);

        while (this.shouldRun) {
            try {
                await this.outboxService.reapStuckOutboxEntries();

                const tasks = await this.outboxService.fetchAndLockPendingOrFailed(20);

                if (tasks.length === 0) {
                    await this.sleep(2000);
                    continue;
                }

                for (const task of tasks) {
                    if (!this.shouldRun) break;

                    try {
                        await this.outboxService.process(task);
                        await this.outboxService.markSuccess(task.id);
                    } catch (err) {
                        await this.outboxService.markFailure(task.id, err);
                    }
                }
            } catch (err) {
                console.error("Order Outbox worker loop error", err);
                await this.sleep(5000);
            }
        }

        this.isRunning = false;
        console.log("🛑 Order Outbox worker stopped");
    }

    async onApplicationShutdown() {
        await this.shutdown();
    }

    async shutdown() {
        if (!this.isRunning || this.isShuttingDown) return;

        this.isShuttingDown = true;
        console.log("🛑 Shutting down order outbox worker...");

        this.shouldRun = false;

        if (this.loopPromise) {
            await Promise.race([
                this.loopPromise,
                this.sleep(30000),
            ]);
        }

        console.log("✅ Order Outbox worker shutdown complete");
    }
}
