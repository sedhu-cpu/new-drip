import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import StatGraphCard from '../components/StatCard';
import DivisionFilterPanel from '../components/DivisionFilterPanel';
import DivisionDataDisplay from '../components/DivisionDataDisplay';
import DivisionBarChart from '../components/DivisionBarChart';
import '../styles/dashboard.css';
import '../index.css';

function generateDateArray(start, end) {
  const dates = [];
  let current = new Date(start);
  const last = new Date(end);
  while (current <= last) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}


export default function Dashboard() {
  const [filters, setFilters] = useState({ divisions: [], metrics: [] });
  const [darkMode, setDarkMode] = useState(false);
  const [selectedRange, setSelectedRange] = useState('');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const [dateRange, setDateRange] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [availableDates, setAvailableDates] = useState(
    generateDateArray(new Date().toISOString().split('T')[0], new Date().toISOString().split('T')[0])
  );

  useEffect(() => {
    // Regenerate availableDates whenever dateRange changes
    setAvailableDates(generateDateArray(dateRange.startDate, dateRange.endDate));
  }, [dateRange]);

  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark-mode');
      html.classList.remove('light-mode');
    } else {
      html.classList.add('light-mode');
      html.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const handleRangeChange = (e) => {
    const selected = e.target.value;
    setSelectedRange(selected);

    const today = new Date();
    let startDate, endDate;

    switch (selected) {
      case 'q1':
        startDate = `${today.getFullYear()}-01-01`;
        endDate = `${today.getFullYear()}-03-31`;
        break;
      case 'q2':
        startDate = `${today.getFullYear()}-04-01`;
        endDate = `${today.getFullYear()}-06-30`;
        break;
      case 'q3':
        startDate = `${today.getFullYear()}-07-01`;
        endDate = `${today.getFullYear()}-09-30`;
        break;
      case 'last-month':
        const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        startDate = lastMonthDate.toISOString().split('T')[0];
        endDate = new Date(today.getFullYear(), today.getMonth(), 0)
          .toISOString()
          .split('T')[0];
        break;
      case 'custom':
        setCustomRange({ from: '', to: '' });
        return; // Don't update dateRange yet
      default:
        startDate = today.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
    }

    setDateRange({ startDate, endDate });
    // setAvailableDates(generateDateArray(startDate, endDate));
  };



  const handleCustomDateChange = (type, value) => {
    const updated = { ...customRange, [type]: value };
    setCustomRange(updated);
    if (updated.from && updated.to) {
      setDateRange({ startDate: updated.from, endDate: updated.to });
      // setAvailableDates(generateDateArray(updated.from, updated.to));
    }
  };

  // const handleSpecificDateSelect = (e) => {
  //   const selected = e.target.value;
  //   setSpecificDate(selected);
  //   if (selected) {
  //     setDateRange({ startDate: selected, endDate: selected });
  //   }
  // };

  // // Utility: generate an array of YYYY-MM-DD dates between two dates
  // function generateDateArray(start, end) {
  //   const dates = [];
  //   let current = new Date(start);
  //   const last = new Date(end);
  //   while (current <= last) {
  //     dates.push(current.toISOString().split('T')[0]);
  //     current.setDate(current.getDate() + 1);
  //   }
  //   return dates;
  // }

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content">
        <div className="header-row">
          <div className="date-filter-container">
            <select value={selectedRange} onChange={handleRangeChange} className="range-select">
              <option value="">Select Period</option>
              <option value="q1">Q1 (Jan - Mar)</option>
              <option value="q2">Q2 (Apr - Jun)</option>
              <option value="q3">Q3 (Jul - Sep)</option>
              <option value="last-month">Last Month</option>
              <option value="custom">Custom Range</option>
            </select>

            {selectedRange === 'custom' && (
              <div className="custom-range-picker">
                <input
                  type="date"
                  value={customRange.from}
                  onChange={(e) => handleCustomDateChange('from', e.target.value)}
                  className="date-input"
                />
                <span className="to-text">to</span>
                <input
                  type="date"
                  value={customRange.to}
                  onChange={(e) => handleCustomDateChange('to', e.target.value)}
                  className="date-input"
                />
              </div>
            )}
          </div>

          <div className="theme-toggle-wrapper">
            <button className="theme-toggle-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? '☀ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>
        </div>

        <StatGraphCard dateRange={dateRange} />

        <div className="division-section-wrapper">
          <DivisionFilterPanel
            dateRange={dateRange}
            onApplyFilters={(applied) => {
              // Update filters
              setFilters({
                divisions: applied.divisions,
                metrics: applied.metrics
              });

              // Update dateRange so specificDate is available in DivisionDataDisplay
              setDateRange((prev) => ({
                ...prev,
                specificDate: applied.specificDate
              }));
            }}
          />

          <DivisionDataDisplay filters={filters} dateRange={dateRange} />
        </div>

        <DivisionBarChart dateRange={dateRange} />
      </div>
    </div>
  );
}
