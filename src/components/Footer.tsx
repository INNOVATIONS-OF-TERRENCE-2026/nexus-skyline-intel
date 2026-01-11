import { Link } from "react-router-dom";
import { Logo } from "./Logo";

const footerLinks = {
  platform: [
    { label: "Intelligence Map", path: "/map" },
    { label: "Market Analytics", path: "/analytics" },
    { label: "AI Console", path: "/ai-console" },
    { label: "For Investors", path: "/investors" },
    { label: "For Builders", path: "/builders" },
  ],
  company: [
    { label: "About Nexus", path: "/about" },
    { label: "Contact", path: "/contact" },
  ],
  legal: [
    { label: "Privacy Policy", path: "/privacy" },
    { label: "Terms of Service", path: "/terms" },
    { label: "Data Sources", path: "/data-sources" },
  ],
};

export const Footer = () => {
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo variant="footer" />
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Intelligence Before Opportunity Exists.
            </p>
            <p className="mt-2 text-xs text-muted-foreground/60">
              Texas-scale real estate intelligence.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} Nexus Realty Intelligence. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground/40">
            Built for Texas. Powered by intelligence.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
