# HealthAI Platform

A comprehensive healthcare platform with patient management, health reports, and AI analysis capabilities. Built with React frontend and Node.js/Express backend.

## Features

- **Patient Management**: Complete patient lifecycle management with medical history tracking
- **Health Reports**: Secure file upload and storage of medical reports
- **AI Analysis**: AI-powered analysis of health reports with actionable insights
- **User Authentication**: Role-based access control for healthcare professionals
- **Modern UI**: Beautiful, responsive interface built with React and Tailwind CSS
- **Secure Backend**: RESTful API with JWT authentication and comprehensive security

## Project Structure

```
HealthAI Platform/
├── src/                    # React frontend source code
│   ├── Components/         # React components
│   ├── services/           # API services and utilities
│   └── ...
├── backend/                # Node.js/Express backend
│   ├── models/             # Database models
│   ├── routes/             # API route handlers
│   ├── middleware/         # Custom middleware
│   └── ...
├── package.json            # Frontend dependencies
└── backend/package.json    # Backend dependencies
```

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### 1. Frontend Setup

```bash
# Install frontend dependencies
npm install

# Start the React development server
npm start
```

The frontend will run on `http://localhost:3000`

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install backend dependencies
npm install

# Copy environment configuration
cp env.example .env

# Edit .env file with your configuration
# Set MONGODB_URI and JWT_SECRET

# Seed the database with initial data
npm run seed

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Database Setup

Make sure MongoDB is running and accessible. The backend will automatically connect to the database specified in your `.env` file.

## Default Users

After running the database seeder, you can log in with these credentials:

| Email | Password | Role | Access Level |
|-------|----------|------|--------------|
| admin@healthai.com | admin123 | Admin | Full system access |
| doctor@healthai.com | doctor123 | Doctor | Patient and report management |
| nurse@healthai.com | nurse123 | Nurse | Patient and report management |
| staff@healthai.com | staff123 | Staff | Basic access |

## API Documentation

The backend provides a comprehensive REST API with the following main endpoints:

- **Authentication**: `/api/auth/*` - Login, registration, token management
- **Patients**: `/api/patients/*` - Patient CRUD operations
- **Health Reports**: `/api/health-reports/*` - Report upload and management
- **Users**: `/api/users/*` - User profile management

For detailed API documentation, see `backend/README.md`

## Development

### Frontend Development

The React frontend uses:
- **React 18** with functional components and hooks
- **Tailwind CSS** for styling
- **Custom components** for healthcare-specific functionality

### Backend Development

The Express backend includes:
- **MongoDB** with Mongoose ODM
- **JWT authentication** with role-based access control
- **File upload** handling with Multer
- **Input validation** with express-validator
- **Security middleware** (Helmet, CORS, rate limiting)

## Environment Variables

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthai
JWT_SECRET=your-secret-key
JWT_EXPIRE=24h
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

## File Upload

The system supports:
- **PDF documents** (.pdf)
- **Images** (.jpg, .jpeg, .png)
- **Word documents** (.doc, .docx)

Maximum file size: 10MB (configurable)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Different permissions for different user roles
- **Input Validation**: Comprehensive validation on all inputs
- **Rate Limiting**: Protection against brute force attacks
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for Express
- **Password Hashing**: Bcrypt-based password encryption

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please create an issue in the repository.
