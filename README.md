# AyuFinders Jobs - Backend API

A comprehensive job portal backend specifically designed for Ayurveda professionals, built with Node.js, Express, TypeScript, and MongoDB.

## 🚀 Features

### Core Functionality
- **OTP-based Authentication**: Secure phone number verification with JWT tokens
- **Role-based Access Control**: Employee, Employer, and Admin roles
- **Comprehensive Profiles**: Detailed professional profiles for both job seekers and employers
- **Advanced Job Management**: Job posting, searching, filtering with location and specialization
- **Application Tracking**: Complete application lifecycle management with status updates
- **Subscription System**: Quota-based job posting with subscription plans
- **Real-time Notifications**: In-app notifications with push notification support
- **Job Bookmarking**: Save and manage favorite job listings

### Technical Features
- **Strong TypeScript Typing**: Type-safe development with comprehensive interfaces
- **MongoDB Integration**: Efficient data modeling with Mongoose ODM
- **Validation & Security**: Zod validation, rate limiting, CORS, Helmet security
- **Error Handling**: Comprehensive error handling and logging
- **API Documentation**: RESTful API with clear endpoint documentation
- **Docker Support**: Containerized deployment with Docker Compose
- **Testing Suite**: Unit and integration tests with Jest and Supertest

## 🏗️ Architecture

### Database Design
- **User Management**: Phone-based authentication with OTP verification
- **Profile System**: Separate employee and employer profiles with rich data
- **Location Hierarchy**: Country → State → District referencing system
- **Job Management**: Comprehensive job posting with advanced filtering
- **Subscription Control**: Atomic quota enforcement for job posting limits
- **Notification System**: Flexible notification delivery with push support

### Key Business Rules
- **OTP Security**: 6-digit OTPs with 5-minute expiry and rate limiting
- **Subscription Quota**: Atomic job credit decrementing prevents race conditions
- **Profile Validation**: Dynamic "Other" field validation for enum extensions
- **Application Workflow**: Status tracking with notification triggers

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB 5.0+
- npm or yarn

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ayufinders-jobs-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Copy the example environment file and configure:
```bash
cp .env.example .env
```

**Required Environment Variables:**
```env
# Database
MONGO_URI=mongodb://localhost:27017/ayufinders-jobs

# JWT Configuration
ACCESS_TOKEN_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=30d

# OTP Configuration
OTP_EXPIRATION_MINUTES=5
OTP_HASH_SALT_ROUNDS=12

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup
Start MongoDB and seed initial location data:
```bash
# Start MongoDB (if not using Docker)
mongod

# Seed locations (ensure locations-districts.json is populated)
npm run seed:locations
```

## 🚦 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Using Docker Compose
```bash
docker-compose up -d
```

This starts both the API server and MongoDB in containers.

## 📊 Location Data Setup

The application requires location data for district-level referencing. 

### 1. Update Location Data
Edit `data/locations-districts.json` with comprehensive location data:

```json
[
  {
    "country": "India",
    "state": "Maharashtra", 
    "district": "Mumbai"
  },
  {
    "country": "India",
    "state": "Karnataka",
    "district": "Bangalore"
  }
]
```

### 2. Seed Database
```bash
npm run seed:locations
```

**Note**: Replace the sample data with a complete list of Indian districts or your target regions.

## 🔐 Authentication Flow

### OTP-Based Login Process

#### 1. Request OTP
```bash
POST /api/v1/auth/request-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "role": "employee" // or "employer"
}
```

**Features:**
- Generates 6-digit numeric OTP
- Hashes OTP using bcrypt before storage
- 5-minute expiration window
- Rate limiting: max 5 requests per hour per phone
- SMS integration (pluggable provider system)

#### 2. Verify OTP
```bash
POST /api/v1/auth/verify-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "_id": "user-id",
      "phone": "+919876543210",
      "role": "employee",
      "employeeProfile": {...}
    }
  }
}
```

### SMS Provider Integration

The application uses a pluggable SMS provider system:

**Console Provider (Development):**
```env
SMS_PROVIDER=console
```
Logs OTP to console - perfect for development.

**Twilio Provider (Production):**
```env
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890
```

**Extending Providers:**
Implement the `SMSProvider` interface in `src/services/otpService.ts`:

```typescript
class CustomSMSProvider implements SMSProvider {
  async sendSMS(phone: string, message: string): Promise<boolean> {
    // Your SMS service integration
    return true;
  }
}
```

## 💼 Subscription & Quota System

### How It Works

The subscription system enforces job posting limits through atomic quota management:

#### Subscription Model
- **Plans**: Define pricing, duration, and job limits
- **Subscriptions**: Track employer's active plans and remaining job credits
- **Atomic Decrementing**: Race-condition-safe quota enforcement

#### Job Creation Flow
```typescript
// Atomic quota decrement during job creation
const subscription = await SubscriptionModel.findOneAndUpdate(
  {
    employer: employerProfile._id,
    status: 'Active',
    jobsLeft: { $gt: 0 }, // Only active subscriptions with credits
    endDate: { $gt: new Date() }, // Not expired
  },
  {
    $inc: { jobsLeft: -1 } // Atomically decrement
  },
  { new: true, sort: { endDate: -1 } }
);

