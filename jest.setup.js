// Test environment setup
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://localhost:27017/ayufinders-jobs-test';
process.env.ACCESS_TOKEN_SECRET = 'test-jwt-secret';
process.env.OTP_EXPIRATION_MINUTES = '5';
process.env.OTP_HASH_SALT_ROUNDS = '8'; // Lower rounds for faster tests
process.env.SMS_PROVIDER = 'console'; // Use console provider in tests