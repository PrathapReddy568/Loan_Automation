import { test }         from '@playwright/test';
import { Config }       from '../Config/Config';
import { LoanProcess }  from '../Pages/Login';
import { NewRequest }   from '../Pages/NewRequest';
import { ExcelUtils }   from '../Utils/ExcelUtils';
import { PaymentApproval } from '../Pages/PaymentApproval';
import {shouldRunTestModule } from '../Utils/ExecutionControl';
import { PayProcess } from '../Pages/PaymentProcess';
import { shouldRunTestCase } from '../Utils/TestCaseExecute';

// Excel configuration
    const filepath = Config.EXCEL_PATH;
    
// Read Excel only ONCE
    const LoanData: any[] = ExcelUtils.GetExcelData(filepath,'LoanReq');
    const FinanceData: any[] = ExcelUtils.GetExcelData(filepath,'FinanceApproval');
    const PaymentData: any[] = ExcelUtils.GetExcelData(filepath,'PaymentProcess');

// Validate Excel data is not empty
    if (LoanData.length === 0) {
        throw new Error(`No test data found in Excel sheet: LoanReq. Please check the file: ${filepath}`);
    }
    if (FinanceData.length === 0) {
        throw new Error(`No test data found in Excel sheet: FinanceApproval. Please check the file: ${filepath}`);
    }
    if (PaymentData.length === 0) {
        throw new Error(`No test data found in Excel sheet: PaymentProcess. Please check the file: ${filepath}`);
    }

// ============================================================
// CREATE LOAN APPROVAL TESTS
// ============================================================
LoanData.forEach((data) => {
test.describe(`Loan - ${data.TC_ID}`,() => {
//Module level execution control
        test.skip(!shouldRunTestModule("Loan"), "Disabled from Excel");
test(`Loan Process - ${data.TC_ID} `, async ({ page }) => {
//test cases level execution control
        test.skip(!shouldRunTestCase("LoanReq", data.TC_ID),"Disabled from Excel");

        console.log('==========Loan Process==========');
        console.log(`Executing Test Case: Loan Request-${data.TC_ID}`);
        console.log(`Username: ${data.Uname}`);
        console.log(`Policy No: ${data.PolicyNo}`);
        console.log('====================================');

        // Login Page Object
        const loanObj = new LoanProcess(page);
        // Login
        await test.step('Loan_DOLogin', async () => {
            await loanObj.Loanlogin(data);
        });
        // New Request
        await test.step('Loan_NewRequest', async () => {
            const newRequestObj = new NewRequest(page);
            await newRequestObj.Newrequest(data);
        });

    });
})    
});
// ============================================================
// CREATE Finance APPROVAL TESTS
// ============================================================

FinanceData.forEach((data) => {
test.describe(`Finance Approval - ${data.TC_ID}`,() => {
//Module level execution control
        test.skip(!shouldRunTestModule("Finance"), "Disabled from Excel");
test(`Finance Approval - ${data.TC_ID} `, async ({ page }) => {
//test cases level execution control        
    test.skip(!shouldRunTestCase("FinanceApproval", data.TC_ID),"Disabled from Excel");

        console.log('========Finance Approval=========');
        console.log(`Executing Test Case: Finance Approval-${data.TC_ID}`);
        console.log(`Username: ${data.Uname}`);
        console.log(`Policy No: ${data.PolicyNo}`);
        console.log('====================================');
    
        await test.step('Loan_PaymentApproval', async () => {
            const paymentApprovalObj = new PaymentApproval(page);
            await paymentApprovalObj.PaymentApproval(data);
        });
    });
});
});
// ============================================================
// CREATE Payment PROCESS TESTS
// ============================================================

PaymentData.forEach((data) => {
test.describe(`Payment Process - ${data.TC_ID}`,() => {
//Module level execution control
        test.skip(!shouldRunTestModule("Payment"), "Disabled from Excel");
test(`Payment Process - ${data.TC_ID} `, async ({ page }) => {
//test cases level execution control        
    test.skip(!shouldRunTestCase("PaymentProcess", data.TC_ID),"Disabled from Excel");
        
        console.log('==========Payment Process===========');
        console.log(`Executing Test Case: Payment Process-${data.TC_ID}`);
        console.log(`Process: ${data.PayOuts}`);
        console.log(`Server: ${data.Server}`);
        console.log('====================================');
            
        await test.step('Loan_PaymentProcess', async () => {
            const paymentProcessObj = new PayProcess(page);
            await paymentProcessObj.Login(data);
            await paymentProcessObj.BatchIDGen(data);
        });    
    });
});
});