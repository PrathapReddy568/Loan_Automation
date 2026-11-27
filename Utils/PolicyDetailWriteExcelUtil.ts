import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

/**
 * Utility class to write extracted Policy Details into Excel.
 *
 * Creates a separate folder and Excel file for each Test Case ID.
 * Appends new policy details if the Excel file already exists.
 */
export class PolicyDetailsExcelWriter {

    /**
     * Writes extracted policy details into a TC_ID-specific Excel file.
     *
     * @param details - Extracted policy details as key-value pairs.
     * @param tcID - Test Case ID used to create the folder and file.
     * @param outputFolder - Root folder for storing test case results.
     * @param FileName - Name of the Excel file to be created.
     * @param sheetName - Excel worksheet name.
     * @returns void
     */
    static writePolicyDetails(
        details: Record<string, string>[],
        tcID: string,
        outputFolder: string,
        FileName: string,
        sheetName: string
    ): void {

        // Validate data
        if (!details || details.length === 0) {
            console.log('No Policy Details available to write.');
            return;
        }

        if (!tcID || !tcID.trim()) {
            throw new Error('TC_ID is mandatory for Excel file creation.');
        }

        // Sanitize TC_ID
        const safeTC_ID = tcID.trim().replace(/[<>:"/\\|?*]/g, '_');

        // Create TC_ID-specific folder
        const tcFolderPath = path.resolve(outputFolder, safeTC_ID);

        fs.mkdirSync(tcFolderPath, { recursive: true });

        // Create Excel file path
        const resolvedPath = path.join(
            tcFolderPath,
            `${FileName}.xlsx`
        );

        let workbook: XLSX.WorkBook;
        let existingData: Record<string, string>[] = [];

        // Check whether Excel file exists
        if (fs.existsSync(resolvedPath)) {

            workbook = XLSX.readFile(resolvedPath);

            const existingSheet = workbook.Sheets[sheetName];

            if (existingSheet) {
                existingData = XLSX.utils.sheet_to_json<Record<string, string>>(
                    existingSheet
                );
            }

        } else {

            workbook = XLSX.utils.book_new();
        }

        // Append new policy details
        const updatedData = [
            ...existingData,
            ...details
        ];

        // Convert data into worksheet
        const worksheet = XLSX.utils.json_to_sheet(updatedData);

        // Replace existing sheet or create new sheet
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

        console.log('========== Policy Details Excel Completed ==========');
        console.log('TC_ID:', tcID);
        console.log('Excel File:', resolvedPath);
    }
}