import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { register as registerAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { StarBackground } from '../three/Particles';
import { Canvas } from '@react-three/fiber';

const Register = () => {
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role: 'student', 
    studentId: '', department: '', year: '', university: 'Chitkara University' 
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await registerAPI(formData);
      localStorage.setItem('token', data.token);
      setUser(data);
      toast.success('Account created successfully!');
      navigate(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Canvas><StarBackground /></Canvas>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-lg w-full p-8 relative z-10"
      >
        <h2 className="text-3xl font-bold mb-2 text-center">Create Account</h2>
        <p className="text-slate-400 text-center mb-8">Join the digital campus ecosystem</p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-slate-300">Full Name</label>
            <input type="text" required className="input-field" placeholder="John Doe" 
              onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-slate-300">Email Address</label>
            <input type="email" required className="input-field" placeholder="john@university.edu" 
              onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-slate-300">University</label>
            <select className="input-field" value={formData.university} onChange={(e) => setFormData({ ...formData, university: e.target.value })}>
              <option value="Chitkara University">Chitkara University</option>
              <option value="Panjab University">Panjab University</option>
              <option value="Chandigarh University">Chandigarh University</option>
              <option value="Thapar Institute">Thapar Institute</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">Password</label>
            <input type="password" required className="input-field" placeholder="••••••••" 
              onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">Student ID</label>
            <input type="text" className="input-field" placeholder="SC-2024-001" 
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-slate-300">Department</label>
            <input type="text" className="input-field" placeholder="Computer Science" 
              onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
          </div>

          <div className="md:col-span-2 mt-4">
            <button type="submit" disabled={loading} className="neon-button w-full py-4">
              {loading ? 'Creating Account...' : 'Get Started'}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-slate-400 text-sm">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
