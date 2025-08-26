# API Documentation - Newsletter & Contact Systems

This document provides comprehensive documentation for the separate Newsletter and Contact form APIs implemented in the Rent a Car application.

## 📧 Newsletter API

### Overview
The Newsletter API handles email subscription management with full CRUD operations, validation, and admin functionality.

### Base URL
```
Frontend: http://localhost:3000/api/newsletter
Backend: http://localhost:5000/api/newsletter
```

### Endpoints

#### 1. Subscribe to Newsletter
**POST** `/subscribe`

**Request Body:**
```typescript
{
  email: string;           // Required
  firstName?: string;      // Optional
  lastName?: string;       // Optional
  source?: 'homepage' | 'contact' | 'footer' | 'popup' | 'other';
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  subscription?: {
    _id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    isSubscribed: boolean;
    preferences: {
      promotions: boolean;
      updates: boolean;
      newsletter: boolean;
    };
    source: string;
    subscribedAt: string;
  };
}
```

#### 2. Unsubscribe from Newsletter
**POST** `/unsubscribe`

**Request Body:**
```typescript
{
  email: string;  // Required
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

#### 3. Update Preferences
**PUT** `/preferences`

**Request Body:**
```typescript
{
  email: string;
  preferences: {
    promotions?: boolean;
    updates?: boolean;
    newsletter?: boolean;
  };
}
```

#### 4. Check Subscription Status
**GET** `/status/:email`

**Response:**
```typescript
{
  success: boolean;
  isSubscribed: boolean;
  preferences: {
    promotions: boolean;
    updates: boolean;
    newsletter: boolean;
  };
  subscribedAt: string;
}
```

### Frontend API Service

```typescript
import { NewsletterAPI } from '@/lib/api/newsletter';

// Subscribe
const response = await NewsletterAPI.subscribe({
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe',
  source: 'homepage'
});

// Validate data
const validation = NewsletterAPI.validateSubscriptionData(data);
if (!validation.isValid) {
  console.log(validation.errors);
}
```

---

## 📞 Contact API

### Overview
The Contact API handles contact form submissions with comprehensive validation, categorization, and admin management.

### Base URL
```
Frontend: http://localhost:3000/api/contact
Backend: http://localhost:5000/api/contact
```

### Endpoints

#### 1. Submit Contact Form
**POST** `/submit`

**Request Body:**
```typescript
{
  firstName: string;       // Required
  lastName: string;        // Required
  email: string;           // Required
  phone?: string;          // Optional
  subject: string;         // Required
  message: string;         // Required
  category?: 'general' | 'support' | 'booking' | 'complaint' | 'partnership' | 'other';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  source?: 'contact-page' | 'footer' | 'support' | 'other';
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  contactId?: string;
}
```

#### 2. Get Contact by ID (Admin)
**GET** `/:id`

**Response:**
```typescript
{
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}
```

#### 3. Update Contact Status (Admin)
**PATCH** `/:id/status`

**Request Body:**
```typescript
{
  status: 'new' | 'in-progress' | 'responded' | 'resolved' | 'closed';
  assignedTo?: string;  // User ID
}
```

#### 4. Respond to Contact (Admin)
**POST** `/:id/respond`

**Request Body:**
```typescript
{
  message: string;  // Response message
}
```

### Frontend API Service

```typescript
import { ContactAPI } from '@/lib/api/contact';

// Submit contact form
const response = await ContactAPI.submit({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '+1234567890',
  subject: 'General Inquiry',
  message: 'Hello, I have a question...',
  category: 'general',
  source: 'contact-page'
});

// Validate form data
const validation = ContactAPI.validateFormData(data);
if (!validation.isValid) {
  console.log(validation.errors);
}

// Sanitize data
const sanitizedData = ContactAPI.sanitizeFormData(data);
```

---

## 🔧 TypeScript Interfaces

### Newsletter Types
```typescript
// client/types/newsletter.ts
export interface NewsletterSubscriptionRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  source?: 'homepage' | 'contact' | 'footer' | 'popup' | 'other';
}

export interface NewsletterSubscriptionResponse {
  success: boolean;
  message: string;
  subscription?: NewsletterSubscription;
}

export interface NewsletterPreferences {
  promotions: boolean;
  updates: boolean;
  newsletter: boolean;
}
```

### Contact Types
```typescript
// client/types/contact.ts
export interface ContactFormRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  category?: 'general' | 'support' | 'booking' | 'complaint' | 'partnership' | 'other';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  source?: 'contact-page' | 'footer' | 'support' | 'other';
}

