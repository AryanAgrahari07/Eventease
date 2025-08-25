# EventEase

EventEase is a comprehensive event management platform that allows users to create, manage, and participate in events. Built with modern web technologies, it provides a robust solution for event organizers and attendees with features like event creation, RSVP management, analytics, notifications, and more.

## Features

- **User Authentication**: Secure login, registration, email verification with OTP, and role-based access control
- **Event Management**: Create, edit, and delete events with detailed information and customizable fields
- **RSVP System**: Allow attendees to register for events with custom fields and status tracking
- **Analytics Dashboard**: Track views, RSVPs, conversion rates, and attendance metrics with visual charts
- **Notification System**: Real-time notifications for event updates, RSVPs, and reminders
- **Export Functionality**: Export attendee data in CSV format
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components, Framer Motion
- **Authentication**: Better Auth (type-safe authentication with OTP verification)
- **Database**: PostgreSQL with Prisma ORM
- **Email**: Nodemailer with SMTP
- **Analytics**: Recharts for data visualization
- **Deployment**: Vercel (Edge Functions)
- **Runtime**: Node.js v22.16.0

## Getting Started

### Prerequisites

- Node.js v22.16.0 or higher
- PostgreSQL database (local or Supabase)
- SMTP server for email notifications
- npm or yarn package manager

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/eventease.git
   cd eventease
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your actual values (see [Environment Setup](#environment-setup))

4. Set up the database:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Detailed Setup Guide

### Database Setup

1. **Local PostgreSQL Setup**:
   - Install PostgreSQL on your machine
   - Create a new database: `createdb eventease`
   - Update the `DB_URL` in `.env.local` with your connection string

2. **Supabase Setup**:
   - Create a new project on [Supabase](https://supabase.com/)
   - Get your PostgreSQL connection string from the project settings
   - Update the `DB_URL` in `.env.local`

3. **Database Initialization**:
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Apply schema to database
   npm run db:push
   
   # Seed the database with initial data
   npm run db:seed
   ```

4. **Database Management**:
   - Use Prisma Studio to manage your data: `npm run db:studio`
   - Create migrations for schema changes: `npm run db:migrate`

### Authentication Setup

1. **Configure Better Auth**:
   - Set `BETTER_AUTH_SECRET` in `.env.local` (use a strong random string)
   - Set `BETTER_AUTH_URL` to your application URL (http://localhost:3000 for development)

2. **Email Verification**:
   - Set up SMTP for email delivery:
     - Configure SMTP settings in `.env.local`:
       - `SMTP_HOST`: Your SMTP server host
       - `SMTP_PORT`: Your SMTP server port (typically 587)
       - `OTP_EMAIL`: Email address to send from
       - `OTP_PASSWORD`: Password for the email account

3. **Session Management**:
   - Sessions are stored in the database and include metadata like IP address and user agent
   - Configure session expiration time in the auth configuration

### Email Setup

1. Set up SMTP for transactional emails:
   ```
   SMTP_HOST="smtp.yourprovider.com"
   SMTP_PORT=587
   OTP_EMAIL="noreply@yourdomain.com"
   OTP_PASSWORD="your-email-password"
   ```

2. Email templates are defined in the `src/lib/email.ts` file

## Project Structure

```
eventease/
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma       # Prisma schema definition
│   └── seed.ts             # Database seeding
├── public/                 # Static assets
├── src/
│   ├── app/                # Next.js app router
│   │   ├── (auth)/         # Authentication pages (login, register)
│   │   ├── (dashboard)/    # Protected dashboard pages
│   │   ├── api/            # API routes
│   │   └── event/          # Public event pages
│   ├── components/         # React components
│   │   ├── ui/             # UI components (shadcn/ui)
│   │   ├── forms/          # Form components
│   │   ├── layout/         # Layout components
│   │   └── features/       # Feature-specific components
│   ├── lib/                # Utility functions
│   │   ├── auth.ts         # Authentication configuration
│   │   ├── db.ts           # Database client
│   │   ├── permissions.ts  # Permission system
│   │   ├── email.ts        # Email templates and sending functions
│   │   └── utils.ts        # Helper functions
│   ├── hooks/              # Custom React hooks
│   └── middleware.ts       # Next.js middleware for auth protection
├── next.config.js          # Next.js configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## Environment Setup

Create a `.env.local` file with the following variables:

```
# Database
DB_URL="postgresql://username:password@localhost:5432/eventease"

# Authentication
BETTER_AUTH_SECRET="your-secret-key-change-this-in-production"
BETTER_AUTH_URL="http://localhost:3000"

# Email Service (SMTP)
SMTP_HOST="smtp.yourprovider.com"
SMTP_PORT=587
OTP_EMAIL="noreply@yourdomain.com"
OTP_PASSWORD="your-email-password"

# Analytics (Optional)
VERCEL_ANALYTICS_ID="your-analytics-id"
```

## User Roles and Permissions

EventEase implements a comprehensive role-based access control system with four user roles:

### 1. ADMIN
- **Permissions**:
  - Full system access
  - Manage all users (create, update, delete)
  - Change user roles
  - Manage all events (create, update, delete)
  - Access all analytics data
  - Export all attendee data
  - Moderate content

### 2. STAFF
- **Permissions**:
  - Create and manage events
  - Moderate events and help users
  - View analytics for all events
  - Export attendee data
  - Cannot delete events or change user roles

### 3. EVENT_OWNER
- **Permissions**:
  - Create and manage their own events
  - View analytics for their own events
  - Export attendee data for their own events
  - Cannot access other users' events or data

### 4. PUBLIC
- **Permissions**:
  - View public events
  - Register for events (RSVP)
  - Update their own RSVPs
  - Cannot create or manage events

## User Guides

### Admin Guide

1. **Login**:
   - Access the platform at `/login`
   - Use admin credentials (admin@eventease.com in development)
   - Complete OTP verification if required

2. **User Management**:
   - Navigate to Dashboard > Users
   - View all users in the system
   - Change user roles using the role dropdown
   - Delete users if necessary

3. **Event Management**:
   - Create events from Dashboard > Events > Create Event
   - View and manage all events in the system
   - Edit or delete any event

4. **Analytics**:
   - Access analytics for any event from Dashboard > Events > [Event] > Analytics
   - View comprehensive data including views, RSVPs, and conversion rates

### Staff Guide

1. **Login**:
   - Access the platform at `/login`
   - Use staff credentials (staff@eventease.com in development)
   - Complete OTP verification if required

2. **Event Management**:
   - Create events from Dashboard > Events > Create Event
   - Moderate all events in the system
   - Edit events but cannot delete them

3. **Attendee Management**:
   - Access attendee lists from Dashboard > Events > [Event] > Attendees
   - Export attendee data in CSV format
   - Update RSVP statuses (confirm, waitlist, decline)

### Event Owner Guide

1. **Login/Registration**:
   - Register at `/register` or login at `/login`
   - Complete email verification process with OTP

2. **Creating an Event**:
   - Navigate to Dashboard > Events > Create Event
   - Fill in the event form:
     - Title: Enter a descriptive title
     - Description: Provide details about the event
     - Start Date/Time: Set when the event begins
     - End Date/Time (Optional): Set when the event ends
     - Location: Enter the physical or virtual location
     - Capacity (Optional): Set maximum number of attendees
     - Public/Private: Toggle event visibility
   - Click "Create Event" to publish

3. **Managing Events**:
   - View your events at Dashboard > Events
   - Edit event details by clicking "Edit" on any event card
   - Track RSVPs and attendees at [Event] > Attendees
   - View analytics at [Event] > Analytics

4. **Export Data**:
   - Go to [Event] > Attendees
   - Click "Export" and select CSV format
   - Download the file with attendee information

### Public User Guide

1. **Browsing Events**:
   - Visit the homepage to see featured events
   - Browse all public events at `/events`
   - Use filters to find events by date, location, etc.

2. **Event Registration (RSVP)**:
   - Click on an event to view details
   - Click "RSVP" button
   - Fill in the registration form:
     - Name: Your full name
     - Email: Your contact email
     - Phone (Optional): Contact number
     - Dietary Restrictions (Optional): Any food requirements
     - Additional Notes (Optional): Any special requests
   - Submit the form to complete registration

3. **Managing RSVPs**:
   - Access your RSVPs from your user profile
   - Update or cancel RSVPs before the event date

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Check TypeScript types
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Create a new migration
- `npm run db:seed` - Seed the database
- `npm run db:studio` - Open Prisma Studio
- `npm run test` - Run tests

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import the project in Vercel
3. Set up the required environment variables
4. Deploy the application

### Database Deployment

1. Create a PostgreSQL database on Supabase
2. Update the DB_URL environment variable
3. Run migrations on the production database:
   ```bash
   npm run db:migrate:prod
   ```

## Security Considerations

- All passwords are securely hashed using bcrypt
- OTP verification is used for email verification
- Session tokens are securely stored and have expiration times
- Role-based access control prevents unauthorized access
- API routes are protected with appropriate middleware
- SMTP connections use TLS for secure email transmission

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -am 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/)
- [React](https://reactjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Prisma](https://www.prisma.io/)
- [Better Auth](https://better-auth.dev/)
- [Nodemailer](https://nodemailer.com/)
- [Recharts](https://recharts.org/)