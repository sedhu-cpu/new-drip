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
    DivisionName AS Divisions,
    year(BOTDate) as [Year],
    HeadCount AS [Head Count],
    ActiveClient As [Active Clients],
    DependancyPercent as [Dependency Percent],
    BilledSeat as [Billed Seats],
    ManagerRatio as [Manager/Ratio],
    YTDJoined as [YTD Joined],
    YTDLeft as [YTD Left],
    Resignation as [Resignations],
    ExistingClients as [Existing Clients],
    ExistingSeats as [Exsisting Seats],
    ExistingActiveClients as [Existing Active Clients],
    ExistingActiveSeats as [Existing Active Seats],
    NewClients as [New Clients],
    NewSeats as [New Seats],
    NewActiveClients as [New Active Clients],
    NewActiveSeats as [New Active Seats]
FROM BOTDashboardDivision
WHERE BOTDate = @SpecificDate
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
