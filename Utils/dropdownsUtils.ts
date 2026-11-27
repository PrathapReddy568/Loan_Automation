import { Page,FrameLocator } from '@playwright/test';
/** 
 * Utility class to handle dropdown operations, across the application.
 * @param page - Playwright Page for 'instaServe' or 'FrameLocator' for Customer Portal instance.
 * @param dropdownName - Name or locator identifier of the dropdown.
 * @param valueToSelect - Option value to be selected from the dropdown.
 */

export class DropdownActions {
/** 
This Utils used to automate the dropdowns in application
*/
    static async selectAntDropdown(page: Page|FrameLocator,dropdownName: string,valueToSelect: string) 
    {

        // Find dropdown using its label/name
        const dropdown = page.locator('div.float-label').filter({hasText: dropdownName}).locator('.ant-select-selector');
        // Wait until dropdown is visible
        await dropdown.waitFor({state: 'visible'});
        // Click dropdown
        await dropdown.click();
        // Search for the required option
        for (let j = 0; j < 9; j++) {
            for (let i = 1; i <= 6; i++) {
                try {
                    const option = page.locator(
                        `(//div[contains(@class,'ant-select-item-option-content') and normalize-space(text())='${valueToSelect}'])[${i}]`
                    );
                    if (await option.isVisible()) {
                        await option.waitFor({
                            state: 'visible'
                        });
                        await option.click();
                        return;
                    }
                } catch (e) {
                    // Ignore and continue searching
                }
                // Move to next option
                await page.keyboard.press(
                    'ArrowDown'
                );
            }
        }
        // Option was not found
        throw new Error(
            `Value '${valueToSelect}' not found in dropdown '${dropdownName}'`
        );
    }
}