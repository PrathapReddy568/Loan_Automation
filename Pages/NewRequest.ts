import { Page, Locator, expect }        from '@playwright/test';
import { DropdownActions }      from '../Utils/dropdownsUtils';
import { TableDropdownActions } from '../Utils/tableDropdownUtils';
import { LoanEligibleUtils }    from '../Utils/EligibleLoanUtil';
import { ExcelWriter }          from '../Utils/EligibleLoanWriteExcelUtil';
import { Config }               from '../Config/Config';
import { PolicyDetailsUtils }   from '../Utils/PolicyDetailsUtil';
import { PolicyDetailsExcelWriter } from '../Utils/PolicyDetailWriteExcelUtil';
import { CommonValidationExcelUtil, ValidationResult } from '../Utils/ValidationUtil';
import path from 'node:path';
import { PennyDrop }            from "./PennyDrop";
import { AlertHandle } from '../Utils/AlertHandle';
import { AddBankDetails } from './AddBankDetails';
import { ScreenshotUtil } from '../Utils/Screenshot';



export class NewRequest {

    page:               Page;
    menu:               Locator;
    Transactions:       Locator;
    PolicyServices:     Locator;
    Payouts:            Locator;
    Loan:               Locator;
    
    createNewRequest:   Locator;
    PolicyNoField:      Locator;
    Search:             Locator;
    PolicySearch:       Locator;
    PolicyEnter:        Locator;
    PolicySearch1:      Locator;
    alert:              Locator;
    alertmsg:           Locator;
    dismissAlert:       Locator;
    viewIcon:           Locator;
    View:               Locator;
//Beneficiary Details
    BeneficiaryDetails: Locator;    
    PennyDropStatus:    Locator;
    ConfirmBankDetails: Locator;
// Request Details
    ReqDetails:         Locator;
    ByHandName:         Locator;
    DateTime:           Locator;
    DateNow:            Locator;
//Loan Details    
    LoanDetails:        Locator;
    AvailLoanAmt:       Locator;
    RequestedLoanAmount:Locator;    
    OTP:                Locator;
//Upload Documents    
    UploadDocuments:    Locator;
//DO Remarks   
    DORemarks:          Locator;
    DOremarks:          Locator;
    SaveButton:         Locator;


