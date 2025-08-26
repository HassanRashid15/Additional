# MongoDB Admin Setup Guide

This guide explains how to set up and use the MongoDB-based admin authentication system for the RentACar application.

## 🚀 Quick Setup

### 1. Start the Backend Server

```bash
cd server
npm install
npm run dev
```

### 2. Seed Admin User in MongoDB

```bash
cd server
npm run seed:admin
```

This will create an admin user with the following credentials:
- **Email**: `admin@rentacar.com`
- **Password**: `admin123`

### 3. Start the Frontend

```bash
cd client
npm run dev
```

### 4. Access Admin Dashboard

1. Navigate to `http://localhost:3000/admin/login`
2. Use the credentials above to log in
3. You'll be redirected to the admin dashboard

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `server` directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/rent-a-car

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### MongoDB Setup

1. **Install MongoDB** (if not already installed):
   - [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - Or use MongoDB Atlas (cloud service)

2. **Start MongoDB**:
   ```bash
   # On Windows
   net start MongoDB
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

## 📊 Database Schema

### Admin User Structure

The admin user is stored in the `users` collection with the following structure:

```javascript
{
  _id: ObjectId,
  firstName: "Admin",
  lastName: "User", 
  email: "admin@rentacar.com",
  password: "hashed-password", // bcrypt hashed
  phone: "+1234567890",
  dateOfBirth: ISODate("1990-01-01"),
  address: {
    street: "123 Admin Street",
    city: "Admin City", 
    state: "Admin State",
    zipCode: "12345",
    country: "United States"
  },
  driverLicense: {
    number: "ADMIN123456",
    expiryDate: ISODate("2030-12-31"),
    issuingState: "Admin State"
  },
  role: "admin", // This grants admin privileges
  isVerified: true,
  isActive: true,
  createdAt: ISODate,
  updatedAt: ISODate
}
```

## 🔐 Security Features

### Authentication Flow

1. **Login**: Admin credentials are validated against MongoDB
2. **JWT Token**: Secure token is generated and stored in localStorage
3. **Token Verification**: Dashboard verifies token with backend on load
4. **Role-based Access**: Only users with `role: "admin"` can access admin features
5. **Password Hashing**: Passwords are hashed using bcrypt with salt rounds of 12

### Security Measures

- **JWT Tokens**: Secure, time-limited authentication tokens
- **Password Hashing**: bcrypt with 12 salt rounds
- **Role-based Authorization**: Admin-only access to sensitive routes
- **Token Verification**: Backend validates tokens on each request
- **Session Management**: Proper logout and session cleanup

## 🛠️ API Endpoints

### Authentication Endpoints

- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current user (requires token)
- `POST /api/auth/logout` - Logout (client-side token removal)

### Request/Response Examples

**Login Request:**
```json
POST /api/auth/login
{
  "email": "admin@rentacar.com",
  "password": "admin123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@rentacar.com",
    "role": "admin",
    "isVerified": true,
    "isActive": true
  }
}
```

## 🔄 Adding More Admin Users

### Method 1: Using the Seed Script

Modify `server/scripts/seedAdmin.js` to add more admin users:

```javascript
// Add multiple admin users
const adminUsers = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@rentacar.com',
    password: 'admin123',
    // ... other fields
  },
  {
    firstName: 'Manager',
    lastName: 'User', 
    email: 'manager@rentacar.com',
    password: 'manager123',
    // ... other fields
  }
];

// Loop through and create users
for (const adminData of adminUsers) {
  const existingAdmin = await User.findOne({ email: adminData.email });
  if (!existingAdmin) {
    const adminUser = new User(adminData);
    await adminUser.save();
    console.log(`Admin user created: ${adminData.email}`);
  }
}
```

### Method 2: Direct Database Insert

```javascript
// Connect to MongoDB and insert directly
db.users.insertOne({
  firstName: "New",
  lastName: "Admin",
  email: "newadmin@rentacar.com",
  password: "$2a$12$hashedPasswordHere", // Use bcrypt to hash
  role: "admin",
  // ... other required fields
})
```

## 🐛 Troubleshooting

### Common Issues

1. **"MongoDB connection failed"**
   - Ensure MongoDB is running
   - Check MONGODB_URI in .env file
   - Verify network connectivity

2. **"Admin user not found"**
   - Run the seed script: `npm run seed:admin`
   - Check if admin user exists in database
   - Verify email/password are correct

3. **"Token verification failed"**
   - Clear localStorage and re-login
   - Check JWT_SECRET in .env file
   - Ensure server is running

4. **"CORS errors"**
   - Verify CORS_ORIGIN in .env matches frontend URL
   - Check if frontend and backend ports are correct

### Debug Commands

```bash
# Check if admin user exists
cd server
node -e "
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const admin = await User.findOne({ email: 'admin@rentacar.com' });
    console.log('Admin user:', admin ? 'Found' : 'Not found');
    process.exit(0);
  });
"

# Test API endpoint
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@rentacar.com","password":"admin123"}'
```

## 📝 Notes

- The admin system is now fully integrated with MongoDB
- Passwords are securely hashed using bcrypt
- JWT tokens provide secure session management
- Role-based access control ensures only admins can access the dashboard
- The system is production-ready with proper security measures

## 🔄 Migration from Dummy Data

The system has been migrated from dummy credentials to MongoDB:

- ✅ Admin credentials stored in MongoDB
- ✅ Secure password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Real API integration
- ✅ Token verification on dashboard load
- ✅ Proper session management




