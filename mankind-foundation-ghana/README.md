# Mankind Foundation Ghana - Patient Registration System

A comprehensive patient registration and screening database system built for Mankind Foundation Ghana to manage patient data, track visits, and generate reports for donor and partner organizations.

## Features

### Core Functionality
- **Patient Registration**: Complete patient onboarding with demographic details, contact information, screening categories, and unique ID assignment
- **Visit Management**: Track patient visits with check-in/check-out functionality, service tracking, and health worker notes
- **Multi-user Access**: Shared real-time database allowing multiple NGO staff to enter and view records simultaneously
- **Role-based Access Control**: Different permission levels for admin, data-entry, clinician, and supervisor roles
- **Data Security**: Row-level security (RLS) policies protecting patient health information (PHI)

### Analytics & Reporting
- **Basic Analytics**: Registration statistics, attendance tracking, age/sex distribution analysis, service uptake monitoring
- **Export Functionality**: CSV and PDF export capabilities for reporting to donors and partners
- **Real-time Dashboard**: Live statistics and visualizations using interactive charts

### Technical Features
- **Web-based System**: Built with Next.js and Supabase for cloud deployment
- **Mobile-friendly**: Responsive design suitable for tablet and mobile use in field operations
- **Offline Capability**: IndexedDB storage with sync queue for areas with poor connectivity
- **Audit Logging**: Complete change tracking with database triggers for compliance
- **Patient Consent**: Built-in consent tracking and validation

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **State Management**: React Hook Form with Zod validation
- **Charts & Visualization**: Recharts
- **Export**: PapaParse (CSV), jsPDF (PDF)
- **Offline Storage**: Dexie.js (IndexedDB)

## Project Structure

```
mankind-foundation-ghana/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── dashboard/          # Dashboard and analytics
│   │   ├── patients/           # Patient management
│   │   ├── visits/             # Visit tracking
│   │   ├── reports/            # Reports and exports
│   │   └── login/              # Authentication
│   ├── components/             # Reusable React components
│   ├── lib/                    # Utilities and configurations
│   └── types/                  # TypeScript type definitions
├── supabase/
│   ├── migrations/             # Database schema and policies
│   └── config.toml            # Supabase configuration
├── public/                     # Static assets
└── vercel.json                # Deployment configuration
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mankind-foundation-ghana
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Copy the example environment file and configure your Supabase credentials:
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` with your Supabase project details:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Database Setup**
   Apply the database migrations to your Supabase project:
   ```bash
   supabase db push
   ```

5. **Run Development Server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Default Users

The system comes with pre-configured user roles. Contact your system administrator for initial login credentials.

## Deployment

### Vercel Deployment

1. **Connect to Vercel**
   - Push your code to GitHub
   - Connect your repository to Vercel
   - Configure environment variables in Vercel dashboard

2. **Environment Variables**
   Add these to your Vercel project settings:
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   ```

3. **Deploy**
   Vercel will automatically deploy your application on push to the main branch.

### Supabase Configuration

1. **Database Migrations**
   Apply all migration files in order:
   ```bash
   supabase db push
   ```

2. **Row-Level Security**
   RLS policies are automatically applied through migrations to protect patient data.

3. **Authentication**
   Configure email authentication in your Supabase project settings.

## User Roles & Permissions

### Admin
- Full system access
- User management
- System configuration
- All data access

### Data Entry
- Patient registration
- Visit management
- Basic reporting
- Limited to assigned locations

### Clinician
- Patient care records
- Visit notes and services
- Medical data access
- Location-based access

### Supervisor
- Team oversight
- Advanced reporting
- Data validation
- Multi-location access

## Data Security

### Row-Level Security (RLS)
All patient data is protected by comprehensive RLS policies that ensure:
- Users only see patients from their assigned locations
- Role-based access to sensitive information
- Patient consent validation before data access
- Audit logging of all data changes

### Audit Trail
Complete audit logging tracks:
- User authentication events
- Patient data modifications
- Visit record changes
- System access patterns

## API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `GET /api/auth/user` - Current user info

### Patients
- `GET /api/patients` - List patients with filters
- `POST /api/patients` - Create new patient
- `GET /api/patients/[id]` - Get patient details
- `PUT /api/patients/[id]` - Update patient

### Visits
- `GET /api/visits` - List visits
- `POST /api/visits` - Create new visit
- `PUT /api/visits/[id]` - Update visit
- `POST /api/visits/[id]/checkout` - Check out patient

### Reports
- `GET /api/reports/analytics` - Dashboard statistics
- `GET /api/reports/export/csv` - Export CSV data
- `GET /api/reports/export/pdf` - Export PDF reports

## Offline Functionality

The system includes offline capabilities using IndexedDB:
- Patient data cached locally
- Visit records stored offline
- Automatic sync when connection restored
- Conflict resolution for simultaneous edits

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For technical support or questions:
- Check the documentation
- Review the audit logs
- Contact your system administrator
- Submit issues through the project repository

## License

This project is proprietary software developed for Mankind Foundation Ghana. All rights reserved.

## Acknowledgments

- Built for Mankind Foundation Ghana
- Designed for healthcare workers in the field
- Optimized for low-bandwidth environments
- Compliant with healthcare data protection standards