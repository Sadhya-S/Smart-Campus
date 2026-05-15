import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import HeroScene from '../three/HeroScene';
import { HiArrowRight, HiOutlineShieldCheck, HiOutlineSparkles, HiOutlineUserGroup } from 'react-icons/hi';

const Home = () => {
  return (
    <div className="relative overflow-hidden">
      <HeroScene />
      
      {/* Hero Section */}
      <section className="min-h-[90vh] flex items-center justify-center px-6 relative z-10">
        <div className="max-w-6xl w-full text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block py-1 px-4 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-semibold mb-6">
              The Future of Campus Life
            </span>
            <h1 className="text-5xl md:text-8xl font-black mb-6 leading-tight">
              Empower Your <span className="neon-text">Campus Experience</span>
            </h1>
            <p className="text-xl text-slate-400 mb-10 max-w-3xl mx-auto leading-relaxed">
              Explore clubs, join vibrant societies, and register for the most exciting 
              events in your university. All in one futuristic digital platform.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/clubs" className="neon-button flex items-center gap-2 group">
                Explore Clubs <HiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/events" className="px-8 py-3 rounded-full font-semibold bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                Upcoming Events
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<HiOutlineUserGroup />}
              title="Club Management"
              desc="Create and join student-led organizations with automated membership tracking."
            />
            <FeatureCard 
              icon={<HiOutlineSparkles />}
              title="Event Discovery"
              desc="Stay updated with the latest workshops, hackathons, and cultural festivals."
            />
            <FeatureCard 
              icon={<HiOutlineShieldCheck />}
              title="Seamless Flow"
              desc="From applications to scheduling interviews, everything managed digitally."
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className="glass-card p-8 group transition-all duration-300 hover:border-primary/30"
  >
    <div className="text-4xl text-primary mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-4">{title}</h3>
    <p className="text-slate-400">{desc}</p>
  </motion.div>
);

export default Home;
