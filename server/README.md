# Rent a Car - Backend Server

A comprehensive Node.js/Express backend server with MongoDB for a car rental application.

## Features

- **User Management**: Registration, authentication, profile management
- **Car Management**: CRUD operations for cars, search, filtering
- **Booking System**: Complete booking lifecycle with status management
- **Review System**: Car and booking reviews with ratings
- **Payment Integration**: Payment method management
- **Communication**: In-app messaging between users and car owners
- **Admin Panel**: Administrative functions for managing users and bookings

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. **Clone the repository and navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy the example environment file
   cp env.example .env
   
   # Edit .env with your configuration
   ```

4. **Environment Variables**
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/rent-a-car
   # For MongoDB Atlas: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/rent-a-car
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   
   # CORS Configuration
   CORS_ORIGIN=http://localhost:3000
   
   # File Upload Configuration
   MAX_FILE_SIZE=5242880
   UPLOAD_PATH=./uploads
   ```

5. **Start MongoDB**
   - **Local MongoDB**: Start your MongoDB service
   - **MongoDB Atlas**: Use your connection string

6. **Run the server**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /me` - Get current user
- `POST /logout` - Logout user
- `PUT /change-password` - Change password
- `POST /forgot-password` - Forgot password
- `POST /reset-password` - Reset password
- `POST /verify-email` - Verify email
- `POST /refresh-token` - Refresh JWT token

### Users (`/api/users`)
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile
- `PUT /preferences` - Update user preferences
- `POST /payment-methods` - Add payment method
- `PUT /payment-methods/:id` - Update payment method
- `DELETE /payment-methods/:id` - Delete payment method
- `GET /my-cars` - Get user's cars
- `GET /my-bookings` - Get user's bookings
- `GET /received-bookings` - Get received bookings (car owners)

### Cars (`/api/cars`)
- `GET /` - Get all cars with filtering and pagination
- `GET /:id` - Get car by ID
- `POST /` - Create new car
- `PUT /:id` - Update car
- `DELETE /:id` - Delete car
- `POST /:id/reviews` - Add review to car
- `GET /popular/featured` - Get popular cars
- `GET /search/query` - Search cars

### Bookings (`/api/bookings`)
- `POST /` - Create new booking
- `GET /:id` - Get booking by ID
- `PATCH /:id/status` - Update booking status
- `PATCH /:id/cancel` - Cancel booking
- `POST /:id/review` - Add review to booking
- `POST /:id/messages` - Add message to booking
- `PATCH /:id/messages/read` - Mark messages as read

## Database Models

### User Model
- Personal information (name, email, phone, date of birth)
- Address and driver license details
- Role-based access (customer, owner, admin)
- Payment methods and preferences
- Rating and review system

### Car Model
- Vehicle details (brand, model, year, category)
- Specifications (transmission, fuel type, seats, doors)
- Pricing (daily, weekly, monthly rates)
- Location and availability
- Features and images
- Reviews and ratings

### Booking Model
- Booking details (dates, times, locations)
- Pricing breakdown (subtotal, taxes, fees, insurance)
- Status management (pending, confirmed, active, completed, cancelled)
- Payment information
- Communication system
- Review system

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: express-validator for request validation
- **CORS Protection**: Configurable CORS settings
- **Rate Limiting**: API rate limiting to prevent abuse
- **Helmet**: Security headers
- **Environment Variables**: Secure configuration management

## Error Handling

- Comprehensive error handling middleware
- Validation error responses
- Database error handling
- Authentication error handling
- Custom error messages

## Development

### Project Structure
```
server/
├── models/          # Database models
├── routes/          # API routes
├── middleware/      # Custom middleware
├── index.js         # Main server file
├── package.json     # Dependencies
└── README.md        # Documentation
```

### Adding New Features

1. **Create Model**: Add new schema in `models/` directory
2. **Create Routes**: Add API endpoints in `routes/` directory
3. **Add Middleware**: Create custom middleware if needed
4. **Update Main Server**: Register new routes in `index.js`

### Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Test authentication
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123",...}'
```

## Production Deployment

1. **Environment Setup**
   - Set `NODE_ENV=production`
   - Use strong JWT secret
   - Configure MongoDB Atlas or production MongoDB
   - Set up proper CORS origins

2. **Security Considerations**
   - Use HTTPS
   - Implement proper logging
   - Set up monitoring
   - Regular security updates

3. **Performance Optimization**
   - Database indexing
   - Caching strategies
   - Load balancing
   - CDN for static files

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support and questions, please open an issue in the repository.
