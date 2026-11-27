import { ExcelUtils } from "./ExcelUtils";
import { Config } from "../Config/Config";

/**
 * This function checks if a test case should run or not based on the data in the Excel sheet.
 * @param sheetName - The name of the Excel sheet to check.
 * @param testCaseID - The ID of the test case to check.
 * @returns - It returns a boolean value indicating whether the test case should run or not.
 */

export function shouldRunTestCase(
    sheetName: string,
    testCaseID: string
): boolean {

    // Read the respective module sheet
    const data = ExcelUtils.GetExcelData(
        Config.EXCEL_PATH,
        sheetName
    );

    // Find the matching test case
    const row = data.find(x =>
        String(x.TC_ID ?? "").trim().toUpperCase() ===
        testCaseID.trim().toUpperCase()
    );
    //console.log("Sheet:", sheetName);
    //console.log("Test Case ID:", testCaseID);
    //console.log("Matched Row:", row);

    // Skip if test case is not found
    if (!row) {
        console.log("Test case not found.");
        return false;
    }

    // Check Execute column
    const result =
        String(row.Execute ?? "").trim().toUpperCase() === "YES";
    //console.log("Should Execute:", result);

    return result;
}