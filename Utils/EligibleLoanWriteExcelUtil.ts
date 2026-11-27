import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

/**
 * Utility class for writing extracted Eligible Loan details into Excel from the 1st page of Loan Processing.
 *
 * Creates a separate folder and Excel file for each Test Case ID.
 * If the file already exists, new data is appended to the existing sheet.
 */
export class ExcelWriter {

    /**
     * Writes loan table data into a TC_ID-specific Excel file.
     *
     * @param tableData - Extracted loan eligibility details using "EligibleLoanUtil".
     * @param tcID - Test Case ID used to create the folder and Excel file.
     * @param outputFolder - Root folder where test case folders are created.
     * @param FileName - Name of the Excel file to be created.
     * @param sheetName - Excel worksheet name.
     * @returns void
     */
    static writeTableData(
        tableData: Record<string, string>[],
        tcID: string,
        outputFolder: string,
        FileName: string,
        sheetName: string
    ): void {

        // Validate input data
        if (!tableData || !tableData.length) {
            console.log('No table data available to write.');
            return;
        }

        if (!tcID || !tcID.trim()) {
            throw new Error('TC_ID is mandatory for Excel file creation.');
        }

        // Sanitize TC_ID for folder and file names
        const safeTC_ID = tcID.trim().replace(/[<>:"/\\|?*]/g, '_');

        // Create TC_ID-specific folder
        const tcFolderPath = path.resolve(outputFolder, safeTC_ID);

        fs.mkdirSync(tcFolderPath, { recursive: true });

        // Create TC_ID-specific Excel file path
        const resolvedPath = path.join(
            tcFolderPath,
            `${FileName}.xlsx`
        );

        let workbook: XLSX.WorkBook;
        let existingData: Record<string, string>[] = [];

        // Check whether Excel file already exists
        if (fs.existsSync(resolvedPath)) {

            workbook = XLSX.readFile(resolvedPath);

            const worksheet = workbook.Sheets[sheetName];

            if (worksheet) {
                existingData = XLSX.utils.sheet_to_json<Record<string, string>>(
                    worksheet
                );
            }

        } else {

            workbook = XLSX.utils.book_new();
        }

        // Append new rows to existing data
        const updatedData = [
            ...existingData,
            ...tableData
        ];

        // Convert data into Excel worksheet
        const worksheet = XLSX.utils.json_to_sheet(updatedData);

        // Update existing sheet or create a new sheet
        if (workbook.SheetNames.includes(sheetName)) {

            workbook.Sheets[sheetName] = worksheet;

        } else {

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                sheetName
            );
        }

        // Write Excel file
        XLSX.writeFile(workbook, resolvedPath);

        console.log('========== Excel Write Completed ==========');
        console.log('TC_ID:', tcID);
        console.log('Excel File:', resolvedPath);
    }
}