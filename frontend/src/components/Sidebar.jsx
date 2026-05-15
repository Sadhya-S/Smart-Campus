import { Link, useLocation } from 'react-router-dom';
import { HiOutlineViewGrid, HiOutlineUserGroup, HiOutlineCalendar, HiOutlineBell, HiOutlineUser, HiOutlineChartBar } from 'react-icons/hi';

const Sidebar = ({ role }) => {
  const location = useLocation();
  
  const studentLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <HiOutlineViewGrid /> },
    { name: 'Discover Clubs', path: '/clubs', icon: <HiOutlineUserGroup /> },
    { name: 'Find Events', path: '/events', icon: <HiOutlineCalendar /> },
    { name: 'Notifications', path: '/notifications', icon: <HiOutlineBell /> },
  ];

  const adminLinks = [
    { name: 'Admin Hub', path: '/admin', icon: <HiOutlineChartBar /> },
    { name: 'Applications', path: '/admin/applications', icon: <HiOutlineUserGroup /> },
    { name: 'Event Manager', path: '/admin/events', icon: <HiOutlineCalendar /> },
    { name: 'Club Settings', path: '/admin/settings', icon: <HiOutlineUser /> },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <div className="w-full md:w-64 glass-card p-4 flex flex-col gap-2 h-fit md:sticky md:top-24">
      {links.map((link) => {
        const isActive = location.pathname === link.path;
        return (
          <Link
            key={link.path}
            to={link.path}
            className={isActive ? 'sidebar-link-active' : 'sidebar-link'}
          >
            <span className="text-xl">{link.icon}</span>
            <span className="font-medium">{link.name}</span>
          </Link>
        );
      })}
    </div>
  );
};

export default Sidebar;
