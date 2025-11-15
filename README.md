# Mankind Foundation Ghana - Patient Registration System

A comprehensive web-based patient registration and screening database system designed for Mankind Foundation Ghana's healthcare outreach programs.

## Features

### Core Functions
- **Patient Onboarding**: Complete demographic details, contact information, screening category assignment, and unique ID generation
- **Visit Management**: Check-in/check-out tracking, services received recording, and health worker notes
- **Shared Database**: Real-time co-editing capabilities for multiple NGO staff members
- **Basic Analytics**: Total registrations, attendance tracking, age/sex distribution, and service uptake analysis
- **Export Options**: CSV and PDF reporting for donors and partners

### Technical Features
- **Authentication & Role Management**: Admin, data-entry officer, clinician, and supervisor roles
- **Row-Level Security**: Comprehensive data protection with RLS policies
- **Audit Logging**: Complete change tracking for compliance and accountability
- **Responsive Design**: Mobile-friendly interface for field operations
- **Real-time Updates**: Live data synchronization across multiple users

## Technology Stack

- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Database**: PostgreSQL with Row-Level Security
- **Authentication**: Supabase Auth with role-based access control
- **Charts**: Recharts for data visualization
- **Export**: PapaParse (CSV), jsPDF (PDF reports)
- **Offline Support**: Planned (IndexedDB with Dexie.js)

## Quick Start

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

   Update `.env.local` with your Supabase project details:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Database Setup**
   
   Run the database migrations in your Supabase project:
   
   - `001_create_core_tables.sql` - Creates core database schema
   - `002_create_rls_policies.sql` - Implements Row-Level Security
   - `003_cleanup_and_triggers.sql` - Sets up audit triggers and utility functions

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Schema

### Core Tables
- **patients**: Patient demographic information and consent tracking
- **visits**: Visit records with check-in/out times and services
- **staff**: User accounts linked to Supabase auth
- **locations**: Healthcare facility locations
- **services**: Available healthcare services
- **audit_logs**: Complete audit trail for all changes

### Security Features
- Row-Level Security (RLS) policies protect sensitive health information
- Role-based access control (admin, supervisor, clinician, data_entry)
- Audit logging for all CRUD operations
- Patient consent tracking and validation

## User Roles

### Admin
- Full system access
- User management
- System configuration
- All reports and analytics

### Supervisor
- Location-specific patient access
- Staff supervision
- Local reporting
- Visit management

### Clinician
- Patient care access
- Medical service recording
- Patient notes and updates
- Location-specific data

### Data Entry
- Patient registration
- Visit creation
- Basic data entry tasks
- Limited to assigned location

## Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
npm run build
npm start
```

## Environment Variables

Required environment variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Application Configuration
NEXT_PUBLIC_APP_NAME="Mankind Foundation Ghana Patient Registration System"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Security Considerations

- All patient data is protected by Row-Level Security policies
- Patient consent is mandatory for registration
- Audit logs track all system changes
- Role-based access controls limit data access
- HIPAA-compliant data handling practices

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For technical support or questions:
- Email: support@mankindfoundation.org
- Documentation: [Project Wiki](wiki-link)
- Issues: [GitHub Issues](issues-link)

## License

This project is proprietary software developed for Mankind Foundation Ghana. All rights reserved.

---

**Mankind Foundation Ghana**  
*Improving Healthcare Access Through Technology*