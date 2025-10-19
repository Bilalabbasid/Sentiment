# Aura - AI Customer Feedback Analyst

**Aura** is a full-stack SaaS application that automatically ingests and analyzes customer feedback from multiple sources using AI. Built with React, Node.js, PostgreSQL, and Google's Gemini AI.

## 🚀 Features

- **AI-Powered Analysis**: Automatic sentiment analysis, issue extraction, and summary generation using Google Gemini
- **Multi-Source Integration**: Connect Google Reviews, Twitter, Instagram, Facebook, Zendesk, and more
- **Real-Time Dashboard**: Beautiful, data-focused dashboard with KPIs, charts, and live feedback feed
- **Project Management**: Manage multiple businesses/products from a single account
- **Firebase Authentication**: Secure Google Sign-In integration
- **Background Processing**: Automated hourly data fetching and AI analysis with cron jobs
- **Dark Mode UI**: Modern, clean interface built with Tailwind CSS

## 📁 Project Structure

```
aura/
├── server/              # Backend (Node.js + Express)
│   ├── server.js        # Main server entry point
│   ├── db.js            # PostgreSQL connection
│   ├── firebase.js      # Firebase Admin SDK
│   ├── authMiddleware.js # Authentication middleware
│   ├── geminiService.js # AI analysis service
│   ├── cron.js          # Background data fetcher
│   ├── schema.sql       # Database schema
│   └── routes/          # API routes
│       ├── projects.js
│       ├── sources.js
│       └── dashboard.js
│
└── client/              # Frontend (React + Vite)
    ├── src/
    │   ├── App.jsx      # Main app with routing
    │   ├── firebase.js  # Firebase client config
    │   ├── context/     # React contexts
    │   │   └── AuthContext.jsx
    │   ├── pages/       # Page components
    │   │   ├── LoginPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   └── SettingsPage.jsx
    │   └── components/  # Reusable components
    │       ├── KPIs.jsx
    │       ├── TopIssues.jsx
    │       ├── SentimentChart.jsx
    │       └── FeedbackFeed.jsx
    └── ...
```

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express** - Web server
- **PostgreSQL** - Database
- **Firebase Admin** - Authentication
- **Google Gemini AI** - Feedback analysis
- **node-cron** - Scheduled jobs

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Firebase** - Authentication

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Firebase project with Google Sign-In enabled
- Google Gemini API key

### 1. Clone and Install Dependencies

\`\`\`bash
cd aura

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
\`\`\`

### 2. Database Setup

Create a PostgreSQL database and run the schema:

\`\`\`bash
# Create database
createdb aura

# Run schema
psql -d aura -f server/schema.sql
\`\`\`

### 3. Environment Configuration

**Server (.env)**

\`\`\`bash
cd server
cp .env.example .env
# Edit .env with your credentials
\`\`\`

**Client (.env)**

\`\`\`bash
cd client
cp .env.example .env
# Edit .env with your Firebase config
\`\`\`

### 4. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Google Sign-In** in Authentication
4. Generate a **service account key** for the server
5. Get **web app config** for the client

### 5. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add to server `.env` as `GEMINI_API_KEY`

## 🚀 Running the Application

### Development Mode

**Terminal 1 - Backend:**
\`\`\`bash
cd server
npm run dev
\`\`\`

**Terminal 2 - Frontend:**
\`\`\`bash
cd client
npm run dev
\`\`\`

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Production Mode

**Backend:**
\`\`\`bash
cd server
npm start
\`\`\`

**Frontend:**
\`\`\`bash
cd client
npm run build
npm run preview
\`\`\`

## 📊 API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create a new project
- `GET /api/projects/:id` - Get project details
- `DELETE /api/projects/:id` - Delete project

### Data Sources
- `GET /api/sources/:projectId` - Get all sources for a project
- `POST /api/sources` - Add a new data source
- `PUT /api/sources/:id` - Update source credentials
- `DELETE /api/sources/:id` - Delete source

### Dashboard
- `GET /api/dashboard/:projectId` - Get comprehensive dashboard data
  - KPIs (total feedback, sentiment score, etc.)
  - Sentiment trends over time
  - Top issues ranked by frequency
  - Recent feedback with AI analysis

All endpoints require Firebase ID token in `Authorization: Bearer <token>` header.

## 🔧 Configuration

### Cron Schedule

Edit `CRON_SCHEDULE` in server `.env`:

\`\`\`bash
# Every hour (default)
CRON_SCHEDULE=0 * * * *

# Every 30 minutes
CRON_SCHEDULE=*/30 * * * *

# Every 6 hours
CRON_SCHEDULE=0 */6 * * *
\`\`\`

### Data Source Integration

Currently, the data source fetchers are placeholder implementations. To implement actual integrations:

1. Edit `server/cron.js`
2. Implement the specific fetcher function (e.g., `fetchGoogleReviews()`)
3. Use the stored credentials from the database
4. Return array of feedback objects with structure:
   \`\`\`javascript
   {
     content: string,
     author: string,
     timestamp: Date,
     externalId: string
   }
   \`\`\`

## 🎨 UI Screenshots

- **Login Page**: Google Sign-In with features list
- **Dashboard**: KPIs, sentiment chart, top issues, feedback feed
- **Settings**: Project and data source management

## 🔒 Security Notes

- **Credentials Storage**: In production, encrypt source credentials before storing in database
- **Firebase Rules**: Configure Firestore/Storage security rules
- **Environment Variables**: Never commit `.env` files
- **Rate Limiting**: Add rate limiting middleware for API endpoints
- **Input Validation**: Enhance validation for user inputs

## 🚧 Future Enhancements

- [ ] Implement actual data source fetchers (Google, Twitter, etc.)
- [ ] Add email notifications for critical issues
- [ ] Export dashboard reports (PDF/CSV)
- [ ] Advanced filtering and date range selection
- [ ] Team collaboration features
- [ ] Webhook integration for real-time updates
- [ ] Multi-language support
- [ ] Custom AI prompts per project

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

**Built with ❤️ using AI-powered tools**