    constructor(page: Page) {

        this.page = page;
//Navigation
        this.menu =                 page.locator('button:has(.anticon-menu)').first();
        this.Transactions =         page.getByRole('link', {name: 'TRANSACTIONS'});
        this.PolicyServices=        page.getByRole('link', {name: 'POLICY SERVICES'});
        this.Payouts =              page.getByRole('link', {name: 'PAYOUTS'}).first();
        this.Loan =                 page.getByRole('link', {name: 'POLICY LOAN'});
        this.createNewRequest =     page.locator('button:has-text("Create New Request")');
        this.PolicyNoField =        page.locator('//label[normalize-space()="Policy No."]/preceding-sibling::div[contains(@class,"custom-input")]//input');
        this.Search =               page.locator('button:has-text("Search")');
        this.PolicySearch =         page.locator('th').filter({ hasText: 'Policy No.' }).locator('span[role="button"]').nth(0);
        this.PolicyEnter =          page.locator('//label[normalize-space()="Search Policy No."]/preceding-sibling::div[contains(@class,"custom-input")]//input');
        this.PolicySearch1 =        page.locator('button:has-text("Search")').nth(1);
        this.alert =                page.locator("//div[@role='alert']")
        this.alertmsg =             page.locator("//div[@class='Toastify__toast-body']");
        this.dismissAlert =         page.locator("//button[@class='Toastify__close-button Toastify__close-button--light']")
        this.viewIcon =             page.locator("//span[@class='anticon anticon-eye mx-4']");
        this.View =                 page.locator('tr').locator('td').filter({ has: this.viewIcon });
//Beneficiary Details
        this.BeneficiaryDetails =   page.getByText('Beneficiary Details',{ exact: true });
        this.PennyDropStatus =      page.locator('tbody.ant-table-tbody tr').locator('td.ant-table-cell').filter({ hasText: 'Verified and Approved' });
        this.ConfirmBankDetails =   page.locator('div').filter({ hasText: 'Confirm Bank Details' }).locator('button[role="switch"]');

//Request Details
        this.ReqDetails =           page.getByText('Request Details',{ exact: true });
        this.ByHandName =           page.locator('div.float-label').filter({hasText: 'By Hand'}).locator('.ant-input');
        this.DateTime =             page.locator("//div[@class='ant-picker-input']");
        this.DateNow =              page.getByText('Now',{ exact: true });
//Loan Details
        this.LoanDetails =          page.getByText('Loan Details',{ exact: true });
        this.AvailLoanAmt =         page.locator('div.eligLoan-otp').locator('button[role="switch"][aria-checked="true"]'); 
        this.RequestedLoanAmount =  page.locator('div.per-list').filter({ hasText: 'Requested Loan Amount' }).locator('input[type="text"]');
        this.OTP =                  page.locator('div.sms-btn').locator('button[type="button"]');
//Upload Documents
        this.UploadDocuments=       page.getByText('Upload Documents',{ exact: true });
//DO Remarks
        this.DORemarks =            page.getByText('DO Remarks',{ exact: true });
        this.DOremarks =            page.locator('div.float-label').filter({hasText: 'Remarks'}).locator('.ant-input');
        this.SaveButton =           page.locator('button').filter({ has: page.locator('[aria-label="save"]') });
    }
    async Newrequest(data: any) {
        console.log(`New Request started for ${data.TC_ID}`);
        await this.menu.            click();
        await this.Transactions.    click();
        await this.PolicyServices.  click();
        await this.Payouts.         click();
        await this.page.waitForLoadState('networkidle');
        await this.Loan.            click();
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(10000);
        await this.         createNewRequest.click();
        await this.         PolicyNoField.fill(String(data.PolicyNo));
        await this.         Search.click();
        await this.         page.waitForTimeout(2000);
        const LoanNotEligible =  await this.alert.isVisible();
// If statement to handle the cases which is not eligible for Loan / already Loan request saved/submited  
    if(LoanNotEligible){ 
const Alert = new AlertHandle(this.page);
        await Alert.alertHandle(data);
    }
        await this.         PolicySearch.click();
        await this.         PolicyEnter.fill(String(data.PolicyNo));
        await this.         PolicySearch1.click();

//Can be used for extracting the Eligible Loan amount & other details from the 1st page of Loan Processing
const result = await LoanEligibleUtils.getTableData(this.page);
if (!result.isLoanEligible) { 
        const actualError = "Policy is not eligible for loan as loan amount is Zero";
//interface calling ValidationResult from  "ValidationUtil.ts"
    const validationData: ValidationResult = {
        PolicyNo: data.PolicyNo,
        Actual: actualError,
        CapturedOn: new Date().toLocaleString('en-IN')
    };
    // Write validation failure into TC_ID-specific Excel folder
    CommonValidationExcelUtil.writeValidation(validationData,data.TC_ID,Config.Loan_Validation_Path,'Validations');
    await ScreenshotUtil.saveScreenshot(this.page, Config.ScreenShot_Path, data.TC_ID, actualError);
    // Fail the test after writing the validation report
        throw new Error(`Policy No ${data.PolicyNo} is not eligible for loan as loan amount is Zero & Data saved to Excel file - ${Config.Loan_Validation_Path}`);
}
// Continue execution only when eligible
        console.log(`Policy ${data.PolicyNo} is eligible for loan.`);
//Write eligible load data to excel file
ExcelWriter.writeTableData(result.tableData,data.TC_ID,Config.Eligible_Loan_Path,'EligibleLoanData','LoanData');
        await this.         View.click();    
        
//Beneficiary Details
        await this.         BeneficiaryDetails.scrollIntoViewIfNeeded();
        await this.         BeneficiaryDetails.click();

//Add Bank Details
const row = this.page.locator('tbody tr').filter({hasText: 'Not Verified and Approved'});
const verifyLink = row.locator('a', { hasText: 'Verify' });

// if (!(await verifyLink.isVisible())) {
// console.log("Executing the AddBankDetails class as bank details not available for the policy");
//         const addBank = new AddBankDetails(this.page);
//         addBank.AddBank(data);
//         await this.page.pause();
// }

//Penny Drop

if (await verifyLink.isVisible()) {
console.log("Executing the pennydrop class as bank details are not verified for the policy");
        const pennyDrop = new PennyDrop(this.page);
        await pennyDrop.PennyDrop(data);
        await this.         BeneficiaryDetails.scrollIntoViewIfNeeded();
        await this.         BeneficiaryDetails.click();
       
}
        await this.         ConfirmBankDetails.click();

// Request Details
        await this.         ReqDetails.scrollIntoViewIfNeeded();
        await this.         ReqDetails.click();
        await DropdownActions.selectAntDropdown(this.page, 'Request Received From', String(data.RequestReceivedFrom));
        await DropdownActions.selectAntDropdown(this.page, 'Received Through', String(data.ReceivedThrough));
        await this.         ByHandName.fill(String(data.ByHandName));
        await this.         DateTime.click();
        await this.         DateNow.click();

//Loan Details
        await this.         LoanDetails.scrollIntoViewIfNeeded();
        await this.         LoanDetails.click();
// if condition for AvailFullLoan = No, then fill the RequestedLoanAmount field
if (data.AvailFullLoan === 'No') {
        await this.         AvailLoanAmt.click();
        await this.         RequestedLoanAmount.fill(String(data.RequestedLoanAmount));
        await this.         RequestedLoanAmount.press('Tab');
        }

//Can be used for extracting the Policy & Loan details         
        const PolicyDetails = await PolicyDetailsUtils.getPolicyDetails(this.page);
        const loanDetails   = await PolicyDetailsUtils.getEligibleLoanDetails(this.page);
        const finalData = [
        {
        ...PolicyDetails,
        ...loanDetails
        }
                          ];
//Write eligible loan data to excel file
        
        PolicyDetailsExcelWriter.writePolicyDetails(finalData,data.TC_ID,Config.PolicyData,'PolicyLoanData','PolicyDetails');
        await this.OTP.click();
const alert = await this.alertmsg.innerText();
        expect(alert).toContain('OTP Sent Successfully');
        await this.dismissAlert.click();
        await this.page.        pause();                

//Upload Documents
const tableDropdown = new TableDropdownActions(this.page);
        await this.         UploadDocuments.scrollIntoViewIfNeeded();
        await this.         UploadDocuments.click();
        await tableDropdown.selectTableDropdown('Loan Application Form','Received');
        await tableDropdown.selectTableDropdown('KYC','Received');
        await tableDropdown.selectTableDropdown('Policy Document','Received');

//DO Remarks
        await this.         DORemarks.scrollIntoViewIfNeeded();
        await this.         DORemarks.click();
        await this.         DOremarks.fill(String(data.DO_remarks));
       
//Verify the Generate Loan API
    const [response] = await Promise.all([this.page.waitForResponse(
            response =>
                response.url().includes(
                    'STATIMLIAPI.ServiceExcellence/api/LoanController/GenerateLoan'
                ) &&
                response.request().method() === 'POST',
            {
                timeout: 90000
            }
        ),
       this.         SaveButton.click(),
    ]);

console.log("Loan Generate API Triggered & HTTP Status:", response.status());
//API Level validation
if (!response.ok())
        {throw new Error(
            `Loan Generate API HTTP failure Status: ${response.status()}`);
    }
// Read response body
        const responseBody = await response.json();
// Application-level validation
    if (
        String(responseBody.ErrorCode) !== "200" ||
        responseBody.ErrorMsg !== "Loan Details Saved Successfully" ||
        responseBody.ResultSet !== "Loan Details Saved Successfully"
    ){
        await ScreenshotUtil.saveScreenshot(this.page, Config.ScreenShot_Path, data.TC_ID, "LoanNotSaved");
        throw new Error(
            `Loan Generate API Failed. ` +
            `ErrorCode: ${responseBody.ErrorCode}, ` +
            `ErrorMsg: ${responseBody.ErrorMsg}, ` +
            `ResultSet: ${responseBody.ResultSet}`
        );
    }
    console.log("===== Loan Requested Saved Successfully =====");
    await this.page.waitForTimeout(15000);
const actualError = "Loan Request Saved Successfully"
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