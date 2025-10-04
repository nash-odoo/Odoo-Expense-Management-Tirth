# 💼 Enterprise Expense Management System

A comprehensive, modern expense management solution built with Next.js, TypeScript, and Supabase. This system provides role-based access control, automated expense processing, and intelligent receipt scanning capabilities.

## ✨ Features

### 🔐 *Authentication & Authorization*
- *Multi-role System*: Admin, Manager, Employee, Finance, Director roles
- *Secure Authentication*: Supabase-powered authentication with RLS policies
- *Company-based Access*: Multi-tenant architecture with company isolation
- *Session Management*: Persistent login with automatic session restoration

### 💰 *Expense Management*
- *Smart Receipt Scanning*: OCR-powered receipt processing with Tesseract.js
- *Multi-currency Support*: Real-time currency conversion with Exchange Rate API
- *Automated Data Extraction*: AI-powered field population from receipt images
- *Expense Categories*: Customizable categories and departments per company
- *Receipt Storage*: Secure file upload and storage with preview capabilities

### 📊 *Analytics & Reporting*
- *Interactive Dashboards*: Role-specific dashboards with real-time data
- *Visual Analytics*: Charts and graphs using Recharts library
- *Expense Tracking*: Comprehensive expense history and status tracking
- *Financial Insights*: Spending patterns and budget analysis
- *Export Capabilities*: Data export for external reporting

### 🔄 *Approval Workflow*
- *Multi-level Approvals*: Configurable approval chains based on amount and role
- *Status Tracking*: Real-time expense status updates
- *Notification System*: Automated notifications for approvals and rejections
- *Audit Trail*: Complete audit logging for compliance and transparency

### 🏢 *Admin Features*
- *User Management*: Create, update, and manage user accounts
- *Company Settings*: Configure company-specific settings and policies
- *Category Management*: Manage expense categories and departments
- *System Configuration*: Global system settings and preferences

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Exchange Rate API key (optional)

### Installation

1. *Clone the repository*
   bash
   git clone <repository-url>
   cd v0-odoo-expense-management-main
   

2. *Install dependencies*
   bash
   npm install --legacy-peer-deps
   

3. *Environment Setup*
   Create a .env.local file in the root directory:
   env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   EXCHANGE_RATE_API_KEY=your_exchange_rate_api_key
   

4. *Database Setup*
   Run the SQL schema in your Supabase project:
   bash
   # Copy and execute the contents of supabase-schema-final.sql
   # in your Supabase SQL editor
   

5. *Start the development server*
   bash
   npm run dev
   

