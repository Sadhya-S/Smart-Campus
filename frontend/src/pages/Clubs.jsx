import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchClubs } from '../api';
import { HiSearch } from 'react-icons/hi';
import { toast } from 'react-hot-toast';

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const getClubs = async () => {
      try {
        const { data } = await fetchClubs({ category: category === 'All' ? undefined : category, search: searchTerm });
        setClubs(data);
      } catch (error) {
        toast.error('Failed to load clubs');
      } finally {
        setLoading(false);
      }
    };
    getClubs();
  }, [category, searchTerm]);

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 neon-text">University Clubs</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">Discover and join communities that match your passions. From tech to arts, find your tribe.</p>
        </header>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          <div className="relative w-full md:max-w-md">
            <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
            <input 
              type="text" 
              placeholder="Search clubs..." 
              className="input-field pl-12"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-4 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {['All', 'Technical', 'Cultural', 'Sports', 'Art', 'Music'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-6 py-2 rounded-full border transition-all whitespace-nowrap ${
                  category === cat 
                  ? 'bg-primary border-primary text-white' 
                  : 'bg-white/5 border-white/10 text-slate-400 hover:border-primary/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Clubs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="glass-card h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {clubs.map((club) => (
              <ClubCard key={club._id} club={club} />
            ))}
          </div>
        )}

        {!loading && clubs.length === 0 && (
          <div className="text-center py-24 glass-card">
            <p className="text-slate-400 text-xl">No clubs found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ClubCard = ({ club }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-card overflow-hidden group"
  >
    <div className="h-40 bg-gradient-to-br from-primary/20 to-secondary/20 relative">
      {club.banner ? (
        <img src={club.banner} alt={club.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-6xl opacity-20 font-black">{club.name[0]}</span>
        </div>
      )}
      <div className="absolute top-4 left-4">
        <span className="bg-dark/60 backdrop-blur-md px-3 py-1 rounded-full text-xs border border-white/10">
          {club.category}
        </span>
      </div>
    </div>
    
    <div className="p-6">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-xl overflow-hidden">
          {club.logo ? <img src={club.logo} alt="" /> : club.name[0]}
        </div>
        <div>
          <h3 className="font-bold text-lg leading-tight">{club.name}</h3>
          <p className="text-sm text-slate-500">{club.memberCount || 0} Members</p>
        </div>
      </div>
      
      <p className="text-slate-400 text-sm line-clamp-2 mb-6 h-10">
        {club.description}
      </p>
      
      <Link 
        to={`/clubs/${club._id}`} 
        className="block w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-primary hover:border-primary transition-all font-semibold text-center"
      >
        View Details
      </Link>
    </div>
  </motion.div>
);

export default Clubs;
