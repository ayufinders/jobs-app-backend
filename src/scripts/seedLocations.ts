import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../config/database.js';
import { LocationModel } from '../models/Location.js';
import { logger } from '../config/logger.js';
import fs from 'fs';
import path from 'path';

/**
 * Seed script for locations
 * Reads locations from JSON file and inserts into database
 */

interface LocationData {
  country: string;
  state: string;
  district: string;
}

const seedLocations = async (): Promise<void> => {
  try {
    await connectDB();
    
    // Read locations data
    const dataPath = path.join(__dirname, '../../data/locations-districts.json');
    
    if (!fs.existsSync(dataPath)) {
      logger.error('locations-districts.json file not found at:', dataPath);
      logger.info('Please create the file with location data.');
      process.exit(1);
    }
    
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const locationsData: LocationData[] = JSON.parse(rawData);
    
    if (!Array.isArray(locationsData)) {
      logger.error('locations-districts.json must contain an array of location objects');
      process.exit(1);
    }
    
    logger.info(`Found ${locationsData.length} locations to process`);
    
    // Clear existing locations (optional - comment out to preserve existing data)
    // await LocationModel.deleteMany({});
    // logger.info('Cleared existing locations');
    
    // Insert locations with error handling
    let inserted = 0;
    let skipped = 0;
    
    for (const locationData of locationsData) {
      try {
        const location = new LocationModel(locationData);
        await location.save();
        inserted++;
      } catch (error: any) {
        if (error.code === 11000) {
          // Duplicate key error - location already exists
          skipped++;
        } else {
          logger.error('Error inserting location:', locationData, error.message);
        }
      }
    }
    
    logger.info(`Seeding completed. Inserted: ${inserted}, Skipped: ${skipped}`);
    
    // Show some sample data
    const sampleLocations = await LocationModel.find().limit(5).lean();
    logger.info('Sample locations:', sampleLocations);
    
    const totalCount = await LocationModel.countDocuments();
    logger.info(`Total locations in database: ${totalCount}`);
    
  } catch (error) {
    logger.error('Seeding failed:', error);
  } finally {
    process.exit(0);
  }
};

// Run if called directly
if (require.main === module) {
  seedLocations();
}

export { seedLocations };