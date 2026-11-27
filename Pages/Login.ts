import { Page, Locator, expect }        from '@playwright/test';
import { Config }               from '../Config/Config';
import { CommonValidationExcelUtil, ValidationResult } from '../Utils/ValidationUtil';
import { ScreenshotUtil } from '../Utils/Screenshot';


export class LoanProcess {

    page: Page;
    UName:          Locator;
    Pword:          Locator;
    Login:          Locator;
    homeIcon: Locator;

constructor(page: Page) {

        this.page = page;

        this.UName =        page.locator('#customInputUsername');
        this.Pword =        page.locator('#customInputPassword');
        this.Login =        page.locator('#login');
        this.homeIcon=      page.locator('#homeIcon');
       
    }
async Loanlogin(data: any) {

        await this.page.goto(Config.BASE_URL);
        await this.page.            waitForLoadState('networkidle');
        await this.UName.           fill(String(data.Uname));
        await this.Pword.           fill(String(data.Password));
        await this.page.            pause();
        await this.Login.           click();
        await this.page.            waitForLoadState('networkidle');
try {
    await expect(this.homeIcon).toBeVisible();

} catch (error) {
    // Capture login failure details
const actualError = "unable to login-Invalid credentials"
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
    throw new Error(`Unable to login with: ${data.Uname}. Please check the credentials.`);
}
}};
