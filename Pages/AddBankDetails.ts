import { Page,Locator } from "@playwright/test";
import { DropdownActions } from "../Utils/dropdownsUtils";
import { CommonValidationExcelUtil, ValidationResult } from "../Utils/ValidationUtil";
import { Config } from "../Config/Config";
import { ScreenshotUtil } from "../Utils/Screenshot";
/** 
 * This Class used to Add the Bank details to customer,
 * it interact with PennyDrop page where add bank details clicked
*/

export class AddBankDetails {
page: Page;
    addBankLink: Locator;
    ByHandName: Locator;
    DateTime: Locator;
    DateNow: Locator;
        AccNo: Locator;
        ConfAccNo: Locator;
        IFSCSearchIcon: Locator;
        IFSCcode: Locator;
        iFSCsearch: Locator;
        EnterValidIFSC: Locator;
        VerifyBankDetails: Locator;
        BankProofUpload: Locator;
        PassBookUpload: Locator;
        UploadSave: Locator;
        UploadRemarks: Locator;
        bankDetailsSubmit: Locator;

constructor(page: Page) {

        this.page = page;
        this.addBankLink =      page.getByText('Click here to Add bank details', { exact: true });
        this.ByHandName =       page.locator('#bankVerifyByHand');
        this.DateTime =         page.locator("//div[@class='ant-picker-input']");
        this.DateNow =          page.getByText('Now',{ exact: true });
        
        this.AccNo=             page.locator('#bankVerifyAccountNumber');
        this.ConfAccNo=         page.locator('#bankVerifyConfirmAccountNumber');      
        this.IFSCSearchIcon=    page.locator('#bankVerifyIFSCCodeIconBtnsearchButton');
        this.IFSCcode =         page.locator('#bankVerifySearchBankDetailsModalIFSCCode');
        this.iFSCsearch=        page.locator('#bankVerifySearchBankDetailsModalIconButtonsearchButton');
        this.EnterValidIFSC=    page.locator('#input-component-Enter the Valid IFSC Code');
        this.VerifyBankDetails= page.locator('#bankVerifyDOVerify');
        this.BankProofUpload=   page.locator('#bankVerifyUploadButton');
        this.PassBookUpload=    page.locator('#bankVerifyUploadDocumentsModalUploadButton');
        this.UploadSave =       page.locator('#bankVerifyUploadDocumentsModalSaveButton');
        this.UploadRemarks =    page.locator('#bankVerifyRemarksInput1');
        this.bankDetailsSubmit= page.locator('#bankVerifySubmitButton2');
}

async AddBank(data: any) {

        this.addBankLink.click();
        await this.page.waitForTimeout(10000);
        await DropdownActions.selectAntDropdown(this.page, 'Request Received From', String(data.RequestReceivedFrom));
        await DropdownActions.selectAntDropdown(this.page, 'Received Through', String(data.ReceivedThrough));
        await this.         ByHandName.fill(String(data.ByHandName));
        await this.         DateTime.click();
        await this.         DateNow.click();
        await DropdownActions.selectAntDropdown(this.page, 'Beneficiary Type', String(data.BeneficiaryType));        
        await this.AccNo.pressSequentially(String(data.AccountNo));
        await this.page.keyboard.press('Tab');
        await this.ConfAccNo.pressSequentially(String(data.AccountNo));
        await this.IFSCSearchIcon.click();
        await DropdownActions.selectAntDropdown(this.page, 'Search By', String(data.IFSCsearch));
        await this.IFSCcode.fill(String(data.IFSCcode));
        await this.iFSCsearch.click();
if(await this.EnterValidIFSC.isVisible()){
        const actualError = `IFSC code is invalid_${data.IFSCcode}`;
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
        throw new Error(`IFSC code is invalid:${data.IFSCcode}`);
}
        await DropdownActions.selectAntDropdown(this.page, 'Account Type', String(data.AccountType));
        await DropdownActions.selectAntDropdown(this.page, 'Account Variant', String(data.AccountVeriant));
        await this.         VerifyBankDetails.click();
//Document Upload               
        await this. BankProofUpload.click();
        await DropdownActions.selectAntDropdown(this.page, 'Status', String(data.BankPassBook));
        await this.         DateTime.click();
        await this.         DateNow.click();
        await this. PassBookUpload.setInputFiles(Config.documentUpload_Path);
        await this.UploadSave.click();
        await this.UploadRemarks.fill(String(data.Remarks));
        await this.bankDetailsSubmit.click();
        console.log(`Bank details added successfully for Policy No: ${data.PolicyNo}`);
}
}