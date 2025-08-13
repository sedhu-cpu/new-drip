import React, { useState, useEffect, useMemo } from "react";
import { parse, isValid, format } from "date-fns";
import "../styles/divisionfilter.css";

const availableDivisions = [
  "ORS-UK", "ORS-APAC", "ORS-US", "OAS-UK", "OAS-APAC", "OAS-US",
  "WISDOM-UK", "WISDOM-US", "nHance", "Nucleii", "Sales", "Foundation"
];

const availableMetrics = [
  "Head Count", "Active Clients", "Billed Seats", "Dependency Percent",
  "Manager/Ratio", "YTD Joined", "YTD Left", "Resignations",
  "Existing Clients", "Exsisting Seats", "Existing Active Clients", "Existing Active Seats",
  "New Active Clients", "New Active Seats", "New Clients", "New Seats"
];

export default function DivisionFilterPanel({ dateRange, onApplyFilters }) {
  const today = new Date().toISOString().split("T")[0];

  const [selectedDivisions, setSelectedDivisions] = useState([...availableDivisions]);
  const [selectedMetrics, setSelectedMetrics] = useState([...availableMetrics]);
  // Default to Date object, not string
  const [selectedDate, setSelectedDate] = useState(
    dateRange?.startDate ? new Date(dateRange.startDate) : new Date()
  );
  const [query, setQuery] = useState(
    dateRange?.startDate ? format(new Date(dateRange.startDate), "dd/MM/yyyy") : format(new Date(), "dd/MM/yyyy")
  );


  const dateOptions = useMemo(() => {
    const start = new Date(dateRange?.startDate || today);
    const end = new Date(dateRange?.endDate || today);
    const dates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d).toISOString().split("T")[0]);
    }
    return dates;
  }, [dateRange]);

  const filteredSuggestions = useMemo(() => {
    if (!query) return [];
    return dateOptions.filter(d =>
      d.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, dateOptions]);

  useEffect(() => {
    if (availableDivisions.length || availableMetrics.length) {
      onApplyFilters({
        divisions: selectedDivisions,
        metrics: selectedMetrics,
        specificDate: format(new Date(today), "yyyy-MM-dd")
      });
      setSelectedDate(today);
    }
  }, [availableDivisions, availableMetrics]); // Only run when these actually change


  const toggleSelection = (item, list, setList) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const tryParseDate = (input) => {
    const formatsToTry = [
      "dd/MM/yyyy",
      "d MMM yyyy",
      "do MMM yyyy",
      "d MMM",
      "do MMM"
    ];
    for (let fmt of formatsToTry) {
      const parsed = parse(input, fmt, new Date());
      if (isValid(parsed)) {
        return parsed;
      }
    }
    return null;
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    const parsed = tryParseDate(val);
    if (parsed) {
      setSelectedDate(format(parsed));
    }
  };

  // const handleSuggestionClick = (date) => {
  //   const parsed = tryParseDate(date) || new Date(date);
  //   const formatted = format(parsed, "dd/MM/yyyy");
  //   setQuery(formatted);
  //   setSelectedDate(formatted);
  // };

  const handleSuggestionClick = (date) => {
    // 'date' from suggestions is already yyyy-MM-dd
    const parsed = new Date(date);
    setQuery(format(parsed, "dd/MM/yyyy"));
    setSelectedDate(parsed); // full date with day
  };


  const applyFilters = () => {
    onApplyFilters({
      divisions: selectedDivisions,
      metrics: selectedMetrics,
      specificDate: format(selectedDate, "yyyy-MM-dd")
    });
  };

  return (
    <div className="division-filter-panel">
      <h3>Division Filters</h3>

      {/* Divisions */}
      <div className="filter-section">
        <label>Choose Divisions:</label>
        <div className="filter-actions">
          <button onClick={() => setSelectedDivisions([...availableDivisions])}>Select All</button>
          <button onClick={() => setSelectedDivisions([])}>Clear</button>
        </div>
        <div className="checkbox-group two-column">
          {availableDivisions.map(division => (
            <label key={division} className="checkbox-item">
              <input
                type="checkbox"
                checked={selectedDivisions.includes(division)}
                onChange={() =>
                  toggleSelection(division, selectedDivisions, setSelectedDivisions)
                }
              />
              {division}
            </label>
          ))}
        </div>
      </div>

      {/* Metrics */}
      <div className="filter-section">
        <label>Choose Data to Display:</label>
        <div className="filter-actions">
          <button onClick={() => setSelectedMetrics([...availableMetrics])}>Select All</button>
          <button onClick={() => setSelectedMetrics([])}>Clear</button>
        </div>
        <div className="checkbox-group two-column">
          {availableMetrics.map(metric => (
            <label key={metric} className="checkbox-item">
              <input
                type="checkbox"
                checked={selectedMetrics.includes(metric)}
                onChange={() =>
                  toggleSelection(metric, selectedMetrics, setSelectedMetrics)
                }
              />
              {metric}
            </label>
          ))}
        </div>
      </div>

      {/* Date input with suggestions */}
      <div className="filter-section">
        <label>Select a Specific Date:</label>
        <input
          type="text"
          placeholder="Enter date (dd/mm/yyyy or 25th Jan)"
          value={query}
          onChange={handleInputChange}
        />
        {filteredSuggestions.length > 0 && (
          <ul className="suggestions">
            {filteredSuggestions.map(date => (
              <li key={date} onClick={() => handleSuggestionClick(date)}>
                {format(new Date(date), "dd/MM/yyyy")}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button className="apply-button" onClick={applyFilters}>
        Show
      </button>
    </div>
  );
}
