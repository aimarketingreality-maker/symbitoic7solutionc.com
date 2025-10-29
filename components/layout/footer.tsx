import Link from 'next/link'
import { Phone, Mail, MapPin, Linkedin, Twitter, Facebook, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const footerSections = [
    {
      title: 'Services',
      links: [
        { name: 'AI Automation', href: '/services/ai-automation' },
        { name: 'Process Optimization', href: '/services/process-optimization' },
        { name: 'Digital Strategy', href: '/services/digital-strategy' },
      ]
    },
    {
      title: 'Company',
      links: [
        { name: 'About Us', href: '/about' },
        { name: 'Case Studies', href: '/case-studies' },
        { name: 'Blog', href: '/blog' },
        { name: 'Careers', href: '/careers' },
      ]
    },
    {
      title: 'Resources',
      links: [
        { name: 'Whitepapers', href: '/resources/whitepapers' },
        { name: 'Webinars', href: '/resources/webinars' },
        { name: 'Documentation', href: '/resources/docs' },
        { name: 'Support', href: '/support' },
      ]
    }
  ]

  return (
    <footer className="bg-neutral-900 text-white">
      {/* Main Footer Content */}
      <div className="container-custom section">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-deep-trust-600 to-innovation-500 rounded-lg flex items-center justify-center shadow-glow">
                <span className="text-white font-bold text-xl">S7</span>
              </div>
              <div>
                <h3 className="text-xl font-bold">Symbiotic7 Solutions</h3>
                <p className="text-neutral-400 text-sm">15 Years of Excellence</p>
              </div>
            </div>

            <p className="text-neutral-300 leading-relaxed max-w-md">
              Transform your business with 15 years of proven AI consulting expertise.
              Skip the marketplace uncertainty and work directly with seasoned experts who deliver
              measurable results.
            </p>

            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-neutral-300">
                <Phone className="w-5 h-5 text-innovation-400" />
                <span>(555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3 text-neutral-300">
                <Mail className="w-5 h-5 text-innovation-400" />
                <span>consult@symbiotic7.com</span>
              </div>
              <div className="flex items-center space-x-3 text-neutral-300">
                <MapPin className="w-5 h-5 text-innovation-400" />
                <span>Global Consulting Services</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-4">
              <a
                href="https://linkedin.com/company/symbiotic7solutions"
                className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center hover:bg-innovation-600 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/symbiotic7"
                className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center hover:bg-innovation-600 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://facebook.com/symbiotic7solutions"
                className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center hover:bg-innovation-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-4">
              <h4 className="font-semibold text-white">{section.title}</h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-neutral-300 hover:text-innovation-400 transition-colors duration-200 flex items-center group"
                    >
                      <ArrowRight className="w-3 h-3 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 p-8 bg-gradient-to-r from-deep-trust-800 to-innovation-800 rounded-2xl">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Badge className="mb-4 bg-innovation-500 text-white border-innovation-600">
                Ready to Get Started?
              </Badge>
              <h3 className="text-2xl font-bold mb-4">
                Transform Your Business Today
              </h3>
              <p className="text-neutral-300 mb-6">
                Schedule a free consultation with our AI experts and discover how we can help you achieve
                measurable business results.
              </p>
              <Button size="lg" className="bg-white text-deep-trust-600 hover:bg-white/90 shadow-glow">
                Schedule Free Consultation
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-innovation-400 mb-2">500+</div>
                <div className="text-sm text-neutral-300">Projects Completed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-premium-400 mb-2">98%</div>
                <div className="text-sm text-neutral-300">Client Satisfaction</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-innovation-400 mb-2">15+</div>
                <div className="text-sm text-neutral-300">Years Experience</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-premium-400 mb-2">99%</div>
                <div className="text-sm text-neutral-300">Success Rate</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral-800">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-neutral-400 text-sm">
              © {currentYear} Symbiotic7 Solutions. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <Link href="/privacy" className="text-neutral-400 hover:text-innovation-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-neutral-400 hover:text-innovation-400 transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookies" className="text-neutral-400 hover:text-innovation-400 transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}