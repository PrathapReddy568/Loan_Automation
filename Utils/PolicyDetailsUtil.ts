import { Page } from '@playwright/test';
/** 
 * this util will extract complete policy & Loan details from Loan processing page
*/
export class PolicyDetailsUtils {
/**
 * Extracts policy details from the Loan Processing page.
 * @returns A promise that resolves to an object containing key-value pairs of policy details.
 */
    static async getPolicyDetails(page: Page): Promise<Record<string, string>> {
// =====================================================
// 1. POLICY DETAILS
// =====================================================
        const policyCard = page.locator('.policy-card');
        const details: Record<string, string> = {};
        const detailsCount = await policyCard.locator('p').count();

        for (let i = 0; i < detailsCount; i++) {
            const row = policyCard.locator('p').nth(i);
            const key = (await row.locator('.detail-key').innerText()).trim();
            const value = (await row.locator('.detail-value').innerText()).trim();

            if (key) 
                {details[key] = value;}
        }
                
        // console.log(details); //Verify the details
        // return details;

// =====================================================
// 2. ELIGIBLE LOAN AMOUNT & RATE OF INTEREST
// =====================================================

        const firstRow = page.locator('.elig-firstrow');

        if (await firstRow.count()) {
             const loanItems = firstRow.locator('.per-list');
            const loanItemCount = await loanItems.count();
            for (let i = 0; i < loanItemCount; i++) {
                const item = loanItems.nth(i);
                const key = (await item.locator('.key-name div').first().innerText()).trim();
                const valueLocator = item.locator('.key-value');
                let value = '';
                // If value is inside input
                if (
                    await valueLocator.locator('input').count()
                ) {
                    value = (await valueLocator.locator('input').inputValue()).trim();
                } else {
                    value = (await valueLocator.innerText()).trim();
                }
                // Remove % from Rate of Interest if required
                if (key === 'Rate of Interest') {
                    value = value.replace('%', '').trim();
                }
                if (key) {
                    details[key] = value;
                }
            }
        }
        //console.log(details);
        return details;
}
// =====================================================
// New method - Eligible Loan OTP details
// =====================================================
/**
 * Extracts eligible loan details from the Loan Processing page.
 * @returns A promise that resolves to an object containing key-value pairs of eligible loan details.
 */

    static async getEligibleLoanDetails(page: Page): Promise<Record<string, string>> {
        const loanOtp = page.locator('.eligLoan-otp');
        const details: Record<string, string> = {};
        const rows = loanOtp.locator('.per-list');
        const rowCount = await rows.count();
        for (let i = 0; i < rowCount-1; i++) {
            const row = rows.nth(i);
            const key = (await row.locator('.key-name > div').first().innerText()).trim();
            if (!key) {
                continue;
            }
            const valueLocator = row.locator('.key-value');
            /*
             * Handle switch fields such as:
             * Avail Full Loan
             * Adjust Due Premium
             */
            const switchLocator = valueLocator.locator('button[role="switch"]');
            if (await switchLocator.count() > 0) {
                const checked = await switchLocator.getAttribute('aria-checked');
                details[key] = checked === 'true' ? 'Yes' : 'No'
            } else {
                /*
                 * Handle normal text/input values
                 */
                const input = valueLocator.locator('input');
                if (await input.count() > 0) {
                    details[key] = (await input.inputValue()).trim();
                } else {
                    details[key] = (await valueLocator.innerText()).trim();
                }
            }
        }
        //console.log(details);
        return details;
    }
}    

