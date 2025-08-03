import Link from 'next/link';
import { University, Mail, Phone, Twitter, Linkedin, Facebook } from 'lucide-react';

export function Footer() {
  const quickLinks = [
    { href: '/about', label: 'About Us' },
    { href: '/courses', label: 'Courses' },
    { href: '/news', label: 'Latest News' },
    { href: '/contact', label: 'Contact' },
  ];

  const socialLinks = [
    { icon: <Twitter className="h-5 w-5" />, href: '#' },
    { icon: <Linkedin className="h-5 w-5" />, href: '#' },
    { icon: <Facebook className="h-5 w-5" />, href: '#' },
  ];

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* About Section */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <University className="h-7 w-7 text-primary" />
              <span className="text-xl font-bold font-headline">IT Department</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Providing robust and innovative technology solutions for the university community.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold font-headline mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold font-headline mb-4">Contact Us</h3>
            <address className="not-italic space-y-2 text-sm text-muted-foreground">
              <p>123 University Drive, Knowledge City, 54321</p>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href="tel:+1234567890" className="hover:text-primary transition-colors">(123) 456-7890</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href="mailto:it-support@university.edu" className="hover:text-primary transition-colors">it-support@university.edu</a>
              </div>
            </address>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-semibold font-headline mb-4">Follow Us</h3>
            <div className="flex items-center gap-4">
              {socialLinks.map((social, index) => (
                <Link key={index} href={social.href} className="text-muted-foreground hover:text-primary transition-colors">
                  {social.icon}
                  <span className="sr-only">{social.href}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} University IT Department. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
