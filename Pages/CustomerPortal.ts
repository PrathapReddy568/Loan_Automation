import { Page, Locator,FrameLocator, expect } from "@playwright/test";
import { DropdownActions } from "../Utils/dropdownsUtils";
import { CommonValidationExcelUtil } from "../Utils/ValidationUtil";
import { Config } from "../Config/Config";
import path from "path";
import { AddBankDetails } from "./CustomerPortalAddBank";
import { AlertHandle } from "../Utils/AlertHandle";
/** 
 * This Class used to raise loan request in customer portal
*/
export class customerPortal {
page: Page;
Frame: FrameLocator;
        UName:             Locator;
        Pword:             Locator;
        Loginbtn:          Locator;
        Services:          Locator;
        PolicyLoan:        Locator;
        alert:             Locator;
        dismissAlert:      Locator;
        PolicySearch:      Locator;
        PolicyNumberField: Locator;
        PolicySearchButton:Locator;
        bankIcon:          Locator;
        BankConfirm:       Locator;
        AvailFullLoan:     Locator;
        requestAmountInput:Locator;
        requestAmount:     Locator;
        sendOTP:           Locator;
        Verify:            Locator;
        LastLogin: Locator;


constructor(page: Page) {

        this.page =     page;
        this.Frame = page.frameLocator('iframe[id="body_iFrmLoanReqURL"]');

        this.UName =            page.locator('#txtbxuserid');
        this.Pword =            page.locator('#txtbxpwd');
        this.Loginbtn =         page.locator('#btnLogin');
        this.LastLogin =        page.locator('#lastlogin');
        this.Services =         page.getByRole('link', { name: 'Policy Services' });
        this.PolicyLoan =       page.getByRole('link', { name: 'Policy Loan' });
        this.alert =            this.Frame.locator("//div[@role='alert']")
        this.dismissAlert =     this.Frame.locator("//button[@class='Toastify__close-button Toastify__close-button--light']")
        this.PolicySearch =     this.Frame.locator('th:visible').filter({ hasText: 'Policy Number' }).locator('[role="button"]');
        this.PolicyNumberField= this.Frame.locator('input.ant-input');
        this.PolicySearchButton=this.Frame.getByRole('button', { name: 'Search' }).nth(4);
        this.bankIcon =         this.Frame.getByRole('img', { name: 'bank' });
        this.BankConfirm =      this.Frame.getByRole('button', { name: 'Confirm' });
        this.AvailFullLoan =    this.Frame.locator('button[role="switch"]');
        this.requestAmountInput=this.Frame.locator("//input[contains(@class,'ant-input')]");
        this.requestAmount =    this.Frame.locator('tr').locator('td').filter({ has: this.requestAmountInput }).locator('input');
        this.sendOTP =          this.Frame.getByRole('button', { name: 'Send OTP' });
        this.Verify =           this.Frame.getByRole('button', { name: 'Verify' });
}
async shrimithra(data: any) {
        await this.page.goto(Config.ShriMithra_URL);
        await this.page.            waitForLoadState('networkidle');
        await this.UName.           fill(String(data.Uname));
        await this.Pword.           fill(String(data.Password));
        await this.page.            pause();
        await this.Loginbtn.        click();
        try {
           await expect(this.LastLogin).toBeVisible();
        } catch (error) {
            throw new Error(`Login failed for UserName:${data.Uname} & Password:${data.Password}`);
        }
        await this.Services.        click();
        await this.PolicyLoan.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(3000);
        await this.PolicyLoan.      click();
        await this.page.waitForLoadState('networkidle');
// Policy Information Page
const Alert = new AlertHandle(this.page);
        await Alert.alertHandle(data);
                
await this.page.setViewportSize({
    width: 1600,
    height: 900
});8522003299
await this.page.waitForTimeout(3000); 
        await this.PolicySearch.        click();
        await this.PolicyNumberField.fill(String(data.PolicyNo));
        await this.PolicySearchButton.  click();
        await this.bankIcon.            click();
        await this.page.waitForTimeout(5000);
//If the bank confirm button is not visible, you can handle it accordingly        
const addBankDetails = new AddBankDetails(this.page);
if (!await this.BankConfirm.isVisible()) {
        await addBankDetails.AddBank(data);
}
        await this.BankConfirm.         click();
//Loan Details Page

if (data.AvailFullLoan === 'No') {
        await this.AvailFullLoan.       click();
        await this.requestAmount.        fill(String(data.RequestedLoanAmount));
        await this.page.waitForTimeout(3000);
        const requestedAmount = await this.requestAmount.innerText();
        console.log("Requested Loan Amount:", requestedAmount);
        await this.page.keyboard.press('Tab');
}        
        await this.sendOTP.            click();     
const alertmsg1 = await this.alert.innerText();
        expect(alertmsg1).toMatch(/sent/i);
//Loan Request Submit Page

        await this.page.pause();
        await this.Verify.             click();
const alertmsg = await this.alert.innerText();
        await this.page.waitForTimeout(10000);
const LoanSubmit = new AlertHandle(this.page);
        await LoanSubmit.alertHandle(data);
        CommonValidationExcelUtil.writeValidation({PolicyNo: data.PolicyNo, Actual: alertmsg},Config.Loan_Validation_Path,'ShriMithraValidationReport');
        console.log(`Loan Request submitted for Policy No:${data.PolicyNo}`);
}
}