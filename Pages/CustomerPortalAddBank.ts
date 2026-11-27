import { Page,Locator,FrameLocator } from "@playwright/test";
import { DropdownActions } from "../Utils/dropdownsUtils";
import { CommonValidationExcelUtil } from "../Utils/ValidationUtil";
import { Config } from "../Config/Config";
/** 
 * This Class used to Add the Bank details to customer in ShriMithra portal,
 * it interact with PennyDrop page where add bank details clicked
*/

export class AddBankDetails {
    page: Page;
    Frame: FrameLocator;
    AccNo:          Locator;
    ConfAccNo:      Locator;
    IFSCSearchIcon: Locator;
    IFSCcode:       Locator;
    iFSCsearch:     Locator;
    EnterValidIFSC: Locator;
    VerifyBankDetails: Locator;
    addBank:        Locator;
    selectBank: Locator;
        BankProofUpload: Locator;
        PassBookUpload: Locator;
        UploadSave: Locator;
        bankDetailsSubmit: Locator;
        UploadRemarks: Locator;
        DateTime: Locator;
        DateNow: Locator;
 

constructor(page: Page) {

        this.page = page;
        this.Frame = page.frameLocator('iframe[id="body_iFrmLoanReqURL"]');
        this.addBank = this.Frame.getByRole('button', { name: 'Add Bank' });
        this.AccNo=             this.Frame.locator('#bankVerifyAccountNumber');
        this.ConfAccNo=         this.Frame.locator('#bankVerifyConfirmAccountNumber');      
        this.IFSCSearchIcon=    this.Frame.locator('#bankVerifyIFSCCodeIconBtnsearchButton');
        this.IFSCcode =         this.Frame.locator('#bankVerifySearchBankDetailsModalIFSCCode');        
        this.iFSCsearch=        this.Frame.locator('#bankVerifyUploadDocumentsModalSearchButton');
        this.EnterValidIFSC=    this.Frame.locator('#input-component-Enter the Valid IFSC Code');
        this.selectBank =       this.Frame.locator('#bankVerifySearchBankDetailsModalSelectRow');
        this.VerifyBankDetails= this.Frame.locator('#bankVerifyDOVerify');
        this.BankProofUpload=   this.Frame.locator('#bankVerifyUploadButton');
        this.PassBookUpload=    this.Frame.locator('#bankVerifyUploadDocumentsModalUploadButton').nth(0);
        this.DateTime =         this.Frame.locator("//div[@class='ant-picker-input']");
        this.DateNow =          this.Frame.getByText('Now',{ exact: true });
        this.UploadSave =       this.Frame.locator('#bankVerifyUploadDocumentsModalSaveButton');
        this.UploadRemarks =    this.Frame.locator('#bankVerifyRemarksInput1');
        this.bankDetailsSubmit= this.Frame.locator('#bankVerifySubmitButton2');      

}

async AddBank(data: any) {
        this.addBank.click();
        await this.AccNo.pressSequentially(String(data.AccountNo));
        await this.page.keyboard.press('Tab');
        await this.ConfAccNo.pressSequentially(String(data.AccountNo));
        await this.IFSCSearchIcon.click();
        await this.page.waitForTimeout(2000);
        await DropdownActions.selectAntDropdown(this.Frame, 'Search By', String(data.IFSCsearch));
        await this.IFSCcode.fill(String(data.IFSCcode));
        await this.iFSCsearch.click();
        
if(await this.EnterValidIFSC.isVisible()){
        console.log(`IFSC code is invalid:${data.IFSCcode}`);
        CommonValidationExcelUtil.writeValidation({PolicyNo: data.PolicyNo, Actual: `IFSC code is invalid:${data.IFSCcode}`},Config.Loan_Validation_Path,'ShriMithraValidationReport');
        throw new Error(`Invalid IFSC code:${data.IFSCcode}`);
}
        await this.selectBank.click();
        await DropdownActions.selectAntDropdown(this.Frame, 'Account Type', String(data.AccountType));
        await DropdownActions.selectAntDropdown(this.Frame, 'Account Variant', String(data.AccountVeriant));
        await this.         VerifyBankDetails.click();
// Upload the Bank Proof and Passbook
        await this. BankProofUpload.click();
        await this. PassBookUpload.setInputFiles(Config.documentUpload_Path);
        await this.UploadSave.click();
        await this.UploadRemarks.fill(String(data.Remarks));

//Verify the Bank Details Submission API Response       
    const [response] = await Promise.all([this.page.waitForResponse(
            response =>
                response.url().includes(
                    'PMSGenericWorkFlow/api/WorkFlowAPI/SaveWorkFlowDetailsDataSMS'
                ) &&
                response.request().method() === 'POST',
            {
                timeout: 150000
            }
        ),
        await this.bankDetailsSubmit.click()
    ]);
console.log("Payment API Triggered & HTTP Status:", response.status());
//API Level validation
if (!response.ok())
        {throw new Error(
            `Bank Details Submit API failure Status: ${response.status()}`);
    }
// Read response body
        const responseBody = await response.json();
// Application-level validation
    if (
        String(responseBody.ResponseCode) !== "200" ||
        responseBody.ErrorMsg !== "Your request has been submitted successfully. Your bank account will be updated within 2 business days" 
    ){throw new Error(
            `Bank Details Submit API Failed. ` +
            `ResponseCode: ${responseBody.ResponseCode}, ` +
            `ResponseMsg: ${responseBody.ResponseMsg}, `
        );
    }
        console.log(`Bank details added successfully for Policy No: ${data.PolicyNo}`);
}        
}