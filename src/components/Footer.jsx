import { Library, ExternalLink, MessageCircle, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <img src="/logo.png" alt="PaperVault Logo" className="w-9 h-9 object-cover rounded-xl drop-shadow-md" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
              <div className="hidden w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl items-center justify-center">
                <Library className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Paper<span className="text-primary-400">Vault</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              Prepare with Clarity. Perform with Confidence. Your one-stop smart question bank and study planner for exam success.
            </p>
            <div className="flex gap-3 mt-5">
              {[MessageCircle, ExternalLink, Mail].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-slate-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors duration-200">
                  <Icon className="w-4 h-4 text-slate-400 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Product</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Question Bank', to: '/vault' },
                { label: 'Study Planner', to: '/planner' },
                { label: 'Pricing', to: '/pricing' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Support</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Help Center', to: '/help' },
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Service', to: '/terms' },
                { label: 'Contact Us', to: '/contact' }
              ].map(link => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs">&copy; {new Date().getFullYear()} PaperVault. All rights reserved.</p>
          <p className="text-xs">Made with ❤️ for Indian students</p>
        </div>
      </div>
    </footer>
  );
}
