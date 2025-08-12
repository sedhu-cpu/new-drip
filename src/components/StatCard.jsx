import React, { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LabelList,
} from "recharts";
import "../styles/statcard.css";

export default function StatGraphCard({ dateRange }) {
    const [apiData, setApiData] = useState([]);
    const [parsedData, setParsedData] = useState({});
    const [selected, setSelected] = useState("New vs Exits");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(
                    `http://localhost:3003/api/statcard?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
                );
                const json = await res.json();
                setApiData(json);
            } catch (error) {
                console.error("Error fetching statcard data:", error);
            }
        };

        if (dateRange.startDate && dateRange.endDate) {
            fetchData();
        }
    }, [dateRange]);

    useEffect(() => {
        if (apiData.length === 0) return;

        const grouped = {
            "New vs Exits": [],
            "New Clients": [],
            "Billed vs Unbilled": [],
            "Dependency Ratio": [],
        };

        apiData.forEach((item) => {
            const month = item.MonthName?.substring(0, 3) || "N/A";
            grouped["New vs Exits"].push({
                month,
                newResources: item.NewResources || 0,
                exits: item.ResignedResources || 0,
            });
            grouped["New Clients"].push({
                month,
                value: item.NewClients || 0,
            });
            grouped["Billed vs Unbilled"].push({
                month,
                billed: item.BilledSeats || 0,
                unbilled: item.UnbilledResources || 0,
            });
            grouped["Dependency Ratio"].push({
                month,
                value: item.DependencyRatio || 0,
            });
        });

        setParsedData(grouped);
    }, [apiData]);

    const data = parsedData[selected] || [];
    const isBilled = selected === "Billed vs Unbilled";
    const isNewVsExits = selected === "New vs Exits";

    const chartColor = {
        "New Clients": "#55E6C1",
        "Billed vs Unbilled": "#1B9CFC",
        "Dependency Ratio": "#F8EFBA",
    };

    const maxValue = Math.max(
        ...data.map((d) => {
            if (isBilled) return (d.billed || 0) + (d.unbilled || 0);
            if (isNewVsExits) return (d.newResources || 0) + (d.exits || 0);
            return d.value || 0;
        })
    );
    const minBase = 10000;
    const chartHeight = Math.min(500, Math.max(220, Math.max(maxValue, minBase) * 0.02));

    return (
        <div className="stat-card">
            <div className="card-header">
                <h2>{selected}</h2>
                <select value={selected} onChange={(e) => setSelected(e.target.value)} className="dropdown">
                    {Object.keys(parsedData).map((opt) => (
                        <option key={opt} value={opt}>
                            {opt}
                        </option>
                    ))}
                </select>
            </div>

            <ResponsiveContainer width="100%" height={chartHeight}>
                <BarChart data={data} barCategoryGap={20} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                    <XAxis dataKey="month" stroke="#a1a1aa" />
                    <YAxis stroke="#a1a1aa" domain={[0, (dataMax) => dataMax * 1.1]} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#1e1e2f",
                            border: "none",
                            color: "#f4f4f5",
                            fontSize: "13px",
                        }}
                        cursor={{ fill: "#2c2c3a", opacity: 0.3 }}
                    />

                    {isBilled ? (
                        <>
                            <Bar dataKey="billed" fill="#55E6C1">
                                <LabelList dataKey="billed" position="top" fill="#e5e5e5" fontSize={12} />
                            </Bar>
                            <Bar dataKey="unbilled" fill="#1B9CFC">
                                <LabelList dataKey="unbilled" position="top" fill="#e5e5e5" fontSize={12} />
                            </Bar>
                        </>
                    ) : isNewVsExits ? (
                        <>
                            <Bar dataKey="newResources" fill="#58B19F">
                                <LabelList dataKey="newResources" position="top" fill="#e5e5e5" fontSize={12} />
                            </Bar>
                            <Bar dataKey="exits" fill="#FD7272">
                                <LabelList dataKey="exits" position="top" fill="#e5e5e5" fontSize={12} />
                            </Bar>
                        </>
                    ) : (
                        <Bar dataKey="value" fill={chartColor[selected]}>
                            <LabelList dataKey="value" position="top" fill="#f1f5f9" fontSize={12} />
                        </Bar>
                    )}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