if (!subscription) {
  // No credits available - reject job creation
  return res.status(402).json({
    message: 'No job credits left. Please purchase a subscription.'
  });
}

// Proceed with job creation...
```

#### Key Features
- **Atomic Operations**: Uses `findOneAndUpdate` with conditions to prevent race conditions
- **Rollback on Failure**: Increments quota back if job creation fails after decrement
- **Production Recommendation**: Enable MongoDB replica set for true ACID transactions

#### Example Usage
```bash
# Purchase subscription
POST /api/v1/subscriptions/purchase
{
  "planId": "plan-id",
  "paymentRef": "payment-reference-123"
}

# Create job (consumes 1 credit if published)
POST /api/v1/jobs
{
  "jobTitle": "Ayurveda Doctor",
  "status": "Published" // Consumes quota
}

# Create draft (no quota consumed)
POST /api/v1/jobs  
{
  "jobTitle": "Draft Job",
  "status": "Draft" // No quota consumed
}
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode  
npm run test:watch

# Run with coverage
npm test -- --coverage
```

### Test Coverage
The test suite includes:
- **OTP Flow Testing**: Complete authentication workflow
- **Subscription Quota Testing**: Job creation with quota enforcement
- **API Endpoint Testing**: All major endpoints with success/failure scenarios
- **Database Integration Testing**: Real MongoDB interactions

### Key Test Scenarios
```bash
# Test OTP authentication
describe('Auth Flow', () => {
  it('should request OTP successfully')
  it('should verify OTP and create user')  
  it('should reject invalid OTP')
})

# Test subscription quota
describe('Job Creation Quota', () => {
  it('should create job with sufficient quota')
  it('should reject when quota exhausted')
  it('should allow draft jobs without quota')
})
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication
Include JWT token in requests:
```bash
Authorization: Bearer <jwt-token>
```

### Core Endpoints

#### Authentication
- `POST /auth/request-otp` - Request OTP for phone verification
- `POST /auth/verify-otp` - Verify OTP and get JWT token

#### User Management  
- `GET /users/me` - Get current user profile
- `PATCH /users/me` - Update user email

#### Employee Profiles
- `GET /employees/:id` - Get employee profile (public)
- `POST /employees` - Create employee profile (employee only)
- `PATCH /employees/:id` - Update employee profile (owner only)
- `GET /employees` - List employees with filters (employer/admin only)

#### Employer Profiles
- `GET /employers/:id` - Get employer profile (public)
- `POST /employers` - Create employer profile (employer only)
- `PATCH /employers/:id` - Update employer profile (owner/admin only)

#### Job Management
- `POST /jobs` - Create job posting (employer only)
- `PATCH /jobs/:id` - Update job posting (owner only)
- `GET /jobs/:id` - Get job details
- `GET /jobs` - List jobs with filtering and search
- `DELETE /jobs/:id` - Delete job posting (owner only)

#### Applications
- `POST /applications` - Apply for job (employee only)
- `GET /applications` - List applications (context-dependent)
- `PATCH /applications/:id/status` - Update application status (employer only)

#### Job Bookmarks
- `POST /saved-jobs` - Save job (employee only)
- `DELETE /saved-jobs/:id` - Remove saved job (employee only)
- `GET /saved-jobs` - Get saved jobs (employee only)

#### Notifications
- `GET /notifications` - Get user notifications (paginated)
- `GET /notifications/unread-count` - Get unread count
- `PATCH /notifications/:id/read` - Mark notification as read

#### Subscriptions
- `GET /plans` - Get available subscription plans
- `POST /subscriptions/purchase` - Purchase subscription (employer only)
- `GET /subscriptions` - Get employer subscriptions
- `GET /subscriptions/current` - Get current active subscription

### Request/Response Examples

#### Create Job with Validation
```bash
POST /api/v1/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobTitle": "Senior Ayurveda Doctor",
  "specialization": "Kayachikitsa",
  "jobType": "Full-time", 
  "location": "location-object-id",
  "vacancies": 2,
  "qualificationRequired": ["BAMS", "MD/MS (Ayurveda)"],
  "experienceRequiredRange": "3-5",
  "salaryRange": {
    "min": 50000,
    "max": 80000
  },
  "benefits": ["Accommodation", "PF"],
  "description": "Looking for experienced Ayurveda practitioner...",
  "status": "Published"
}
```

#### Filter Jobs
```bash
GET /api/v1/jobs?specialization=Kayachikitsa&location=location-id&experienceRequiredRange=3-5&page=1&limit=10
```

