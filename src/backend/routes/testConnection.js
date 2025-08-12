import { connectToDB } from "../db/connect";
import sql from "mssql";

export async function testConnection(req) {
    try {
        const url = new URL(req.url);
        const specificDate = url.searchParams.get("date");

        console.log("Received specificDate:", specificDate);

        if (!specificDate) {
            return new Response(JSON.stringify({ error: "Missing date" }), {
                status: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
            });
        }

        const pool = await connectToDB();
        const result = await pool.request()
            .input("SpecificDate", sql.Date, specificDate)
            .query(`
SELECT 
    DivisionName,
    YEAR(BotDate) AS [Year],
    SUM(HeadCount)                 AS Total_HeadCount,
    SUM(ActiveClient)              AS Total_ActiveClient,
    SUM(DependancyPercent)         AS Total_DependancyPercent,  -- consider AVG, see note below
    SUM(BilledSeat)                AS Total_BilledSeat,
    SUM(ManagerRatio)              AS Total_ManagerRatio,       -- consider AVG, see note below
    SUM(YTDJoined)                 AS Total_YTDJoined,
    SUM(YTDLeft)                   AS Total_YTDLeft,
    SUM(Resignation)               AS Total_Resignation,
    SUM(ExistingClients)           AS Total_ExistingClients,
    SUM(ExistingSeats)             AS Total_ExistingSeats,
    SUM(ExistingActiveClients)     AS Total_ExistingActiveClients,
    SUM(ExistingActiveSeats)       AS Total_ExistingActiveSeats,
    SUM(NewSeats)                  AS Total_NewSeats,
    SUM(NewClients)                AS Total_NewClients,
    SUM(NewActiveSeats)            AS Total_NewActiveSeats,
    SUM(NewActiveClients)          AS Total_NewActiveClients
FROM BOTDashboardDivision
WHERE BotDate = @SpecificDate
GROUP BY DivisionName, YEAR(BotDate)
ORDER BY [Year], DivisionName;
            `);

        return new Response(JSON.stringify(result.recordset), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: "Database error", details: error.message }), {
            status: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
        });
    }
}
