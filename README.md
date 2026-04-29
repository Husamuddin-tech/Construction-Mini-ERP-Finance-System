# 🏗️ Construction Mini ERP & Finance System

A full-stack Enterprise Resource Planning (ERP) and Finance Management System designed specifically for the construction industry.

## ✨ Features

### User Management
- Role-based access control (Admin, Finance Manager, Project Manager)
- JWT authentication
- User registration and login
- Audit logging

### Finance Module
- **General Ledger** - Chart of accounts management
- **Accounts Receivable (AR)** - Invoice management
- **Accounts Payable (AP)** - Vendor bill management
- **Multi-Currency Support** - Handle multiple currencies with exchange rates

### Project Management
- Project tracking with budgets
- Customer association
- Status management (Planning, In Progress, Completed)

### AI Insights (Prototype)
- Predictive risk scoring
- Cash flow forecasting
- Budget variance analysis

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** (development) / PostgreSQL (production)
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Chart.js** for data visualization
- **Axios** for API calls

## 🚀 Getting Started

### Prerequisites
- Node.js >= 16.0.0
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mini-erp-project.git
   cd mini-erp-project
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

4. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

5. **Start the Backend Server**
   ```bash
   cd ../server
   npm start
   ```

6. **Start the Frontend Development Server**
   ```bash
   cd ../client
   npm run dev
   ```

7. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@buildfinance.com | admin123 |
| Finance Manager | finance@buildfinance.com | finance123 |
| Project Manager | pm@buildfinance.com | pm123 |

## 📁 Project Structure

```
mini-erp-project/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React Context providers
│   │   ├── pages/         # Page components
│   │   └── services/      # API services
│   └── package.json
│
├── server/                 # Node.js Backend
│   ├── config/            # Database configuration
│   ├── controllers/       # Route controllers
│   ├── database/          # SQL schemas and seeds
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   └── package.json
│
└── README.md
```

## 🔒 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Finance
- `GET /api/finance/accounts` - Get chart of accounts
- `GET /api/finance/invoices` - Get invoices
- `GET /api/finance/vendors` - Get vendors
- `GET /api/finance/customers` - Get customers

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## 🌐 Deployment

### Vercel Deployment
The project includes a `vercel.json` configuration for easy deployment:

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`

## 📝 License

MIT License

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
