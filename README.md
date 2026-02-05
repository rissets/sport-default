# Sport Booking Template

A modern, feature-complete sport venue booking template built with Next.js 16, Tailwind CSS 4, and shadcn/ui.

## Features

- 🏟️ **Sport Field Booking** - Complete booking flow with date/time slot selection
- 💳 **Payment Integration** - Ready for Midtrans (QRIS, GoPay, Credit Card)
- 🔐 **Authentication** - User login/registration with Zustand state management
- 📱 **Responsive Design** - Mobile-first, works on all devices
- 🌙 **Dark Mode** - Built-in dark/light theme support
- 📍 **Booking Tracking** - QR code-based order tracking
- ⚡ **Performance** - Optimized with React Query for data fetching

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix primitives)
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API server (see API Endpoints below)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── checkout/          # Checkout flow
│   └── track/             # Order tracking
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── base/              # Header, Footer
│   ├── sport/             # Sport-specific components
│   └── providers/         # React providers
├── lib/
│   ├── api.ts             # API client (axios)
│   ├── config.ts          # Site configuration
│   ├── utils.ts           # Utility functions
│   └── icons.tsx          # Dynamic icon component
├── store/
│   ├── authStore.ts       # Authentication state
│   └── cartStore.ts       # Booking cart state
└── types/
    └── sport.ts           # TypeScript types
```

## Customization

### Site Configuration

Edit `src/lib/config.ts` to customize:

- Venue name and description
- Contact information
- Social media links
- Opening hours
- Facilities list
- Theme colors

### Theme Colors

The default theme uses **lime green** (`#84CC16`) as the accent color. To change:

1. Edit `src/app/globals.css` for CSS variables
2. Update the lime color classes throughout components

### API Endpoints

The template expects the following API endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/sport/fields/` | List all sport fields |
| GET | `/sport/availability/` | Get available time slots |
| POST | `/sport/bookings/` | Create a booking |
| GET | `/sport/bookings/track/` | Track a booking |
| POST | `/auth/login/` | User login |
| POST | `/auth/register/` | User registration |

## Build for Production

```bash
npm run build
npm start
```

## License

This template is part of the BizFlow platform. For commercial use, please contact the BizFlow team.

---

Made with ❤️ by BizFlow Team
