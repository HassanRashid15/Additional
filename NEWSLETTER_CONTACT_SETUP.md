# Newsletter and Contact Features Setup

This document describes the newsletter subscription and contact form features that have been added to the Rent a Car application.

## Features Added

### 1. Newsletter Subscription System

#### Backend Components:
- **Model**: `server/models/Newsletter.js`
  - Stores subscriber information (email, name, preferences)
  - Tracks subscription status and source
  - Includes unsubscribe/resubscribe functionality
  - Stores IP address and user agent for analytics

- **API Routes**: `server/routes/newsletter.js`
  - `POST /api/newsletter/subscribe` - Subscribe to newsletter
  - `POST /api/newsletter/unsubscribe` - Unsubscribe from newsletter
  - `PUT /api/newsletter/preferences` - Update subscription preferences
  - `GET /api/newsletter/status/:email` - Check subscription status
  - Admin routes for managing subscriptions and viewing statistics

#### Frontend Components:
- **Newsletter Section**: `client/components/home/NewsletterSection.tsx`
  - Beautiful newsletter subscription form on homepage
  - Form validation and error handling
  - Success/error message display
  - Responsive design with modern UI

- **API Route**: `client/app/api/newsletter/submit/route.ts`
  - Frontend API handler that connects to backend

### 2. Contact Form System

#### Backend Components:
- **Model**: `server/models/Contact.js`
  - Stores contact form submissions
  - Includes categorization and priority levels
  - Tracks status and assignment
  - Supports file attachments and notes
  - Includes response tracking

- **API Routes**: `server/routes/contact.js`
  - `POST /api/contact/submit` - Submit contact form
  - `GET /api/contact/:id` - Get contact by ID (admin)
  - `PATCH /api/contact/:id/status` - Update contact status (admin)
  - `POST /api/contact/:id/respond` - Respond to contact (admin)
  - `POST /api/contact/:id/notes` - Add notes to contact (admin)
  - Admin routes for viewing all contacts and statistics

#### Frontend Components:
- **Contact Page**: `client/app/contact/page.tsx`
  - Complete contact page with information and form
  - Left side: Contact details, business hours, location info
  - Right side: Contact form with validation
  - Responsive design with modern UI
  - Form validation and error handling

- **API Route**: `client/app/api/contact/submit/route.ts`
  - Frontend API handler that connects to backend

## Database Collections

### Newsletter Collection
```javascript
{
  email: String (required, unique),
  firstName: String,
  lastName: String,
  isSubscribed: Boolean (default: true),
  preferences: {
    promotions: Boolean,
    updates: Boolean,
    newsletter: Boolean
  },
  source: String (enum: ['homepage', 'contact', 'footer', 'popup', 'other']),
  ipAddress: String,
  userAgent: String,
  subscribedAt: Date,
  unsubscribedAt: Date,
  lastEmailSent: Date,
  emailCount: Number
}
```

### Contact Collection
```javascript
{
  firstName: String (required),
  lastName: String (required),
  email: String (required),
  phone: String,
  subject: String (required),
  message: String (required),
  category: String (enum: ['general', 'support', 'booking', 'complaint', 'partnership', 'other']),
  priority: String (enum: ['low', 'medium', 'high', 'urgent']),
  status: String (enum: ['new', 'in-progress', 'responded', 'resolved', 'closed']),
  source: String (enum: ['contact-page', 'footer', 'support', 'other']),
  ipAddress: String,
  userAgent: String,
  referrer: String,
  attachments: Array,
  assignedTo: ObjectId (ref: 'User'),
  response: {
    message: String,
    respondedBy: ObjectId (ref: 'User'),
    respondedAt: Date
  },
  tags: Array,
  notes: Array
}
```

## API Endpoints

### Newsletter Endpoints
- `POST /api/newsletter/subscribe` - Subscribe to newsletter
- `POST /api/newsletter/unsubscribe` - Unsubscribe from newsletter
- `PUT /api/newsletter/preferences` - Update preferences
- `GET /api/newsletter/status/:email` - Check status
- `GET /api/newsletter` - Get all subscriptions (admin)
- `GET /api/newsletter/stats` - Get statistics (admin)

### Contact Endpoints
- `POST /api/contact/submit` - Submit contact form
- `GET /api/contact/:id` - Get contact by ID (admin)
- `PATCH /api/contact/:id/status` - Update status (admin)
- `POST /api/contact/:id/respond` - Respond to contact (admin)
- `POST /api/contact/:id/notes` - Add notes (admin)
- `GET /api/contact` - Get all contacts (admin)
- `GET /api/contact/stats/overview` - Get statistics (admin)

## Setup Instructions

### 1. Backend Setup
1. Ensure MongoDB is running
2. Install dependencies: `cd server && npm install`
3. Create `.env` file with MongoDB connection string
4. Start the server: `npm run dev`

### 2. Frontend Setup
1. Install dependencies: `cd client && npm install`
2. Create `.env.local` file with backend URL:
   ```
   BACKEND_URL=http://localhost:5000
   ```
3. Start the development server: `npm run dev`

### 3. Database Setup
The collections will be created automatically when the first document is inserted.

## Usage

### Newsletter Subscription
1. Users can subscribe from the homepage newsletter section
2. Optional first and last name fields
3. Email validation and duplicate checking
4. Success/error messages displayed to user
5. Admin can view all subscriptions and statistics

### Contact Form
1. Users can submit contact forms from the contact page
2. Required fields: first name, last name, email, subject, message
3. Optional fields: phone number
4. Category selection for better organization
5. Form validation and error handling
6. Admin can view, respond to, and manage all contact submissions

## Features

### Newsletter Features
- ✅ Email validation
- ✅ Duplicate email prevention
- ✅ Unsubscribe/resubscribe functionality
- ✅ Preference management
- ✅ Source tracking
- ✅ Admin dashboard
- ✅ Statistics and analytics

### Contact Form Features
- ✅ Form validation
- ✅ Category classification
- ✅ Priority levels
- ✅ Status tracking
- ✅ Admin response system
- ✅ File attachment support
- ✅ Notes and tags
- ✅ Statistics and analytics

## Security Features
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS protection
- Helmet security headers
- Environment variable configuration

## Future Enhancements
- Email integration for automated responses
- SMS notifications
- Advanced analytics dashboard
- Bulk email campaigns
- Contact form spam protection
- File upload functionality
- Real-time notifications