## 🔧 Advanced Configuration

### Database Indexes
The application creates optimized indexes:
```javascript
// Critical indexes for performance
LocationSchema.index({ country: 1, state: 1, district: 1 }, { unique: true });
JobSchema.index({ jobTitle: 'text', description: 'text' }); // Full-text search
ApplicationSchema.index({ jobId: 1, employeeId: 1 }, { unique: true });
SubscriptionSchema.index({ employer: 1, status: 1, jobsLeft: 1 }); // Quota queries
OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
```

### Validation System
Uses Zod for request validation with custom middleware:
```typescript
// Example: Job creation validation
const createJobSchema = z.object({
  jobTitle: z.string().min(1).max(200),
  jobType: z.enum(['Full-time', 'Part-time', 'Contractual', 'Consultant', 'Visiting Faculty', 'Other']),
  location: objectIdSchema,
  specialization: z.enum([...]).optional(),
  specializationOther: z.string().optional(),
});

// Usage
router.post('/jobs', validateBody(createJobSchema), createJob);
```

### "Other" Field Validation
Dynamic validation for enum fields with "Other" options:
```typescript
// When specialization = "Other", specializationOther is required
export const validateEmployeeProfileOtherFields = (profile: any): string[] => {
  const errors: string[] = [];
  
  if (profile.specialization === 'Other' && !profile.specializationOther?.trim()) {
    errors.push('specializationOther is required when specialization is "Other"');
  }
  
  return errors;
};
```

### Error Handling
Comprehensive error handling with logging:
```typescript
// Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error('Global error:', err);
  
  // MongoDB validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }
  
  // Default response
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});
```

## 🚀 Deployment

### Production Deployment

#### 1. Environment Variables
Set production environment variables:
```env
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/ayufinders-jobs
ACCESS_TOKEN_SECRET=complex-production-secret
```

#### 2. Build and Deploy
```bash
# Build application
npm run build

# Start production server
npm start
```

#### 3. Docker Deployment
```bash
# Build image
docker build -t ayufinders-jobs-api .

# Run with external MongoDB
docker run -p 5000:5000 \
  -e MONGO_URI=mongodb://mongo:27017/ayufinders-jobs \
  -e ACCESS_TOKEN_SECRET=production-secret \
  ayufinders-jobs-api
```

#### 4. Docker Compose (Production)
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGO_URI=mongodb://mongo:27017/ayufinders-jobs
    depends_on:
      - mongo
      
  mongo:
    image: mongo:7.0
    volumes:
      - mongo_data:/data/db
      
volumes:
  mongo_data:
```

### Production Considerations

#### 1. Security Enhancements
- Use strong JWT secrets (256-bit minimum)
- Enable MongoDB authentication
- Implement API rate limiting per user
- Add request size limits
- Use HTTPS in production
- Validate file uploads thoroughly

#### 2. Performance Optimization
- Enable MongoDB replica set for transactions
- Add database connection pooling
- Implement Redis caching for frequent queries
- Use CDN for file uploads
- Enable gzip compression

#### 3. Monitoring & Logging
- Structured logging with correlation IDs
- Application performance monitoring (APM)
- Database query performance monitoring
- Error tracking and alerting
- Health check endpoints

#### 4. Scalability
- Horizontal scaling with load balancers
- Database sharding for large datasets
- Background job processing with queues
- Microservice architecture for growth

## 🤝 Contributing

### Development Guidelines
1. Follow TypeScript strict mode
2. Write comprehensive tests for new features
3. Maintain JSDoc comments for business logic
4. Use conventional commit messages
5. Ensure all tests pass before submitting

### Code Structure
```
src/
├── config/          # Database and app configuration
├── controllers/     # Request handlers and business logic
├── middlewares/     # Authentication, validation, rate limiting
├── models/          # Mongoose schemas and models
├── routes/          # API route definitions
├── services/        # Business services (OTP, notifications)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions (JWT, hashing, validation)
├── scripts/         # Database seeding and maintenance scripts
└── __tests__/       # Test files
```

## 📄 License

This project is licensed under the MIT License. See LICENSE file for details.

## 🆘 Support

For questions, issues, or contributions:

1. **Issues**: Open GitHub issues for bugs or feature requests
2. **Documentation**: Check this README and inline code comments
3. **Testing**: Run the test suite to understand expected behavior
4. **Examples**: See `src/__tests__/` for usage examples

## 🔄 Changelog

### Version 1.0.0
- Initial release with core features
- OTP-based authentication system
- Comprehensive profile management
- Subscription-based job posting
- Real-time notifications
- Advanced search and filtering
- Complete test coverage
- Docker support
- Production-ready security features

---

**AyuFinders Jobs Backend** - Empowering Ayurveda professionals with modern job portal technology.