6. *Access the application*
   Open [http://localhost:3000](http://localhost:3000) in your browser

## 🏗 Architecture

### *Frontend Stack*
- *Next.js 14*: React framework with App Router
- *TypeScript*: Type-safe development
- *Tailwind CSS*: Utility-first styling
- *Shadcn/ui*: Modern component library
- *Recharts*: Data visualization
- *Tesseract.js*: OCR processing

### *Backend Stack*
- *Supabase*: Backend-as-a-Service
- *PostgreSQL*: Database with RLS policies
- *Row Level Security*: Data isolation and access control
- *Real-time Subscriptions*: Live data updates

### *Key Components*


📁 app/
├── 📁 admin-dashboard/     # Admin-specific features
├── 📁 analytics/           # Analytics and reporting
├── 📁 approvals/           # Expense approval workflow
├── 📁 dashboard/           # Main dashboard
├── 📁 expenses/            # Expense management
└── 📁 login/              # Authentication

📁 components/
├── 📁 admin/              # Admin components
├── 📁 auth/               # Authentication components
├── 📁 dashboards/         # Dashboard components
└── 📁 ui/                 # Reusable UI components

📁 lib/
├── auth-context-supabase.tsx  # Authentication context
├── ocr-service.ts             # OCR processing
├── currency-service.ts        # Currency conversion
└── approval-engine.ts         # Approval logic


## 🔧 Configuration

### *Database Schema*
The system uses a comprehensive PostgreSQL schema with:
- *Users table*: User management with role-based access
- *Companies table*: Multi-tenant company data
- *Expenses table*: Expense records with approval workflow
- *Categories/Departments*: Customizable expense classification
- *Audit logs*: Complete activity tracking

### *Role-Based Access Control*
- *Admin*: Full system access, user management, company settings
- *Manager*: Team expense oversight, approval authority
- *Employee*: Expense submission, personal expense tracking
- *Finance*: Financial reporting, payment processing
- *Director*: High-level approvals, strategic oversight

### *Security Features*
- *Row Level Security*: Database-level access control
- *JWT Authentication*: Secure token-based authentication
- *Data Encryption*: Sensitive data encryption at rest
- *Audit Logging*: Complete activity tracking
- *Input Validation*: Comprehensive data validation

## 📱 User Interface

### *Responsive Design*
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface
- Progressive Web App capabilities

### *Accessibility*
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

## 🔄 Workflow

### *Expense Submission*
1. User uploads receipt image
2. OCR extracts expense data automatically
3. User reviews and confirms details
4. Expense submitted for approval
5. Notification sent to approvers

### *Approval Process*
1. Manager receives notification
2. Reviews expense details and receipt
3. Approves or rejects with comments
4. Status updated in real-time
5. User receives notification

### *Analytics & Reporting*
1. Real-time dashboard updates
2. Interactive charts and graphs
3. Export capabilities for external tools
4. Custom date range filtering
5. Role-based data access

## 🛠 Development

### *Code Structure*
- *TypeScript*: Full type safety
- *ESLint*: Code quality enforcement
- *Prettier*: Code formatting
- *Husky*: Git hooks for quality
- *Jest*: Unit testing framework

### *API Integration*
- *Supabase Client*: Database operations
- *Exchange Rate API*: Currency conversion
- *Tesseract.js*: OCR processing
- *File Upload*: Receipt storage

### *Testing*
bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e


## 📈 Performance

### *Optimization Features*
- *Code Splitting*: Lazy loading of components
- *Image Optimization*: Next.js image optimization
- *Caching*: Intelligent data caching
- *Bundle Analysis*: Webpack bundle analyzer
- *Performance Monitoring*: Real-time performance tracking

### *Scalability*
- *Horizontal Scaling*: Multi-instance deployment
- *Database Optimization*: Query optimization and indexing
- *CDN Integration*: Global content delivery
- *Caching Strategy*: Redis and browser caching

## 🔒 Security

### *Data Protection*
- *Encryption*: AES-256 encryption for sensitive data
- *Access Control*: Role-based permissions
- *Audit Logging*: Complete activity tracking
- *Data Retention*: Configurable retention policies
- *GDPR Compliance*: Privacy-focused design

### *Authentication Security*
- *JWT Tokens*: Secure authentication tokens
- *Session Management*: Automatic session handling
- *Password Security*: Bcrypt hashing
- *Multi-factor Authentication*: Optional 2FA support

## 🚀 Deployment

### *Production Deployment*
1. *Build the application*
   bash
   npm run build
   

2. *Deploy to Vercel/Netlify*
   bash
   # Vercel
   vercel --prod

   # Netlify
   netlify deploy --prod
   

3. *Configure environment variables*
   - Set production Supabase credentials
   - Configure API keys
   - Set up domain and SSL

### *Docker Deployment*
bash
# Build Docker image
docker build -t expense-management .

# Run container
docker run -p 3000:3000 expense-management


## 📚 Documentation

### *API Documentation*
- *REST API*: Comprehensive API documentation
- *GraphQL*: Alternative API interface
- *Webhooks*: Event-driven integrations
- *SDK*: Client libraries for integration

### *User Guides*
- *Admin Guide*: System administration
- *User Manual*: End-user documentation
- *Developer Guide*: Integration and customization
- *Troubleshooting*: Common issues and solutions

## 🤝 Contributing

### *Development Setup*
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

### *Code Standards*
- Follow TypeScript best practices
- Write comprehensive tests
- Document new features
- Follow the existing code style



---

*Built with ❤ for modern expense management*
