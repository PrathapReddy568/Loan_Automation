import { ExcelUtils } from "./ExcelUtils";
import { Config } from "../Config/Config";
/**
 * this function checks if a test module should run or not based on the data in the Excel sheet "TestExecution".
 * @param testName - The name of the test module to check if it should run or not.
 * @returns - it returns a boolean value indicating whether the test module should run or not.
 */

export function shouldRunTestModule(testName: string): boolean {

    const data = ExcelUtils.GetExcelData(Config.EXCEL_PATH, "TestExecution");
    const row = data.find(
        x => x.TestName.trim().toUpperCase() === testName.trim().toUpperCase()
    );
    //console.log("Searching:", testName);
    //console.log("Matched Row:", row);

    if (!row){
        console.log("No row found");
        return false;
    }
    const result = String(row.Execute).trim().toUpperCase() === "YES";
    //return row.Execute.trim().toUpperCase() === "YES";
    //console.log("Result =", result);
    return result;
}