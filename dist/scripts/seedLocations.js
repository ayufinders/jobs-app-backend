"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedLocations = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const database_js_1 = require("../config/database.js");
const Location_js_1 = require("../models/Location.js");
const logger_js_1 = require("../config/logger.js");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const seedLocations = async () => {
    try {
        await (0, database_js_1.connectDB)();
        const dataPath = path_1.default.join(__dirname, '../../data/locations-districts.json');
        if (!fs_1.default.existsSync(dataPath)) {
            logger_js_1.logger.error('locations-districts.json file not found at:', dataPath);
            logger_js_1.logger.info('Please create the file with location data.');
            process.exit(1);
        }
        const rawData = fs_1.default.readFileSync(dataPath, 'utf-8');
        const locationsData = JSON.parse(rawData);
        if (!Array.isArray(locationsData)) {
            logger_js_1.logger.error('locations-districts.json must contain an array of location objects');
            process.exit(1);
        }
        logger_js_1.logger.info(`Found ${locationsData.length} locations to process`);
        let inserted = 0;
        let skipped = 0;
        for (const locationData of locationsData) {
            try {
                const location = new Location_js_1.LocationModel(locationData);
                await location.save();
                inserted++;
            }
            catch (error) {
                if (error.code === 11000) {
                    skipped++;
                }
                else {
                    logger_js_1.logger.error('Error inserting location:', locationData, error.message);
                }
            }
        }
        logger_js_1.logger.info(`Seeding completed. Inserted: ${inserted}, Skipped: ${skipped}`);
        const sampleLocations = await Location_js_1.LocationModel.find().limit(5).lean();
        logger_js_1.logger.info('Sample locations:', sampleLocations);
        const totalCount = await Location_js_1.LocationModel.countDocuments();
        logger_js_1.logger.info(`Total locations in database: ${totalCount}`);
    }
    catch (error) {
        logger_js_1.logger.error('Seeding failed:', error);
    }
    finally {
        process.exit(0);
    }
};
exports.seedLocations = seedLocations;
if (require.main === module) {
    seedLocations();
}
//# sourceMappingURL=seedLocations.js.map