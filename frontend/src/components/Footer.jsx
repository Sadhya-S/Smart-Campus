import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker } from 'react-icons/hi';
import { FaTwitter, FaInstagram, FaLinkedin, FaDiscord } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-dark/80 backdrop-blur-xl border-t border-white/5 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link to="/" className="text-2xl font-bold neon-text mb-6 block">
              SMART CAMPUS
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              The next-generation digital ecosystem for university clubs, events, and student engagement. 
              Built for the futuristic campus life.
            </p>
            <div className="flex items-center gap-4">
              <SocialLink icon={<FaTwitter />} href="#" />
              <SocialLink icon={<FaInstagram />} href="#" />
              <SocialLink icon={<FaLinkedin />} href="#" />
              <SocialLink icon={<FaDiscord />} href="#" />
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-slate-200">Quick Links</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><Link to="/clubs" className="hover:text-primary transition-colors">All Clubs</Link></li>
              <li><Link to="/events" className="hover:text-primary transition-colors">Upcoming Events</Link></li>
              <li><Link to="/register" className="hover:text-primary transition-colors">Join as Admin</Link></li>
              <li><Link to="/login" className="hover:text-primary transition-colors">Student Login</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-slate-200">Support</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Campus Guidelines</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-slate-200">Contact Us</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li className="flex items-center gap-3">
                <HiOutlineMail className="text-primary" /> support@smartcampus.edu
              </li>
              <li className="flex items-center gap-3">
                <HiOutlinePhone className="text-primary" /> +1 (555) 123-4567
              </li>
              <li className="flex items-center gap-3">
                <HiOutlineLocationMarker className="text-primary" /> Innovation Hub, Tech University
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 text-center text-slate-500 text-xs">
          <p>© 2024 Smart Campus Portal. All rights reserved. Designed for University Final Year Project.</p>
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({ icon, href }) => (
  <a 
    href={href} 
    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
  >
    {icon}
  </a>
);

export default Footer;
