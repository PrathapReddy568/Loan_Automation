import { Page, Locator,FrameLocator }        from '@playwright/test';
import { Config } from '../Config/Config';
import path from 'path';
import { CommonValidationExcelUtil } from './ValidationUtil';
/**
* This class handles the alert messages that may appear during the process in both instaserve and customer portal.
*/

export class AlertHandle {
/**
* This class handles the alert messages that may appear during the process in both instaserve and customer portal.
*/
    page: Page; 
    Frame: FrameLocator;
   
    alert: Locator;
    alertmsg: Locator;
    dismissAlert: Locator;
   
    FrameAlert: Locator;
    FrameAlertmsg: Locator;
    FrameDismissAlert: Locator;

constructor(page: Page) {
    this.page = page;
    this.Frame = page.frameLocator('iframe[id="body_iFrmLoanReqURL"]');
//Main Page Locators        
    this.alert =                page.locator("//div[@role='alert']")    
    this.alertmsg =             page.locator("//div[@class='Toastify__toast-body']");
    this.dismissAlert =         page.locator("//button[@class='Toastify__close-button Toastify__close-button--light']")
//IFrame Locators
    this.FrameAlert =           this.Frame.locator("//div[@role='alert']")    
    this.FrameAlertmsg =        this.Frame.locator("//div[@class='Toastify__toast Toastify']");
    this.FrameDismissAlert =    this.Frame.locator("//button[@class='Toastify__close-button Toastify__close-button--light']")

}    
async alertHandle(data: any) {
// Main page Alert Handle - Insta-Serve

if (await this.alert.isVisible()) {
        const alertmsg = await this.alertmsg.innerText();
        await this.page.screenshot({path: path.join(Config.LoanEligible_ScreenShot_Path, `${data.PolicyNo}_${alertmsg}.png`)});      
        console.log("Screenshot saved to:",Config.LoanEligible_ScreenShot_Path );
        CommonValidationExcelUtil.writeValidation({PolicyNo: data.PolicyNo, Actual: alertmsg},Config.Loan_Validation_Path,'ValidationReport');
        await this.         page.waitForTimeout(3000);
        await this.         dismissAlert.click();
      throw new Error(`Policy No: ${data.PolicyNo}_${alertmsg} & Data saved to Excel file - ${Config.Loan_Validation_Path}`);
}
// IFrame page Alert Handle - Customer portal.
if (await this.FrameAlert.isVisible()) {
        const FrameAlertMsg = await this.FrameAlert.innerText();
        await this.page.screenshot({path: path.join(Config.LoanEligible_ScreenShot_Path, `${data.Uname}_${FrameAlertMsg}.png`)});      
        console.log("Screenshot saved to:",Config.LoanEligible_ScreenShot_Path );
        CommonValidationExcelUtil.writeValidation({PolicyNo: data.Uname, Actual: FrameAlertMsg},Config.Loan_Validation_Path,'ShriMithraValidationReport');
        await this.         page.waitForTimeout(3000);
        await this.         FrameDismissAlert.click();
        throw new Error(`UserID: ${data.Uname} & Policy No: ${data.PolicyNo}_${FrameAlertMsg} & Data saved to Excel file - ${Config.Loan_Validation_Path}`);
}
}
}