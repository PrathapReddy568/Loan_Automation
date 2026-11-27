import { Page, Locator }                from '@playwright/test';
import { LoanProcess }                  from './Login';
import { CommonValidationExcelUtil, ValidationResult }    from '../Utils/ValidationUtil';
import { Config }                       from '../Config/Config';
import path                             from 'node:path';
import { DetailsExtractor }             from '../Utils/BankDetailExtract';
import { ExcelWriter }                  from '../Utils/EligibleLoanWriteExcelUtil';
import { AlertHandle }                  from '../Utils/AlertHandle';
import { ScreenshotUtil } from '../Utils/Screenshot';

    /**
     * This class is used for Payment Approval process in the Loan Automation system.
     * It provides methods to navigate through the application, search for policies,
     * extract bank details, and perform payment approval actions.
     */

export class PaymentApproval {

    page: Page;
    menu:               Locator;
    Transactions:       Locator;
    PolicyServices:     Locator;
    Payouts:            Locator;
    FNA:                Locator;
    PayType:            Locator;
    TypeLoan:           Locator;
    FromDt:             Locator;
    Todate:             Locator;
    Search:             Locator;
    alert:              Locator;
    poliSearch:         Locator;
    poli_Enter:         Locator;
    Poli_Search:        Locator;
    NoDataFound:        Locator;
    checkbox:           Locator;
    Verify:             Locator;
    Remarks:            Locator;
    PaymentMode:        Locator;
    AutoPayment:        Locator;
    MaualPayment: Locator;
    
constructor(page: Page) {

        this.page = page;
//Navigation
        this.menu =                 page.locator('button:has(.anticon-menu)').first();
        this.Transactions =         page.getByRole('link', {name: 'TRANSACTIONS'});
        this.PolicyServices=        page.getByRole('link', {name: 'POLICY SERVICES'});
        this.Payouts =              page.getByRole('link', {name: 'PAYOUTS'}).first();
        this.FNA =                  page.getByRole('link',{name:'F&A PAYMENT APPROVAL'});
        this.PayType =              page.locator('div.float-label.undefined').filter({hasText:'Payout Type'}).locator('.ant-select-selection-item')
        this.TypeLoan =             page.getByText('Loan',{exact:true});
        this.FromDt =               page.locator('.ant-picker-input').locator("input[aria-invalid='false']").nth(0);
        this.Todate =               page.locator('.ant-picker-input').locator("input[aria-invalid='false']").nth(1);
        this.Search =               page.getByText('Search',{exact:true});
        this.alert =                page.locator("//div[@role='alert']")
        this.poliSearch =           page.locator('thead').locator('th',{hasText:'Policy No.'}).locator('.ant-dropdown-trigger.ant-table-filter-trigger')
        this.poli_Enter =           page.locator('div.float-label').filter({ hasText: 'Search Policy No.' }).locator('input');
        this.Poli_Search =          page.getByText('Search',{exact:true}).nth(1);
        this.NoDataFound =          page.locator("//div[@class='ant-empty-description']");
        this.checkbox =             page.locator('td').locator('.ant-checkbox-input');
        this.Verify =               page.locator('.verify-btn').filter({hasText:'Verify'}).locator('button');
        this.Remarks =              page.locator('td').locator("//input[@type='text']").nth(0);
        this.PaymentMode =          page.locator("#eligible-payment-fa-payment-dropdown-0").locator("xpath=ancestor::div[contains(@class,'ant-select-show-arrow')]");
        this.AutoPayment =          page.locator(".ant-select-item.ant-select-item-option").filter({hasText:'Auto'});
        this.MaualPayment =          page.locator(".ant-select-item.ant-select-item-option").filter({hasText:'Manual'});


}
async PaymentApproval(data: any) {
        // Login Page Object
                const loanObj = new LoanProcess(this.page);
                loanObj.Loanlogin(data);
                
console.log(`Payment Approval started for ${data.TC_ID}`);
        await this.menu.            click();
        await this.Transactions.    click();
        await this.PolicyServices.  click();
        await this.Payouts.         click();
        await this.FNA.             click();
        await this.PayType.         click();
        await this.TypeLoan.        click();
        await this.FromDt.          fill(data.FromDate);
        await this.FromDt.press('Tab');
        await this.Todate.          fill(data.ToDate);
        await this.Todate.press('Tab');
        await this.Search.          click();
        await this.page.waitForTimeout(3000);
    const DataNotAvailable =  await this.alert.isVisible();
if(DataNotAvailable){ 
    const Alert = new AlertHandle(this.page);
        await Alert.alertHandle(data);
}
        await this.poliSearch.       click();
        await this.poli_Enter.       fill(data.PolicyNo);
        await this.Poli_Search.      click();
        await this.page.waitForTimeout(3000);
    const NoDataFound =  await this.NoDataFound.isVisible();        
if(NoDataFound){
            const actualError = ("Payment Approval: " + "Policy No not found in the list");
//interface calling ValidationResult from  "ValidationUtil.ts"
                const validationData: ValidationResult = {
                    PolicyNo: data.PolicyNo,
                    Actual: actualError,
                    CapturedOn: new Date().toLocaleString('en-IN')
                };
// Write validation failure into TC_ID-specific Excel folder
                CommonValidationExcelUtil.writeValidation(validationData,data.TC_ID,Config.Loan_Validation_Path,'Validations');
                await ScreenshotUtil.saveScreenshot(this.page, Config.ScreenShot_Path, data.TC_ID, actualError);
                // Fail the test after writing the validation to report            
            throw new Error(`Payment Approval: Policy No not found in the list. Please check the Policy No: ${data.PolicyNo}`);        
}
            await this.page.screenshot({path: path.join(Config.PaymentApproval_Path, `${data.PolicyNo}.png`)});      
            console.log("Screenshot saved to:",Config.PaymentApproval_Path );        
            await this.checkbox.         click();
//Bank Details Extractor            
    const policyData = await DetailsExtractor.getKeyValueData(this.page,data.PolicyNo);
            ExcelWriter.writeTableData(policyData,data.TC_ID,Config.BankDetails_Path,'BankDetails','BankDetailsReport');
            await this.Remarks.          fill(data.Remarks);    
            await this.PaymentMode.      click();
const paymentMode = String(data.PaymentMode).trim().toLowerCase();
if(paymentMode==="auto"){            
            await this.AutoPayment.      click();    
            
}else{
            await this.MaualPayment.     click();    
}

//Verify the Payment Approval API
    const [response] = await Promise.all([this.page.waitForResponse(
            response =>
                response.url().includes(
                    'STATIMLIAPI.ServiceExcellence/api/Common/UpdateAllPayFADet'
                ) &&
                response.request().method() === 'POST',
            {
                timeout: 150000
            }
        ),
        this.Verify.           click()
    ]);
console.log("Payment API Triggered & HTTP Status:", response.status());
//API Level validation
if (!response.ok())
        {
            await ScreenshotUtil.saveScreenshot(this.page, Config.ScreenShot_Path, data.TC_ID, "Payment API HTTP failure");
            throw new Error(`Payment API HTTP failure Status: ${response.status()}`);
    }
// Read response body
        const responseBody = await response.json();
// Application-level validation
    if (
        String(responseBody.ErrorCode) !== "200" ||
        responseBody.ErrorMsg !== "Verified Successfully" ||
        responseBody.ResultSet !== ""
    ){
        await ScreenshotUtil.saveScreenshot(this.page, Config.ScreenShot_Path, data.TC_ID, "Payment API Verification Failed");
        throw new Error(
            `Payment API Failed. ` +
            `ErrorCode: ${responseBody.ErrorCode}, ` +
            `ErrorMsg: ${responseBody.ErrorMsg}, ` +
            `ResultSet: ${responseBody.ResultSet}`
        );
    }
    console.log("===== Payment Requested Verified Successfully =====");
    await this.page.waitForTimeout(10000);
const actualError = "Payment Requested Verified Successfully"
//interface calling ValidationResult from  "ValidationUtil.ts"
                const validationData: ValidationResult = {
                    PolicyNo: data.PolicyNo,
                    Actual: actualError,
                    CapturedOn: new Date().toLocaleString('en-IN')
                };
// Write validation failure into TC_ID-specific Excel folder
                CommonValidationExcelUtil.writeValidation(validationData,data.TC_ID,Config.Loan_Validation_Path,'Validations');          
    const Alert = new AlertHandle(this.page);
        await Alert.alertHandle(data);
      
    }
}