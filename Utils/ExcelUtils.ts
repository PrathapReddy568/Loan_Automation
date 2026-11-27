import xlsx from 'xlsx';
/**
 * This Utils used to read the test data from excel file
 */

export class ExcelUtils {
/**
   * Reads data from a specified Excel file and sheet, returning it as an array of objects.
   * @param FilePath - The path to the Excel file.
   * @param SheetName - The name of the sheet to read data from.
   * @returns An array of objects representing the rows in the specified sheet.
*/

  static GetExcelData(FilePath: string, SheetName: string) {
    try {
      const workBook = xlsx.readFile(FilePath);
      const sheet = workBook.Sheets[SheetName];

      // Step 1: Read raw JSON
      const rawData: any[] = xlsx.utils.sheet_to_json(sheet);

      // Step 2: Clean BOM / Unicode from headers
      const cleanedData = rawData.map((row: any) => {
        const cleanedRow: any = {};

        for (const key in row) {
          const cleanKey = key.replace(/^\uFEFF/, '').trim();
          cleanedRow[cleanKey] = row[key];
        }

        return cleanedRow;
      });

      // Step 3: Date formatting logic (UNCHANGED)
      cleanedData.forEach((row: any) => {
        if (typeof row.FromDate === 'number') {
          row.FromDate = xlsx.SSF.format("dd-mm-yyyy", row.FromDate);
        }

        if (typeof row.ToDate === 'number') {
          row.ToDate = xlsx.SSF.format("dd-mm-yyyy", row.ToDate);
        }
        if(typeof row.SelectMonth === 'number'){
          row.SelectMonth = xlsx.SSF.format("mmm-yyyy", row.SelectMonth);
        }
  
      });

      //console.log(cleanedData);  // to verify data is reading
      return cleanedData;

    } catch (error) {
      console.log("File Not found", FilePath);
      console.log(error);
      return [];
    }
  }
}
