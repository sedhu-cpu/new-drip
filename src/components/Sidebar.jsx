import React, { useState, useEffect } from "react";
import "../styles/sidebar.css";
import userIcon from "../assets/profile.png";
import {
  FaHome,
  FaExchangeAlt,
  FaUserTie,
  FaChalkboardTeacher,
  FaChevronRight,
} from "react-icons/fa";

const menuItems = [
  {
    icon: <FaHome />,
    title: "Dashboard",
  },
  {
    icon: <FaExchangeAlt />,
    title: "Transactions",
    submenus: ["Resource Status Upgrade", "Client Onboarding Approval"],
  },
  {
    icon: <FaUserTie />,
    title: "Resource",
    submenus: ["Resource Status Report", "Resource Life Cycle", "Resource List", "First Billing Report"],
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Training Management",
    submenus: ["Dashboard", "Training Report", "Trainer's Calendar", "Hiring Manager Report"],
  },
];

export default function Sidebar() {
  const [isHovered, setIsHovered] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [sidebarOpen]);



  const handleMouseLeave = () => {
    setIsHovered(false);
    setOpenSubmenu(null);
  };

  return (
    <div
      className={`sidebar ${isHovered ? "expanded" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="logo-icon">🧊</span>
        {isHovered && <span className="logo-text">ResourceManager</span>}
      </div>

      {/* Menu */}
      <ul className="sidebar-menu">
        {menuItems.map((item, index) => (
          <li
            key={index}
            className={`menu-item ${isHovered && openSubmenu === index ? "open" : ""}`}
            onMouseEnter={() => setOpenSubmenu(index)}
          >
            <div className="menu-icon-title">
              <span className="menu-icon">{item.icon}</span>
              {isHovered && (
                <>
                  <span className="menu-title">{item.title}</span>
                  {item.submenus && (
                    <FaChevronRight
                      className={`dropdown-arrow ${openSubmenu === index ? "rotate" : ""}`}
                    />
                  )}
                </>
              )}
            </div>

            {item.submenus && (
              <ul className={`submenu ${isHovered && openSubmenu === index ? "visible" : ""}`}>
                {item.submenus.map((sub, idx) => (
                  <li key={idx} className="submenu-item">{sub}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {/* User */}
      <div className="sidebar-user">
        <img src={userIcon} alt="User" className="user-avatar" />
        {isHovered && <span className="user-name">Sudhanshu Mishra</span>}
      </div>
    </div>
  );
}
