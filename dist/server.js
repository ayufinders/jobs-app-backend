"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const logger_js_1 = require("./config/logger.js");
dotenv_1.default.config();
const database_js_1 = require("./config/database.js");
const app_js_1 = __importDefault(require("./app.js"));
const PORT = process.env.PORT || 5001;
const startServer = async () => {
    try {
        await (0, database_js_1.connectDB)();
        const server = app_js_1.default.listen(PORT, () => {
            logger_js_1.logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
            logger_js_1.logger.info(`API Documentation: http://localhost:${PORT}/api/v1/health`);
        });
        const shutdown = (signal) => {
            logger_js_1.logger.info(`${signal} received. Starting graceful shutdown...`);
            server.close(() => {
                logger_js_1.logger.info('HTTP server closed');
                process.exit(0);
            });
            setTimeout(() => {
                logger_js_1.logger.error('Could not close connections in time, forcefully shutting down');
                process.exit(1);
            }, 30000);
        };
        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
    catch (error) {
        logger_js_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
process.on('unhandledRejection', (err) => {
    logger_js_1.logger.error('Unhandled Promise Rejection:', err);
    process.exit(1);
});
process.on('uncaughtException', (err) => {
    logger_js_1.logger.error('Uncaught Exception:', err);
    process.exit(1);
});
startServer();
//# sourceMappingURL=server.js.map