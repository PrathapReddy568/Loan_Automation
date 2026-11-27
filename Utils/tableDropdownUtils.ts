import { Page, expect } from '@playwright/test';
/*
this Util used to automate the Documents upload dynamically.
*/ 

export class TableDropdownActions {

    constructor(private readonly page: Page) {}

    async selectTableDropdown(rowText: string,dropdownValue: string): Promise<void> {

        // Locate the table row using unique row text
        const row = this.page.locator('tr.ant-table-row').filter({hasText: rowText});
        await expect(row).toHaveCount(1);
        // Locate dropdown inside that row
        const dropdown = row.locator('.ant-select-selector').first();
        await expect(dropdown).toBeVisible();
        // Open dropdown
        await dropdown.click();
        // Locate option
        const option = this.page.locator('.ant-select-item-option').filter({hasText: dropdownValue}).last();
        await expect(option).toBeVisible();
        await option.click();
        // Verify selection
        await expect(row.locator('.ant-select-selector').first()).toHaveText(dropdownValue);
        //date & time selection
        const DateTime = row.locator("//div[@class='ant-picker-input']");
        const DateNow  =  this.page.getByText('Now',{ exact: true }).last();
        await DateTime.click();
        await DateNow.click();
        const text = row.locator("input[id^='maturity-entry-column-remarks-']");
        await text.fill('Test Remarks');
        //doc upload
        const fileInput = row.locator('.custom-upload').locator('input[name="file"]').first();
        await fileInput.setInputFiles('D:/LoanAutomation/TestData/Photo.jpg');
    
        console.log(`File uploaded for '${rowText}' with value '${dropdownValue}'`);
        
    
    }
}