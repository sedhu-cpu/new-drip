import React, { useState, useEffect } from "react";
import "../styles/divisiondatadisplay.css";

const divisionColors = {
    Nucleii: "#8e44ad",
    "ORS-UK": "#1abc9c",
    "ORS-APAC": "#16a085",
    "ORS-US": "#2ecc71",
    "OAS-UK": "#3498db",
    "OAS-APAC": "#2980b9",
    "OAS-US": "#9b59b6",
    "WISDOM-UK": "#f39c12",
    "WISDOM-US": "#e67e22",
    nHance: "#e74c3c",
    Sales: "#c0392b",
    Foundation: "#34495e",
};

const logoMap = {
    "ORS-UK": "imspeoplepossible.png",
    "ORS-APAC": "imspeoplepossible.png",
    "ORS-US": "imspeoplepossible.png",
    "OAS-UK": "imsdecimal.png",
    "OAS-APAC": "imsdecimal.png",
    "OAS-US": "imsdecimal.png",
    "WISDOM-UK": "imsdatawise.jpg",
    "WISDOM-US": "imsdatawise.jpg",
    nHance: "imsnhance.jpg",
    Nucleii: "imsnucleii.png",
    Sales: "imsgroup.jpg",
    Foundation: "imsgroup.jpg",
};

const getDivisionColor = (division) => divisionColors[division] || "#2c3e50";

export default function DivisionDataDisplay({ filters, dateRange }) {
    const { divisions, metrics } = filters;
    const [divisionData, setDivisionData] = useState([]);
    const specificDate = dateRange.specificDate;

    useEffect(() => {
        async function fetchDivisionData() {
            console.log("Fetching with specfic date", specificDate);
            try {
                const response = await fetch(
                    `http://localhost:3003/api/RMS_Demo?date=${specificDate}`
                );
                const data = await response.json();
                // console.log("Fetched division data:", data);
                const divisionArray = Array.isArray(data)
                    ? data
                    : data.result || [];

                setDivisionData(divisionArray);
            } catch (err) {
                console.error("Error fetching division data:", err);
            }
        }

        if (specificDate) {
            fetchDivisionData();
        }
    }, [specificDate]);



    if (!divisions.length || !metrics.length) return null;


    return (
        <div className="division-cards-container">
            {divisions.map((division) => {
                const currentDivisionData = divisionData.find(
                    (d) => d.DivisionName === division
                );

                // console.log("metrics", metrics); // Debug: See which metrics are being rendered
                // console.log("currentDivisionData", currentDivisionData); // Debug: See if the division data is found

                return (
                    <div key={division} className="division-card">
                        <div
                            className="division-card-header"
                            style={{ backgroundColor: getDivisionColor(division) }}
                        >
                            <img
                                src={`/${logoMap[division]}`}
                                alt={`${division} logo`}
                                className="division-logo"
                            />
                            <h4>{division}</h4>
                        </div>

                        <div className="division-card-content">
                            {metrics.map((metric) => {
                                const value = currentDivisionData
                                    ? currentDivisionData[`Total_${metric}`] ?? "-"
                                    : "-";

                                return (
                                    <p key={metric}>
                                        {metric} <span className="value">{value}</span>
                                    </p>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}