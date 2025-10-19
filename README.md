# Inngest Pipeline Dashboard

A complete serverless workflow solution built with Express.js, SvelteKit 5, and Inngest for background job processing. Features a modern UI with shadcn-svelte components and type-safe event-driven architecture.

## 🚀 Features

- **Express API** with TypeScript for hosting Inngest functions
- **SvelteKit 5** frontend with modern reactive primitives
- **BetterAuth Authentication** with email/password and social login support
- **Protected Routes** - Dashboard requires authentication
- **shadcn-svelte** UI components for beautiful, accessible design
- **Type-safe workflows** with event validation
- **Real-time monitoring** via Inngest dashboard
- **Multiple workflow examples**: user registration, data processing, report generation

## 📁 Project Structure

```
inngest-pipelines/
├── api/                          # Express.js API server
│   ├── src/
│   │   ├── inngest/
│   │   │   ├── client.ts         # Inngest client setup
│   │   │   ├── events.ts         # Type definitions for events
│   │   │   └── functions/        # Workflow functions
│   │   │       ├── process-user-data.ts
│   │   │       ├── process-data.ts
│   │   │       ├── send-email.ts
│   │   │       ├── generate-report.ts
│   │   │       └── index.ts
│   │   ├── routes/
│   │   │   └── trigger.ts        # API routes for triggering workflows
│   │   └── server.ts             # Express server setup
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── web/                          # SvelteKit frontend
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   │   └── inngest.ts    # API client
│   │   │   ├── components/
│   │   │   │   ├── ui/           # shadcn-svelte components
│   │   │   │   ├── workflow-card.svelte
│   │   │   │   └── trigger-section.svelte
│   │   │   └── utils.ts
│   │   ├── routes/
│   │   │   ├── +layout.svelte
│   │   │   └── +page.svelte      # Main dashboard
│   │   └── app.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── components.json
│   └── .env
└── README.md
```

## 🛠 Prerequisites

- **Node.js** 22+ (required for latest SvelteKit)
- **npm** package manager
- **Inngest account** (free at [inngest.com](https://inngest.com))

## ⚡ Quick Start

### 1. Install Dependencies

```bash
# Install API dependencies
cd api && npm install

# Install Web dependencies
cd ../web && npm install
```

### 2. Environment Setup

**API (.env):**
```env
PORT=3000
WEB_URL=http://localhost:5173
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
NODE_ENV=development
```

**Web (.env):**
```env
VITE_API_URL=http://localhost:3000
```

### 3. Start Development Servers

**Quick Start (Recommended):**
```bash
# Make scripts executable
chmod +x start-dev.sh test-endpoints.sh

# Start all development servers at once
./start-dev.sh
```

**Manual Start (Alternative):**
Open 3 terminal windows:

**Terminal 1 - Inngest Dev Server:**
```bash
npx inngest-cli@latest dev
```

**Terminal 2 - API Server:**
```bash
cd api && npm run dev
```

**Terminal 3 - Web App:**
```bash
cd web && npm run dev
```

**Note**: The startup script runs all servers in the background and creates log files (`inngest.log`, `api.log`, `web.log`) for easy monitoring. Use `tail -f [logfile]` to view live logs.

### 4. Access the Applications

- **Web Dashboard**: http://localhost:5173
- **API Server**: http://localhost:3000
- **Inngest Dashboard**: http://localhost:8288

## 📊 Available Workflows

### 1. User Registration
Multi-step workflow that:
- Validates user data
- Sends welcome email
- Creates user profile

### 2. Data Processing
Background data processing that:
- Processes batch data
- Computes analytics
- Includes automatic retries

### 3. Report Generation
Complex workflow that:
- Fetches data from sources
- Generates visualizations
- Creates PDF reports
- Sends email notifications

## 🎯 Usage

1. Open the web dashboard at http://localhost:5173
2. Click on any workflow card to trigger it
3. Monitor execution in real-time via the Inngest dashboard
4. View API logs in the terminal

## 🏗 Development

### API Server Scripts

```bash
cd api
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm start        # Start production server
```

### Web App Scripts

```bash
cd web
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run check    # Run type checking
```

### Adding New Workflows

1. **Define Event Type** in `api/src/inngest/events.ts`
2. **Create Function** in `api/src/inngest/functions/`
3. **Export Function** in `api/src/inngest/functions/index.ts`
4. **Add API Route** in `api/src/routes/trigger.ts`
5. **Update Web Client** in `web/src/lib/api/inngest.ts`
6. **Add UI Components** in the dashboard

## 🎨 Customization

### Styling
- Built with **Tailwind CSS**
- Uses **shadcn-svelte** design system
- CSS variables for easy theming
- Dark mode support included

### Components
Add new shadcn-svelte components:
```bash
cd web
npx shadcn-svelte@latest add [component-name]
```

### API Extensions
- Add middleware in `api/src/server.ts`
- Create new routes in `api/src/routes/`
- Extend Inngest functions as needed

## 🚀 Production Deployment

### API Deployment
1. Build the API: `npm run build`
2. Deploy to your hosting provider (Vercel, Railway, Render)
3. Set environment variables
4. Update Inngest Cloud with your API URL

### Web Deployment
1. Build the web app: `npm run build`
2. Deploy to static hosting (Vercel, Netlify, Cloudflare Pages)
3. Set `VITE_API_URL` to your production API URL

### Inngest Cloud Setup
1. Visit [cloud.inngest.com](https://cloud.inngest.com)
2. Create/select your app
3. Add sync URL: `https://your-api.com/api/inngest`
4. Get Event Key and Signing Key
5. Update production environment variables

## 🔧 Troubleshooting

### Common Issues

**Dependencies not installing:**
- Ensure Node.js 22+ is installed
- Try `npm install --legacy-peer-deps`

**Inngest functions not appearing:**
- Check if Inngest dev server is running
- Verify API server is accessible at `/api/inngest`
- Check console logs for errors

**CORS errors:**
- Verify `WEB_URL` in API `.env` matches web app URL
- Check CORS configuration in `api/src/server.ts`

**Styling issues:**
- Ensure `app.css` is imported in `+layout.svelte`
- Check Tailwind configuration
- Clear browser cache

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

## 🔗 Resources

- [Inngest Documentation](https://inngest.com/docs)
- [SvelteKit Documentation](https://kit.svelte.dev)
- [shadcn-svelte](https://www.shadcn-svelte.com)
- [Tailwind CSS](https://tailwindcss.com)

---

**Built with ❤️ using modern web technologies**