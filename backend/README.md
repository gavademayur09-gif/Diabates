# HealthAI Backend

A comprehensive Node.js/Express backend for the HealthAI healthcare platform, providing patient management, health reports, AI analysis, and user authentication.

## Features

- **User Authentication & Authorization**: JWT-based authentication with role-based access control
- **Patient Management**: CRUD operations for patient data with medical history tracking
- **Health Reports**: File upload, storage, and management of medical reports
- **AI Analysis**: Simulated AI analysis of health reports with configurable processing
- **Role-Based Access Control**: Different permissions for doctors, nurses, staff, and admins
- **File Upload**: Secure file handling with validation and storage
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, CORS, rate limiting, input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, bcryptjs
- **Logging**: Morgan

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. **Clone the repository and navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   - Copy `env.example` to `.env`
   - Update the values according to your setup:
   ```bash
   cp env.example .env
   ```

4. **Configure your `.env` file:**
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/healthai

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=24h

   # File Upload Configuration
   MAX_FILE_SIZE=10485760
   UPLOAD_PATH=./uploads

   # Rate Limiting
   RATE_LIMIT_WINDOW=15
   RATE_LIMIT_MAX=100
   ```

## Database Setup

1. **Start MongoDB:**
   ```bash
   # Local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env
   ```

2. **Seed the database with initial data:**
   ```bash
   npm run seed
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on the configured port (default: 5000).

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `PUT /api/users/:id/password` - Change password
- `PUT /api/users/:id/status` - Update user status (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/users/profile/me` - Get current user profile
- `PUT /api/users/profile/me` - Update current user profile

### Patients
- `GET /api/patients` - Get all patients with pagination and search
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Deactivate patient (admin only)
- `POST /api/patients/:id/notes` - Add note to patient

### Health Reports
- `GET /api/health-reports` - Get all reports with filters
- `GET /api/health-reports/:id` - Get report by ID
- `POST /api/health-reports/upload` - Upload new report
- `POST /api/health-reports/:id/analyze` - Trigger AI analysis
- `POST /api/health-reports/:id/notes` - Add medical note
- `DELETE /api/health-reports/:id` - Delete report (admin only)

## Default Users

After running the seeder, the following users will be available:

| Email | Password | Role | Description |
|-------|----------|------|-------------|
| admin@healthai.com | admin123 | admin | Full system access |
| doctor@healthai.com | doctor123 | doctor | Patient and report management |
| nurse@healthai.com | nurse123 | nurse | Patient and report management |
| staff@healthai.com | staff123 | staff | Basic access |

## File Upload

The system supports the following file types:
- PDF documents
- Images (JPG, PNG)
- Word documents (DOC, DOCX)

Maximum file size: 10MB (configurable)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Different permissions for different user roles
- **Input Validation**: Comprehensive validation using express-validator
- **Rate Limiting**: Protection against brute force attacks
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for Express
- **Password Hashing**: Bcrypt-based password encryption

## Error Handling

The API returns consistent error responses:

```json
{
  "message": "Error description",
  "errors": [] // Validation errors if applicable
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Development

### Project Structure
```
backend/
├── models/          # Database models
├── routes/          # API route handlers
├── middleware/      # Custom middleware
├── utils/           # Utility functions
├── uploads/         # File upload directory
├── server.js        # Main server file
├── package.json     # Dependencies
└── README.md        # This file
```

### Adding New Routes

1. Create a new route file in `routes/`
2. Define your endpoints with proper validation
3. Import and use in `server.js`

### Database Models

Models are defined using Mongoose schemas with:
- Input validation
- Virtual properties
- Indexes for performance
- Pre/post hooks for business logic

## Testing

```bash
npm test
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a production MongoDB instance
3. Set strong JWT secrets
4. Configure proper CORS settings
5. Use environment variables for sensitive data
6. Set up proper logging and monitoring

## Contributing

1. Follow the existing code style
2. Add proper validation and error handling
3. Include JSDoc comments for complex functions
4. Test your changes thoroughly

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please create an issue in the repository.
