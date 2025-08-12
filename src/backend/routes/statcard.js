import { connectToDB } from "../db/connect.js"; // adjust path as needed
import sql from "mssql";

export async function GET(req) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // console.log("Received dates:", { startDate, endDate });

    if (!startDate || !endDate) {
      return new Response(
        JSON.stringify({ error: "Missing startDate or endDate" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const pool = await connectToDB();

    const result = await pool
      .request()
      .input("StartDate", sql.Date, startDate)
      .input("EndDate", sql.Date, endDate)
      .query(`
DECLARE @ReportYear INT = YEAR(@StartDate);

DECLARE @Months TABLE (
    MonthNumber INT,
    MonthName NVARCHAR(20),
    StartOfMonth DATE,
    EndOfMonth DATE
);
INSERT INTO @Months (MonthNumber, MonthName, StartOfMonth, EndOfMonth)
SELECT 
    n,
    DATENAME(MONTH, DATEFROMPARTS(@ReportYear, n, 1)),
    DATEFROMPARTS(@ReportYear, n, 1),
    EOMONTH(DATEFROMPARTS(@ReportYear, n, 1))
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12)) AS X(n);


DECLARE @NewResources TABLE (JoinMonth INT, ResourceCount INT);
DECLARE @ResignedResources TABLE (ResignMonth INT, ResourceCount INT);
DECLARE @NewClients TABLE (BotYear INT,BotMonth INT,ClientCount INT);
DECLARE @DependencyRatio TABLE (MonthNumber INT, Ratio DECIMAL(7,2));
DECLARE @BilledSeats TABLE (BotMonth INT, Count INT);
DECLARE @UnbilledResources TABLE (BotMonth INT, Count INT);

INSERT INTO @DependencyRatio (MonthNumber, Ratio)
SELECT 
    MONTH(BotDate) AS MonthNumber,
    CASE 
        WHEN SUM(CASE WHEN EmployeeTypeId IN (1, 5, 11) THEN 1 ELSE 0 END) = 0 THEN 0
        ELSE CAST((
            (
                COUNT(EmployeeID)
                - SUM(CASE WHEN EmployeeTypeId = 13 THEN 1 ELSE 0 END) -- Unbilled Manager
                - SUM(CASE WHEN EmployeeTypeId IN (1, 5, 11) THEN 1 ELSE 0 END) -- BilledSeats
            ) * 100.0
        ) / SUM(CASE WHEN EmployeeTypeId IN (1, 5, 11) THEN 1 ELSE 0 END) AS DECIMAL(7,2))
    END AS Ratio
FROM BOTDetail
WHERE 
    BotDate BETWEEN @StartDate AND @EndDate
    AND DivisionId NOT IN (1103, 1492)
GROUP BY MONTH(BotDate);

INSERT INTO @NewClients (BotYear, BotMonth, ClientCount)
SELECT 
    YEAR(ClientStartDate),
    MONTH(ClientStartDate),
    COUNT(*) AS ClientCount
FROM SYSClientMaster
WHERE 
    ClientStartDate BETWEEN @StartDate AND @EndDate
GROUP BY YEAR(ClientStartDate), MONTH(ClientStartDate);


INSERT INTO @NewResources (JoinMonth, ResourceCount)
SELECT 
    MONTH(JoiningDate),
    COUNT(DISTINCT EmployeeID)
FROM BOTDetail
WHERE JoiningDate BETWEEN @StartDate AND @EndDate
GROUP BY MONTH(JoiningDate);


INSERT INTO @ResignedResources (ResignMonth, ResourceCount)
SELECT 
    MONTH(ResignationDate),
    COUNT(DISTINCT EmployeeID)
FROM BOTDetail
WHERE ResignationDate BETWEEN @StartDate AND @EndDate
GROUP BY MONTH(ResignationDate);


INSERT INTO @BilledSeats (BotMonth, Count)
SELECT   --billed
  BotMonth,
  COUNT(DISTINCT EmployeeID) AS UniqueEmployees
FROM (
    SELECT 
        EmployeeID,
        MONTH(BotDate) AS BotMonth
    FROM BOTDetail
    WHERE 
        EmployeeTypeId in (1,5,11)  
        AND ResignationDate IS NULL
        AND LeavingDate IS NULL
        AND DivisionId is not null
        --AND EmploymentStatus <> 'Left'
        AND BotDate BETWEEN @StartDate AND @EndDate
) AS Sub
GROUP BY BotMonth;

INSERT INTO @UnbilledResources (BotMonth, Count)
SELECT   --unbilled
  BotMonth,
  COUNT(DISTINCT EmployeeID) AS UniqueEmployees
FROM (
    SELECT 
        EmployeeID,
        MONTH(BotDate) AS BotMonth
    FROM BOTDetail
    WHERE 
        EmployeeTypeId NOT IN (1, 5, 11, 13) 
        AND ResignationDate IS NOT NULL
        AND LeavingDate IS NOT NULL
        AND DivisionId NOT IN (1103, 1492)
        AND EmploymentStatus <> 'Left'
        AND BotDate BETWEEN @StartDate and @EndDate
) AS Sub
GROUP BY BotMonth;


SELECT 
    M.MonthName,
    M.MonthNumber,
    ISNULL(NR.ResourceCount, 0) AS NewResources,
    ISNULL(RR.ResourceCount, 0) AS ResignedResources,
    ISNULL(BS.Count, 0) AS BilledSeats,
    ISNULL(UR.Count, 0) AS UnbilledResources,
    ISNULL(NC.ClientCount, 0) AS NewClients,
    ISNULL(DR.Ratio, 0) AS DependencyRatio
FROM @Months M
LEFT JOIN @NewResources NR ON NR.JoinMonth = M.MonthNumber
LEFT JOIN @ResignedResources RR ON RR.ResignMonth = M.MonthNumber
LEFT JOIN @BilledSeats BS ON BS.BotMonth = M.MonthNumber
LEFT JOIN @UnbilledResources UR ON UR.BotMonth = M.MonthNumber
LEFT JOIN @NewClients NC 
    ON NC.BotMonth = M.MonthNumber 
    AND NC.BotYear = YEAR(M.StartOfMonth)
LEFT JOIN @DependencyRatio DR ON DR.MonthNumber = M.MonthNumber
ORDER BY M.MonthNumber;
      `);


    return new Response(JSON.stringify(result.recordset), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Database error", details: error.message }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}
