import { Page } from '@playwright/test';

/**
 * This util we use for extracting the loan details from 1st page of loan processing.
 * @param page - Playwright Page instance.
 * @returns Promise containing:
     *          - tableData: Extracted loan details as key-value pairs.
     *          - isLoanEligible: Indicates whether the loan is eligible.
 */
export class LoanEligibleUtils {

    static async getTableData(page: Page): Promise<{
        tableData: Record<string, string>[];
        isLoanEligible: boolean;
    }> {
        const table = page.locator('.loanlist-content');
        const headers = (await table.locator('thead th').allTextContents()).map(header => header.trim());
        const rows = table.locator('tbody tr');
        const rowCount = await rows.count();
        const tableData: Record<string, string>[] = [];
        let isLoanEligible = true;
for (let i = 0; i < rowCount; i++) {
            const cells = rows.nth(i).locator('td');
            const cellCount = await cells.count();
            const rowData: Record<string, string> = {};
for (let j = 0; j < cellCount; j++) {
                const header = headers[j];
                if (!header) {
                    continue;
                }
            const value = (await cells.nth(j).innerText()).trim();
                rowData[header] = value;
                // Loan eligibility validation
                if (
                    header === 'Eligible Loan Amount' &&
                     (value === '-' || value === '0')
                ) {
                    isLoanEligible = false;
                }
            }
// Don't add empty rows
        const hasData = Object.values(rowData).some(value => value.trim() !== '');
    if (hasData) {
        tableData.push(rowData);
    }
            //console.log(tableData); // to verify the exctracted data
        }
        return {
            tableData,
            isLoanEligible
        
        };
    }
}