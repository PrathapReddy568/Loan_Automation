import { Page } from '@playwright/test';
/**
 * Utility class for extracting details from the page 'F&A Payment Approval'.
 *  - Bank details
 *  - TDS details
 *  - PAN details
 *  - Benefit details
 * 
 * The extracted data is returned as an array and passed to
 * "EligibleLoanWriteExcelUtil.ts" for Excel report generation.
 */
export class DetailsExtractor {
    /**
     * Extracts all key-value details for the given policy number.
     *
     * @param {Page} page - Playwright page instance.
     * @param {string} policyNo - Policy number for which details are extracted.
     * @returns {Promise<Record<string, string>[]>}
     * Returns an array containing the policy details as key-value pairs.
     */
    static async getKeyValueData(page: Page, policyNo: string): Promise<Record<string, string>[]> {

        const policyData: Record<string, string> = {
            PolicyNo: policyNo
        };

        // Find all Key-Value rows
        const rows = page.locator('.expand-row-item');

        const rowCount = await rows.count();

        for (let i = 0; i < rowCount; i++) {

            const row = rows.nth(i);

            // Extract Key
            const key = (
                await row
                    .locator('.expand-key-name')
                    .textContent()
            )?.trim() || '';

            // Extract Value
            const value = (
                await row
                    .locator('.expand-key-value')
                    .textContent()
            )?.trim() || '';

            // Add Key and Value to same row
            if (key) {
                policyData[key] = value;
            }
        }

        return [policyData];
    }
}