# Symbiotic7 Solutions - Next.js Website

A modern, production-ready Next.js 14 website for Symbiotic7 Solutions, showcasing AI-powered business transformation consulting services.

## 🚀 Features

- **Next.js 14** with App Router for optimal performance
- **TypeScript** for type safety and better development experience
- **Tailwind CSS** with custom design system and brand colors
- **Contentlayer** for MDX-based case studies and content management
- **React Hook Form** with Zod validation for forms
- **Resend** for email integration
- **Framer Motion** for animations and micro-interactions
- **shadcn/ui** components for consistent UI
- **SEO optimized** with next-seo and structured data
- **Responsive design** with mobile-first approach
- **Dark mode support** (optional)
- **Performance optimizations** with image optimization and lazy loading

## 🛠 Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI
- **Forms**: React Hook Form, Zod
- **Animations**: Framer Motion
- **Content**: Contentlayer, MDX
- **Email**: Resend
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Deployment**: Vercel

## 📦 Project Structure

```
├── app/                     # Next.js app directory
│   ├── api/                # API routes
│   ├── case-studies/       # Case studies pages
│   ├── services/           # Services pages
│   ├── about/              # About page
│   ├── contact/            # Contact page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Homepage
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   ├── forms/              # Form components
│   ├── layout/             # Layout components
│   └── sections/           # Page sections
├── content/                # MDX content
│   ├── case-studies/       # Case study content
│   └── services/           # Service content
├── lib/                    # Utility functions
│   ├── utils.ts            # General utilities
│   ├── validations/        # Form validation schemas
│   └── types/              # TypeScript types
├── public/                 # Static assets
├── styles/                 # Additional styles
└── ...                     # Configuration files
```

## 🎨 Design System

### Brand Colors
- **Deep Trust Blue**: #1A365D (Primary)
- **Innovation Teal**: #00A896 (Secondary)
- **Premium Gold**: #D69E2E (Accent)

### Typography
- **Primary**: Inter (sans-serif)
- **Secondary**: Merriweather (serif)
- **Code**: JetBrains Mono (monospace)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd symbitoic7solutionc.com
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Configure the following environment variables in `.env.local`:

```env
# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Symbiotic7 Solutions

# Email Configuration (Resend)
RESEND_API_KEY=your_resend_api_key_here
RESEND_FROM_EMAIL=noreply@symbiotic7solutions.com
RESEND_FROM_NAME=Symbiotic7 Solutions

# Optional: Google Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# Optional: Calendly
NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/your-username
```

4. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript checks
- `npm run analyze` - Analyze bundle size

## 📧 Email Configuration

The contact form uses Resend for email sending. To set it up:

1. Sign up for a [Resend](https://resend.com) account
2. Get your API key
3. Add it to your `.env.local` file as `RESEND_API_KEY`
4. Configure your sender email in `RESEND_FROM_EMAIL`

## 📝 Content Management

### Case Studies
Case studies are managed through MDX files in the `content/case-studies/` directory. Each case study includes:

- Title and description
- Client information
- Challenge and solution details
- Results and metrics
- Testimonials
- Associated images

### Services
Service pages are also managed through MDX files in the `content/services/` directory.

## 🎯 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on push to main branch

### Other Platforms
```bash
npm run build
npm run start
```

## 🔧 Configuration

### Tailwind CSS
Custom brand colors and design tokens are configured in `tailwind.config.ts`.

### Contentlayer
Content management is configured in `contentlayer.config.ts`.

### SEO
Global SEO settings are in `app/layout.tsx`. Page-specific SEO can be added to individual pages.

## 🧪 Development

### Code Style
- Uses ESLint with TypeScript rules
- Prettier for code formatting
- Conventional commits recommended

### Component Development
- Use shadcn/ui components as base
- Follow atomic design principles
- Implement responsive design

### Form Validation
- Uses React Hook Form with Zod schemas
- Validation schemas in `lib/validations/`
- Client and server-side validation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you have any questions or need help with the project:

1. Check the [documentation](https://nextjs.org/docs)
2. Search existing [issues](https://github.com/your-username/symbiotic7solutions/issues)
3. Create a new issue with detailed information

## 🌟 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [Vercel](https://vercel.com/) for the hosting platform

---

Built with ❤️ by [Symbiotic7 Solutions](https://symbiotic7solutions.com)