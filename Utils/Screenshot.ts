import { Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Reusable screenshot utility.
 * Creates a separate folder for each TC_ID
 */
export class ScreenshotUtil {
    /**
     * @param basePath : screenshot base path
     * @param tcId : test case ID
     * @param policyNo : policy number for naming the screenshot file
     * @returns : Promise<string> : path of the saved screenshot
     * 
     * This method captures a screenshot of the current page and saves it in a folder named after the TC_ID.
     */

    static async saveScreenshot(
        page: Page,
        basePath: string,
        tcId: string,
        policyNo: string
    ): Promise<string> {

        // Create folder based on TC_ID
        const screenshotFolder = path.join(basePath, tcId);

        // Create folder if it doesn't exist
        fs.mkdirSync(screenshotFolder, { recursive: true });

        // Generate screenshot file path
        const screenshotPath = path.join(screenshotFolder,`${policyNo}.png`);

        // Capture screenshot
        await page.screenshot({path: screenshotPath,fullPage: true});

        console.log(`Screenshot saved: ${screenshotPath}`);

        return screenshotPath;
    }
}