export interface ContactFormResponse {
  success: boolean;
  message: string;
  contactId?: string;
}

export interface ContactValidationError {
  field: string;
  message: string;
}
```

---

## 🛡️ Validation

### Newsletter Validation
- Email format validation
- Required email field
- Optional name length validation (2-50 characters)
- Duplicate email prevention

### Contact Validation
- Required fields: firstName, lastName, email, subject, message
- Email format validation
- Phone number format validation (optional)
- Field length validation
- Category and priority enum validation

---

## 🚀 Usage Examples

### Newsletter Subscription
```typescript
import { NewsletterAPI } from '@/lib/api/newsletter';

const handleNewsletterSubscribe = async () => {
  try {
    const data = {
      email: 'user@example.com',
      firstName: 'John',
      lastName: 'Doe',
      source: 'homepage'
    };

    // Validate first
    const validation = NewsletterAPI.validateSubscriptionData(data);
    if (!validation.isValid) {
      console.error('Validation errors:', validation.errors);
      return;
    }

    // Submit
    const response = await NewsletterAPI.subscribe(data);
    if (response.success) {
      console.log('Successfully subscribed!');
    }
  } catch (error) {
    console.error('Subscription failed:', error);
  }
};
```

### Contact Form Submission
```typescript
import { ContactAPI } from '@/lib/api/contact';

const handleContactSubmit = async () => {
  try {
    const formData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      subject: 'General Inquiry',
      message: 'Hello, I have a question about car rentals.',
      category: 'general'
    };

    // Validate first
    const validation = ContactAPI.validateFormData(formData);
    if (!validation.isValid) {
      console.error('Validation errors:', validation.errors);
      return;
    }

    // Sanitize and submit
    const sanitizedData = ContactAPI.sanitizeFormData(formData);
    const response = await ContactAPI.submit({
      ...sanitizedData,
      source: 'contact-page'
    });

    if (response.success) {
      console.log('Message sent successfully!');
    }
  } catch (error) {
    console.error('Submission failed:', error);
  }
};
```

---

## 🔒 Security Features

### Input Validation
- Server-side validation using express-validator
- Client-side validation with TypeScript interfaces
- Email format validation
- Phone number format validation
- Field length restrictions

### Rate Limiting
- Express rate limiting middleware
- 100 requests per 15 minutes per IP

### CORS Protection
- Configured CORS with specific origin
- Credentials support

### Helmet Security
- Security headers
- XSS protection
- Content Security Policy

---

## 📊 Database Schema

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
  source: String (enum),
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
  category: String (enum),
  priority: String (enum),
  status: String (enum),
  source: String (enum),
  ipAddress: String,
  userAgent: String,
  referrer: String,
  assignedTo: ObjectId (ref: 'User'),
  response: {
    message: String,
    respondedBy: ObjectId (ref: 'User'),
    respondedAt: Date
  },
  notes: Array
}
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd client
npm install
```

### 2. Environment Setup
```bash
# Backend (.env)
MONGODB_URI=mongodb://localhost:27017/rent-a-car
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:3000/api
BACKEND_URL=http://localhost:5000
```

### 3. Start Servers
```bash
# Backend
cd server
npm run dev

# Frontend
cd client
npm run dev
```

### 4. Test APIs
```bash
# Test newsletter subscription
curl -X POST http://localhost:3000/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","firstName":"John","lastName":"Doe"}'

# Test contact form
curl -X POST http://localhost:3000/api/contact/submit \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"test@example.com","subject":"Test","message":"Hello"}'
```

---

## 📝 Error Handling

### Common Error Responses
```typescript
// Validation Error
{
  success: false,
  message: "Validation failed",
  errors: [
    { field: "email", message: "Please enter a valid email address" }
  ]
}

// Server Error
{
  success: false,
  message: "Internal server error. Please try again later."
}

// Success Response
{
  success: true,
  message: "Successfully subscribed to newsletter!",
  subscription: { ... }
}
```

---

## 🔄 Future Enhancements

### Newsletter Features
- [ ] Email integration (SendGrid, Mailchimp)
- [ ] Bulk email campaigns
- [ ] Email templates
- [ ] Analytics dashboard
- [ ] A/B testing

### Contact Features
- [ ] File upload support
- [ ] Real-time notifications
- [ ] Chat integration
- [ ] Ticket system
- [ ] SLA tracking

### General Improvements
- [ ] Webhook support
- [ ] API rate limiting per user
- [ ] Caching layer
- [ ] Monitoring and logging
- [ ] Automated testing
