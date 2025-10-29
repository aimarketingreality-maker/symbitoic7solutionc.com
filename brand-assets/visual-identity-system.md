# Symbiotic7 Solutions - Visual Identity System

## Color Palette

### Primary Brand Colors
```css
/* Deep Trust Blue - Conveys expertise, stability, and authority */
--brand-primary: #1A365D;
--brand-primary-light: #2C5282;
--brand-primary-dark: #0F1F35;

/* Innovation Teal - Modern, tech-forward, sophisticated */
--brand-secondary: #00A896;
--brand-secondary-light: #26D0CE;
--brand-secondary-dark: #008B7A;

/* Success Green - Results, growth, positive outcomes */
--brand-success: #38B2AC;
--brand-success-light: #4FD1C5;
--brand-success-dark: #2C7A7B;
```

### Accent Colors
```css
/* Warm Gold - Premium quality, excellence */
--brand-accent: #D69E2E;
--brand-accent-light: #F7D060;
--brand-accent-dark: #B7791F;

/* Strategic Purple - Innovation, wisdom */
--brand-purple: #553C9A;
--brand-purple-light: #6B46C1;
--brand-purple-dark: #44337A;
```

### Neutral System
```css
/* Professional Grayscale */
--gray-50: #F7FAFC;
--gray-100: #EDF2F7;
--gray-200: #E2E8F0;
--gray-300: #CBD5E0;
--gray-400: #A0AEC0;
--gray-500: #718096;
--gray-600: #4A5568;
--gray-700: #2D3748;
--gray-800: #1A202C;
--gray-900: #0F1419;

/* Semantic Neutrals */
--text-primary: #0F1419;
--text-secondary: #4A5568;
--text-muted: #718096;
--background: #F7FAFC;
--surface: #FFFFFF;
--border: #E2E8F0;
```

### Functional Colors
```css
/* System States */
--success: #38B2AC;
--warning: #D69E2E;
--error: #E53E3E;
--info: #3182CE;

/* Gradients */
--gradient-primary: linear-gradient(135deg, #1A365D 0%, #00A896 100%);
--gradient-accent: linear-gradient(135deg, #D69E2E 0%, #00A896 100%);
--gradient-subtle: linear-gradient(135deg, #F7FAFC 0%, #EDF2F7 100%);
```

## Typography System

### Primary Typeface
**Inter** - Modern, highly readable, professional sans-serif
- Excellent for digital interfaces
- Professional yet approachable
- Extensive weight range
- Optimized for screen readability

### Secondary Typeface
**Merriweather** - Classic serif for headers and emphasis
- Conveys authority and expertise
- Excellent readability for longer content
- Traditional credibility with modern performance

### Typography Hierarchy
```css
/* Display Type - Marketing Only */
.display-xl {
  font-family: 'Merriweather', serif;
  font-size: 64px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.display-lg {
  font-family: 'Merriweather', serif;
  font-size: 48px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.display-md {
  font-family: 'Merriweather', serif;
  font-size: 40px;
  font-weight: 600;
  line-height: 1.2;
}

/* Heading Hierarchy */
.h1 {
  font-family: 'Inter', sans-serif;
  font-size: 36px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.h2 {
  font-family: 'Inter', sans-serif;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.h3 {
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
}

.h4 {
  font-family: 'Inter', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

.h5 {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.h6 {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
}

/* Body Text */
.body-lg {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  font-weight: 400;
  line-height: 1.6;
}

.body {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
}

.body-sm {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
}

/* UI Elements */
.caption {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.label {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.button-text {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
}
```

### Font Loading Strategy
```html
<!-- Critical Font Loading -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@300;400;700;900&display=swap" rel="stylesheet">
```

## Visual Design System

### Spacing System
```css
/* Base unit: 8px */
--space-1: 8px;    /* 0.5rem */
--space-2: 16px;   /* 1rem */
--space-3: 24px;   /* 1.5rem */
--space-4: 32px;   /* 2rem */
--space-5: 40px;   /* 2.5rem */
--space-6: 48px;   /* 3rem */
--space-8: 64px;   /* 4rem */
--space-10: 80px;  /* 5rem */
--space-12: 96px;  /* 6rem */
--space-16: 128px; /* 8rem */
```

### Border Radius
```css
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;
--radius-2xl: 24px;
--radius-full: 9999px;
```

### Shadows & Elevation
```css
/* Subtle elevation */
--shadow-sm: 0 1px 2px rgba(26, 54, 93, 0.05);
--shadow-md: 0 4px 6px rgba(26, 54, 93, 0.07);
--shadow-lg: 0 10px 15px rgba(26, 54, 93, 0.1);
--shadow-xl: 0 20px 25px rgba(26, 54, 93, 0.1);

/* Accent shadows */
--shadow-accent: 0 4px 14px rgba(0, 168, 150, 0.15);
--shadow-gold: 0 4px 14px rgba(214, 158, 46, 0.2);
```

### Layout Grid
```css
/* 12-column grid system */
--grid-columns: 12;
--grid-gutter: 24px;
--container-max: 1200px;
--container-padding: 24px;
```

## Icon System

### Icon Style Guidelines
- **Style**: Modern, geometric, clean lines
- **Weight**: 2px stroke weight for consistency
- **Corner Radius**: 2px for technical precision feel
- **Scale**: Consistent 24x24px base size
- **Color**: Primary brand colors with semantic variations

### Icon Categories
- **Business**: Partnership, growth, strategy icons
- **Technology**: AI, data, cloud, automation icons
- **Interface**: Navigation, actions, status icons
- **Communication**: Messaging, collaboration icons

## Animation Principles

### Motion Characteristics
- **Duration**: Fast but purposeful (200-500ms)
- **Easing**: Natural ease-in-out curves
- **Style**: Professional, minimal, functional
- **Purpose**: Guide attention, enhance understanding

### Animation Standards
```css
/* Timing */
--duration-fast: 200ms;
--duration-normal: 300ms;
--duration-slow: 500ms;

/* Easing */
--ease-smooth: cubic-bezier(0.4, 0.0, 0.2, 1);
--ease-entrance: cubic-bezier(0.0, 0.0, 0.2, 1);
--ease-exit: cubic-bezier(0.4, 0.0, 1, 1);
```

## Photography & Imagery

### Photography Style
- **Professional**: High-quality business environments
- **Diverse**: Inclusive representation of teams and clients
- **Modern**: Clean, well-lit contemporary office spaces
- **Authentic**: Real working scenarios, not stock photos

### Image Treatment
- **Color Grading**: Subtle blue-teal tint for brand alignment
- **Composition**: Rule of thirds, strong focal points
- **Lighting**: Bright, clean, professional lighting
- **Context**: Technology, collaboration, success moments

### Illustration Style
- **Geometric**: Clean, technical illustration style
- **Minimal**: Essential elements only
- **Colorful**: Primary brand colors with white space
- **Purposeful**: Explain complex AI concepts visually

## Accessibility Standards

### Color Contrast Requirements
- **WCAG AA Compliance**: 4.5:1 minimum contrast
- **Large Text**: 3:1 minimum contrast
- **Interactive Elements**: Enhanced contrast for buttons/links
- **Color Independence**: Never rely on color alone for meaning

### Typography Accessibility
- **Minimum Size**: 16px for body text
- **Line Height**: 1.5x minimum for readability
- **Letter Spacing**: Enhanced spacing for dyslexic users
- **Font Weight**: Clear hierarchy with adequate weight differences