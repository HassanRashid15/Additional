# Professional Gmail Configuration Guide

## 🚀 Quick Setup

### 1. Environment Variables
Create or update your `server/.env` file with these professional settings:

```env
# ========================================
# RENT A CAR - SERVER ENVIRONMENT CONFIG
# ========================================

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/rentacar

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# ========================================
# EMAIL CONFIGURATION (GMAIL)
# ========================================

# Gmail Account Settings
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=noreply@rentacar.com

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:3000

# ========================================
# PRODUCTION EMAIL CONFIGURATION
# ========================================
# Uncomment and configure for production

# SMTP_HOST=smtp.sendgrid.net
# SMTP_PORT=587
# SMTP_SECURE=false
# SMTP_USER=your-smtp-username
# SMTP_PASS=your-smtp-password

# ========================================
# FILE UPLOAD CONFIGURATION
# ========================================
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# ========================================
# SECURITY CONFIGURATION
# ========================================
# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS settings
CORS_ORIGIN=http://localhost:3000
```

## 🔐 Gmail App Password Setup

### Step 1: Enable 2-Factor Authentication
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Click on **Security** in the left sidebar
3. Under **Signing in to Google**, click **2-Step Verification**
4. Follow the steps to enable 2FA

### Step 2: Generate App Password
1. Go back to **Security** settings
2. Under **2-Step Verification**, click **App passwords**
3. Select **Mail** from the dropdown
4. Click **Generate**
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

### Step 3: Configure Environment
Replace in your `.env` file:
- `EMAIL_USER=your-actual-gmail@gmail.com`
- `EMAIL_PASS=your-16-character-app-password`

## 📧 Email Service Configuration

The email service is already configured in `server/services/emailService.js` with:

### Development Mode (Gmail):
```javascript
// Uses Gmail SMTP with app password
service: 'gmail',
auth: {
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS
}
```

### Production Mode (SMTP):
```javascript
// Uses custom SMTP server
host: process.env.SMTP_HOST,
port: process.env.SMTP_PORT,
secure: process.env.SMTP_SECURE === 'true',
auth: {
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS
}
```

## 🧪 Testing Your Configuration

### 1. Test Email Sending
Create a test user from the admin panel:
1. Go to `/admin/users`
2. Create a new customer or driver
3. Check console logs for email status
4. Check the user's email inbox

### 2. Verify Email Templates
The system sends two types of emails:

#### Verification Email:
- **Subject**: "Welcome to RentACar - Verify Your Email"
- **Content**: Professional HTML template with verification link
- **Link**: `http://localhost:3000/verify-email?token=VERIFICATION_TOKEN`

#### Welcome Email:
- **Subject**: "Welcome to RentACar - Your Account is Ready!"
- **Content**: Professional HTML template with dashboard access
- **Link**: `http://localhost:3000/dashboard`

## 🔍 Troubleshooting

### Common Issues:

#### 1. "Invalid login" Error
```
Error: Invalid login: 535-5.7.8 Username and Password not accepted
```
**Solution**: 
- Verify 2FA is enabled
- Use app password, not regular password
- Check email address is correct

#### 2. "Less secure app access" Error
```
Error: Username and Password not accepted
```
**Solution**: 
- Use app password instead of regular password
- App passwords bypass "less secure app" restrictions

#### 3. "Rate limit exceeded" Error
```
Error: Rate limit exceeded
```
**Solution**: 
- Gmail has daily sending limits
- For production, use services like SendGrid or Mailgun

### Debug Mode:
Check server console for these logs:
```
✅ Verification email sent: <message-id>
✅ Welcome email sent: <message-id>
❌ Error sending verification email: <error-details>
```

## 🚀 Production Deployment

### For Production, consider:
1. **SendGrid** (recommended)
2. **Mailgun**
3. **Amazon SES**
4. **Gmail Business** (higher limits)

### Production Environment Variables:
```env
# Production Email (SendGrid example)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

## 📊 Email Analytics

### Monitor these metrics:
- **Delivery Rate**: Should be >95%
- **Open Rate**: Track with email analytics
- **Click Rate**: Monitor verification link clicks
- **Bounce Rate**: Should be <5%

## 🔒 Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use strong JWT secrets** in production
3. **Rotate app passwords** regularly
4. **Monitor email sending** for abuse
5. **Use environment-specific** configurations

## 📞 Support

If you encounter issues:
1. Check the server console logs
2. Verify Gmail app password setup
3. Test with a simple email first
4. Check spam folder for test emails

---

**Note**: This configuration provides a professional, production-ready email system for your RentACar application.

