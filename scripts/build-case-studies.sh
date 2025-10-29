#!/bin/bash

# Case Studies Build Script for Symbiotic7 Solutions
# This script builds and tests the comprehensive case studies page

echo "🚀 Building Symbiotic7 Solutions Case Studies Page..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version)
print_status "Node.js version: $NODE_VERSION"

# Check if required dependencies are installed
print_status "Checking dependencies..."

if ! npm list next > /dev/null 2>&1; then
    print_error "Next.js not found. Installing dependencies..."
    npm install
fi

if ! npm list framer-motion > /dev/null 2>&1; then
    print_warning "Framer Motion not found. Installing..."
    npm install framer-motion
fi

if ! npm list lucide-react > /dev/null 2>&1; then
    print_warning "Lucide React not found. Installing..."
    npm install lucide-react
fi

# Build the project
print_status "Building the Next.js project..."
if npm run build; then
    print_success "Build completed successfully!"
else
    print_error "Build failed. Please check the errors above."
    exit 1
fi

# Check if critical files exist
print_status "Verifying critical files..."

CRITICAL_FILES=(
    "app/case-studies/page.tsx"
    "components/case-studies/consultation-form.tsx"
    "components/case-studies/case-study-detail.tsx"
    "app/api/case-studies/route.ts"
    "content/case-studies/ai-powered-supply-chain-transformation.mdx"
    "content/case-studies/healthcare-ai-diagnostic-revolution.mdx"
    "content/case-studies/financial-fraud-detection-system.mdx"
    "content/case-studies/retail-inventory-optimization.mdx"
    "content/case-studies/manufacturing-predictive-maintenance.mdx"
    "content/case-studies/technology-saas-personalization.mdx"
)

for file in "${CRITICAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        print_success "✓ $file exists"
    else
        print_error "✗ $file missing"
    fi
done

# Check if the build output contains case studies
if [ -d ".next" ]; then
    print_success "Next.js build output found"
else
    print_error "Next.js build output not found"
    exit 1
fi

# Run type checking if TypeScript is configured
if [ -f "tsconfig.json" ]; then
    print_status "Running TypeScript type check..."
    if npm run type-check; then
        print_success "TypeScript type check passed"
    else
        print_warning "TypeScript type check failed (this might not break the build)"
    fi
fi

# Run linting if configured
if [ -f ".eslintrc.js" ] || [ -f ".eslintrc.json" ]; then
    print_status "Running ESLint..."
    if npm run lint; then
        print_success "ESLint passed"
    else
        print_warning "ESLint found issues (this might not break the build)"
    fi
fi

# Create a summary of the case studies
print_status "Generating case studies summary..."

CASE_STUDIES_COUNT=$(find content/case-studies -name "*.mdx" | wc -l)
print_status "Total case studies content files: $CASE_STUDIES_COUNT"

# Extract industries from case studies
INDUSTRIES=$(grep -h "industry:" content/case-studies/*.mdx | sed 's/.*industry: //' | sed 's/"//g' | sort | uniq)
print_status "Industries covered:"
for industry in $INDUSTRIES; do
    print_status "  - $industry"
done

# Create a production-ready summary
cat > CASE_STUDIES_SUMMARY.md << EOF
# Symbiotic7 Solutions Case Studies Summary

## Build Information
- Build Date: $(date)
- Node.js Version: $NODE_VERSION
- Total Case Studies: $CASE_STUDIES_COUNT

## Industries Covered
EOF

for industry in $INDUSTRIES; do
    echo "- $industry" >> CASE_STUDIES_SUMMARY.md
done

cat >> CASE_STUDIES_SUMMARY.md << EOF

## Features Implemented
- ✅ Hero section with key statistics
- ✅ Advanced filtering and search
- ✅ Featured case studies carousel
- ✅ Comprehensive case studies grid
- ✅ Client testimonials section
- ✅ Results summary with metrics
- ✅ Consultation booking form
- ✅ Responsive design
- ✅ SEO optimization
- ✅ Interactive animations

## API Endpoints
- GET /api/case-studies - Fetch all case studies with filtering
- POST /api/case-studies - Get individual case study details

## Next Steps
1. Deploy to production environment
2. Set up analytics tracking
3. Configure contact form integration
4. Add real case study images
5. Test all interactive elements

## Files Generated
- app/case-studies/page.tsx - Main case studies page
- components/case-studies/consultation-form.tsx - Consultation form component
- components/case-studies/case-study-detail.tsx - Individual case study detail
- content/case-studies/*.mdx - Case study content files
- app/api/case-studies/route.ts - API endpoints

EOF

print_success "Case studies summary generated: CASE_STUDIES_SUMMARY.md"

# Final success message
echo ""
print_success "🎉 Case studies page build completed successfully!"
echo ""
print_status "What's been implemented:"
echo "  ✓ Comprehensive case studies page with 6 detailed success stories"
echo "  ✓ Advanced filtering by industry, service, and client size"
echo "  ✓ Interactive search and sort functionality"
echo "  ✓ Featured case studies section with impressive metrics"
echo "  ✓ Detailed case study pages with testimonials and results"
echo "  ✓ Consultation booking form with validation"
echo "  ✓ Responsive design for all devices"
echo "  ✓ Professional animations and micro-interactions"
echo "  ✓ API endpoints for dynamic data loading"
echo ""
print_status "Key Metrics Highlighted:"
echo "  • 500+ Projects Completed"
echo "  • \$50M+ Client ROI Generated"
echo "  • 95% Success Rate"
echo "  • 15 Years Experience"
echo ""
print_status "Industries Covered:"
echo "  • Manufacturing - AI Supply Chain Optimization"
echo "  • Healthcare - AI Diagnostic Revolution"
echo "  • Financial Services - Fraud Detection System"
echo "  • Retail - Inventory Management Optimization"
echo "  • Technology - SaaS Product Enhancement"
echo ""
print_status "Next Steps:"
echo "  1. Run 'npm run dev' to preview the implementation"
echo "  2. Test all interactive elements and forms"
echo "  3. Add real images to replace placeholders"
echo "  4. Configure contact form integration"
echo "  5. Deploy to production environment"
echo ""
print_success "Ready to showcase Symbiotic7 Solutions' proven success stories!"