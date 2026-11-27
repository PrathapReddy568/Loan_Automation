import { Page, Locator, expect }    from "@playwright/test";
import { Config }                   from "../Config/Config";
import path                         from "node:path";
import { CommonValidationExcelUtil } from "../Utils/ValidationUtil";
/**
     * This class handles the Payment Process in "deployment URL" for a given policy.
     * It interacts with the Payment Process page, fills in the required details,
     * and handles any alerts that may appear during the process.
*/

export class PayProcess {
page: Page;
    login:              import("playwright-core").Locator;
    Uname:              import("playwright-core").Locator;
    Pword:              import("playwright-core").Locator;
    Menu:               import("playwright-core").Locator;
    PayOuts:            import("playwright-core").Locator;
    Server:             import("playwright-core").Locator;
    SelectPayOut:       import("playwright-core").Locator;
    ProcessPayOut:      import("playwright-core").Locator;
    ProcessStatus:      import("playwright-core").Locator;
    ReverseFeedUpload:  import("playwright-core").Locator;

    constructor(page: Page) {

        this.page = page;
        this.Uname =              page.locator('#UserName');
        this.Pword =              page.locator('#Password');
        this.login =              page.getByText('Login');
        this.Menu =               page.locator('#openSidebarBtn');
        this.PayOuts =            page.getByRole('link', { name: 'Payouts' });
        this.Server =             page.locator('#SelectedDBServer');
        this.SelectPayOut =       page.locator('#SelectedActionItemId');
        this.ProcessPayOut =      page.getByText('Process Payout',{ exact: true });
        this.ProcessStatus =      page.locator("//*[@id='metaStatus']");
        this.ReverseFeedUpload =  page.locator("//*[@id='ReverseFeedFile']");
    }
//Login once  using 'Login' method & process multiple steps using 'BatchIDGen' function.

    async Login(data: any) {
        await this.page.goto(Config.DEPLOY_URL);
        await this.Uname.fill(data.UserName);
        await this.Pword.fill(data.Password);
        await this.login.click();
        await this.Menu.click();
        await this.PayOuts.click();
    }

    async BatchIDGen(data: any) {
        await this.Server.selectOption(data.Server);
        await this.SelectPayOut.selectOption(data.PayOuts);
//Reverse Feed file upload if Condition.     
        if(data.PayOuts === 'HDFC reverse feed upload'){
            const FeedFile = path.join(__dirname,"../TestData/ReverseFeed.xlsx");
                await this.ReverseFeedUpload.setInputFiles(FeedFile);
                await this.page.waitForTimeout(3000);
                console.log("Reverse Feed File Uploaded")
            }
        await this.page.waitForTimeout(3000);    
        await this.ProcessPayOut.click();
        await this.page.waitForTimeout(15000);
await expect.poll(async () => {
        const status = (await this.ProcessStatus.textContent())?.trim() ?? "";
        console.log(`Checking Process Status: ${status}`);
        return status;
    },
    {
        timeout: 300000,
        intervals: [10000]
    }
).toMatch(/^(Completed|Failed)$/); 


const status =(await this.ProcessStatus.textContent())?.trim() ?? "";
console.log(`Final Status-${data.PayOuts}: ${status}`);

CommonValidationExcelUtil.writeValidation({PolicyNo: data.PolicyNo, Actual: status},Config.Loan_Validation_Path,'ValidationReport');      
console.log(`Policy No ${data.PolicyNo} is not able to process payment in deployment & Data saved to Excel file - ${Config.Loan_Validation_Path}`);
await this.page.waitForTimeout(7000);
            await this.page.screenshot({path: path.join(Config.PaymentProcess_Path, `${data.PolicyNo}.png`)});      
console.log(`Screenshot captured for ${data.PayOuts} with status ${status} and Saved at ${Config.PaymentProcess_Path}`);        
        await this.page.waitForTimeout(3000);
    }

}