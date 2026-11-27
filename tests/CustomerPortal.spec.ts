import { test }         from '@playwright/test';
import { Config }       from '../Config/Config';
import { LoanProcess }  from '../Pages/Login';
import { NewRequest }   from '../Pages/NewRequest';
import { ExcelUtils }   from '../Utils/ExcelUtils';
import { shouldRunTestModule } from '../Utils/ExecutionControl';
import { customerPortal } from '../Pages/CustomerPortal';
import { shouldRunTestCase } from '../Utils/TestCaseExecute';


// Excel configuration
    const filepath = Config.EXCEL_PATH;
    
// Read Excel only ONCE
    const LoanData: any[] = ExcelUtils.GetExcelData(filepath,'CustomerPortal');
    

// Validate Excel data is not empty
    if (LoanData.length === 0) {
        throw new Error(`No test data found in Excel sheet: CustomerPortal. Please check the file: ${filepath}`);
    }

// ============================================================
// CREATE LOAN REQUEST IN CUSTOMER PORTAL TESTS
// ============================================================
LoanData.forEach((data) => {
test.describe(`CustomerPortal - ${data.TC_ID}`, () => {
        test.skip(!shouldRunTestModule("CustomerPortal"), "Disabled from Excel");
test(`CustomerPortal - ${data.TC_ID} `, async ({ page }) => {
        test.skip(!shouldRunTestCase("CustomerPortal", data.TC_ID),"Disabled from Excel");        
        console.log('==========Loan Process==========');
        console.log(`Test Case:CustomerPortal-${data.TC_ID}`);
        console.log(`Username: ${data.Uname}`);
        console.log(`Policy Number: ${data.PolicyNo}`);
        console.log('====================================');

        // New Request
        await test.step('Loan_NewRequest in customer portal', async () => {
            const newRequestObj = new customerPortal(page);
            await newRequestObj.shrimithra(data);
        });
});
});
});


