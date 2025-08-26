# Email Verification Setup Guide

## Overview
The RentACar application now includes email verification functionality for customers and drivers. When users are created from the admin panel, they will receive verification emails (except for admins who are auto-verified).

## Features
- **Email verification for customers and drivers** when created from admin panel
- **Auto-verification for admins** (no email verification needed)
- **Welcome emails** sent after successful verification
- **Resend verification** functionality
- **24-hour expiration** for verification tokens

## Setup Instructions

### 1. Install Dependencies
First, install nodemailer in the server:
```bash
cd server
npm install nodemailer
```

### 2. Configure Email Settings
Add the following environment variables to your `server/.env` file:

#### For Development (Gmail):
```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@rentacar.com
FRONTEND_URL=http://localhost:3000
```

#### For Production (SMTP):
```env
# Email Configuration
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
EMAIL_FROM=noreply@rentacar.com
FRONTEND_URL=https://yourdomain.com
```

### 3. Gmail App Password Setup
If using Gmail for development:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Use this app password in `EMAIL_PASS`

### 4. Email Templates
The system includes two email templates:
- **Verification Email**: Sent to customers/drivers when created
- **Welcome Email**: Sent after successful verification

## How It Works

### User Creation Flow:
1. **Admin creates user** from admin panel
2. **System checks user role**:
   - **Admin**: Auto-verified, welcome email sent
   - **Customer/Driver**: Verification email sent
3. **User receives email** with verification link
4. **User clicks link** to verify email
5. **System marks user as verified** and sends welcome email
6. **User can now login** and access dashboard

### Email Verification Page:
- **URL**: `/verify-email?token=VERIFICATION_TOKEN`
- **Features**:
  - Automatic verification when token is present
  - Manual email entry for resending verification
  - Success/error handling
  - Redirect to appropriate dashboard

### API Endpoints:
- `POST /api/auth/verify-email` - Verify email with token
- `POST /api/auth/resend-verification` - Resend verification email

## Testing

### Without Email Setup:
The system will still work without email configuration, but you'll see console errors about email sending failures. Users will still be created successfully.

### With Email Setup:
1. Create a customer or driver from admin panel
2. Check the email inbox for verification email
3. Click the verification link
4. User should be marked as verified

## Troubleshooting

### Common Issues:
1. **"Failed to send verification email"**
   - Check email credentials in `.env`
   - Verify Gmail app password is correct
   - Check if 2FA is enabled for Gmail

2. **"Invalid or expired verification token"**
   - Tokens expire after 24 hours
   - Use resend verification feature

3. **Email not received**
   - Check spam folder
   - Verify email address is correct
   - Check email service configuration

### Debug Mode:
Check server console for email-related logs:
- "Verification email sent to [email]"
- "Welcome email sent to [email]"
- "Error sending verification email: [error]"

## Security Notes
- Verification tokens expire after 24 hours
- Tokens are stored securely in the database
- Email verification is required for non-admin users to login
- Failed email sending doesn't prevent user creation

