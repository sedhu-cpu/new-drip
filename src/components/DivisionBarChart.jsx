import React, { useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
    ResponsiveContainer,
    LabelList,
} from "recharts";
import "../styles/divisionbarchart.css";

const dummyData = {
    "ORS- UK": [
        { category: "Billed", current: 340, previous: 300 },
        { category: "Billed Manager", current: 150, previous: 180 },
        { category: "Unbilled(FAPC)", current: 500, previous: 480 },
        { category: "Unbilled(Floater)", current: 340, previous: 300 },
        { category: "Unbilled(Projected-Growth)", current: 150, previous: 180 },
        { category: "Unbilled(Projected-Replcement)", current: 500, previous: 480 },
        { category: "Unbilled Manager", current: 340, previous: 300 },
        { category: "Training", current: 150, previous: 180 },
        { category: "OJT", current: 500, previous: 480 },
        { category: "Bench", current: 340, previous: 300 },
        { category: "Foundation", current: 150, previous: 180 },
        { category: "Sales", current: 500, previous: 480 },
        { category: "Leave", current: 340, previous: 300 },
        { category: "NC", current: 150, previous: 180 }
    ],
    "ORS-APAC": [
        { category: "Orders", current: 220, previous: 190 },
        { category: "Revenue", current: 87000, previous: 76000 },
        { category: "Returns", current: 15, previous: 12 },
    ],
    "ORS - US": [
        { category: "Leads", current: 340, previous: 300 },
        { category: "Conversion", current: 150, previous: 180 },
        { category: "Reach", current: 500, previous: 480 },
    ],
    "OAS - UK": [
        { category: "Orders", current: 220, previous: 190 },
        { category: "Revenue", current: 87000, previous: 76000 },
        { category: "Returns", current: 15, previous: 12 },
    ],
    "OAS - APAC": [
        { category: "Leads", current: 340, previous: 300 },
        { category: "Conversion", current: 150, previous: 180 },
        { category: "Reach", current: 500, previous: 480 },
    ],
    "OAS - US": [
        { category: "Orders", current: 220, previous: 190 },
        { category: "Revenue", current: 87000, previous: 76000 },
        { category: "Returns", current: 15, previous: 12 },
    ],
    "WISDOM - UK": [
        { category: "Leads", current: 340, previous: 300 },
        { category: "Conversion", current: 150, previous: 180 },
        { category: "Reach", current: 500, previous: 480 },
    ],
    "WISDOM - US": [
        { category: "Orders", current: 220, previous: 190 },
        { category: "Revenue", current: 87000, previous: 76000 },
        { category: "Returns", current: 15, previous: 12 },
    ],
    nHance: [
        { category: "Leads", current: 340, previous: 300 },
        { category: "Conversion", current: 150, previous: 180 },
        { category: "Reach", current: 500, previous: 480 },
    ],
    Nucleii: [
        { category: "Orders", current: 220, previous: 190 },
        { category: "Revenue", current: 87000, previous: 76000 },
        { category: "Returns", current: 15, previous: 12 },
    ],
    Foundation: [
        { category: "Leads", current: 340, previous: 300 },
        { category: "Conversion", current: 150, previous: 180 },
        { category: "Reach", current: 500, previous: 480 },
    ],
    "Division-Total": [
        { category: "ORS-UK", current: 340, previous: 300 },
        { category: "ORS-APAC", current: 150, previous: 180 },
        { category: "ÒRS-US", current: 500, previous: 480 },
        { category: "OAS-UK", current: 340, previous: 300 },
        { category: "OAS-APAC", current: 150, previous: 180 },
        { category: "OAS-US", current: 500, previous: 480 },
        { category: "Wisdom-UK", current: 340, previous: 300 },
        { category: "Wisdom-US", current: 150, previous: 180 },
        { category: "nHance", current: 500, previous: 480 },
        { category: "Nucleii", current: 340, previous: 300 },
        { category: "Foundation", current: 150, previous: 180 },
        { category: "Sales", current: 500, previous: 480 }

    ],
    "Resources-Total": [
        { category: "Billed", current: 340, previous: 300 },
        { category: "Billed Manager", current: 150, previous: 180 },
        { category: "Unbilled(FAPC)", current: 500, previous: 480 },
        { category: "Unbilled(Floater)", current: 340, previous: 300 },
        { category: "Unbilled(Projected-Growth)", current: 150, previous: 180 },
        { category: "Unbilled(Projected-Replcement)", current: 500, previous: 480 },
        { category: "Unbilled Manager", current: 340, previous: 300 },
        { category: "Training", current: 150, previous: 180 },
        { category: "OJT", current: 500, previous: 480 },
        { category: "Bench", current: 340, previous: 300 },
        { category: "Foundation", current: 150, previous: 180 },
        { category: "Sales", current: 500, previous: 480 },
        { category: "Leave", current: 340, previous: 300 },
        { category: "NC", current: 150, previous: 180 }
    ]
};


const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const previous = payload.find((p) => p.dataKey === "previous");
        const current = payload.find((p) => p.dataKey === "current");

        return (
            <div
                style={{
                    backgroundColor: "var(--card-bg)",
                    color: "var(--text)",
                    borderRadius: "8px",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                    padding: "0.75rem 1rem",
                    fontSize: "13px",
                    lineHeight: "1.4",
                }}
            >
                <strong>{label}</strong>
                <div style={{ marginTop: "0.5rem" }}>
                    <div>
                        <span style={{ color: "var(--card-header)" }}>●</span> Last Week:{" "}
                        {previous?.value ?? "-"}
                    </div>
                    <div>
                        <span style={{ color: "var(--accent)" }}>●</span> This Week:{" "}
                        {current?.value ?? "-"}
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default function DivisionBarComparisonChart() {
    const [selectedDivision, setSelectedDivision] = useState("ORS- UK");
    const data = dummyData[selectedDivision] || [];

    return (
        <div className="comparison-chart-wrapper">
            <div className="chart-header">
                <h3>{selectedDivision} - This Week vs Last Week</h3>
                <select
                    value={selectedDivision}
                    onChange={(e) => setSelectedDivision(e.target.value)}
                    className="chart-dropdown"
                >
                    {Object.keys(dummyData).map((division) => (
                        <option key={division} value={division}>
                            {division}
                        </option>
                    ))}
                </select>
            </div>

            <ResponsiveContainer width="100%" height={350}>
                <BarChart
                    data={data}
                    margin={{ top: 20, right: 40, left: 10, bottom: 30 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        dataKey="category"
                        angle={-30}
                        textAnchor="end"
                        interval={0}
                        height={60}
                        tick={{ fill: 'var(--text)', fontSize: 12 }}
                    />

                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />

                    <Legend
                        wrapperStyle={{ paddingLeft: "1rem", color: "var(--text)" }}
                    />

                    <ReferenceLine y={0} stroke="#ccc" />
                    <Bar dataKey="previous" fill="var(--card-header)" name="Last Week">
                        <LabelList dataKey="previous" position="top" fill="var(--text)" fontSize={11} />
                    </Bar>
                    <Bar dataKey="current" fill="var(--accent)" name="This Week">
                        <LabelList dataKey="current" position="top" fill="var(--text)" fontSize={11} />
                    </Bar>

                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
