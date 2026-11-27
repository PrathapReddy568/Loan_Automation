import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

export interface ValidationResult {
/**
 @param PolicyNo - The policy number associated with the validation.
 @param Actual - The actual validation result or error message.
 @param CapturedOn - Optional timestamp indicating when the validation was captured.
 */
    PolicyNo: string;
    Actual: string;
    CapturedOn?: string;
}

/**
 * Utility class to write common validation results into Excel.
 *
 * Creates a separate folder and Excel file for each TC_ID.
 * Appends new validation records if the Excel file already exists.
 */
export class CommonValidationExcelUtil {

    /**
     * Writes validation results into a TC_ID-specific Excel file.
     *
     * @param validation - Validation details containing PolicyNo and Actual.
     * @param tcID - Test Case ID used to create the folder.
     * @param outputFolder - Root folder for storing test execution results.
     * @param sheetName - Excel worksheet name.
     * @returns void
     */
    static writeValidation(
        validation: ValidationResult,
        tcID: string,
        outputFolder: string,
        sheetName: string = 'ValidationReport'
    ): void {

        // Validate input
        if (!validation) {
            console.log('No validation data available to write.');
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
        const absolutePath = path.join(
            tcFolderPath,
            'ValidationReport.xlsx'
        );

        // Add timestamp
        const validationData: ValidationResult = {
            ...validation,
            CapturedOn:
                validation.CapturedOn ||
                new Date().toLocaleString('en-IN')
        };

        let workbook: XLSX.WorkBook;
        let existingData: ValidationResult[] = [];

        // Check whether Excel file exists
        if (fs.existsSync(absolutePath)) {

            workbook = XLSX.readFile(absolutePath);

            const existingSheet = workbook.Sheets[sheetName];

            if (existingSheet) {

                existingData =
                    XLSX.utils.sheet_to_json<ValidationResult>(
                        existingSheet
                    );

            } else {

                console.log(
                    `Sheet '${sheetName}' not found. Creating new sheet.`
                );
            }

        } else {

            workbook = XLSX.utils.book_new();

            console.log('Creating new ValidationReport workbook.');
        }

        // Append new validation record
        existingData.push(validationData);

        // Convert records into worksheet
        const worksheet = XLSX.utils.json_to_sheet(existingData);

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
        XLSX.writeFile(workbook, absolutePath);

        console.log('========== Validation Excel Completed ==========');
        console.log('TC_ID:', tcID);
        console.log('Policy No:', validation.PolicyNo);
        console.log('Folder:', tcFolderPath);
        console.log('Excel File:', absolutePath);
    }
}