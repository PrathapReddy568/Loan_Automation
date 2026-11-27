import { Page,Locator } from "@playwright/test";
import { DropdownActions } from "../Utils/dropdownsUtils";
import { AlertHandle }            from "../Utils/AlertHandle";

/**
     * This class handles the Penny Drop process for a given policy.
     * It interacts with the Penny Drop page, fills in the required details,
     * and handles any alerts that may appear during the process.
*/
export class PennyDrop {
     page: Page;
    ByHandName:         Locator;
    DateTime:           Locator;
    DateNow:            Locator;
    AccVeriant:         Locator;
    Verify:             Locator;
    Close:              Locator;
constructor(page: Page) {

        this.page = page;
        this.ByHandName =           page.locator('div.float-label').filter({hasText: 'Hand'}).locator('.ant-input');
        this.DateTime =             page.locator("//div[@class='ant-picker-input']");
        this.DateNow =              page.getByText('Now',{ exact: true });
        this.AccVeriant =           page.locator('#bankVerifyAccountVariant');
        this.Verify=                page.locator('#bankVerifyVerifyButton');
        this.Close=                 page.locator('#bankVerifyCloseButton3');
}
async PennyDrop(data: any) {

const row = this.page.locator('tbody tr').filter({hasText: 'Not Verified and Approved'});
const verifyLink = row.locator('a', { hasText: 'Verify' });
        await verifyLink.     click();
        await this.page.waitForTimeout(10000);
        await DropdownActions.selectAntDropdown(this.page, 'Request Received From', String(data.RequestReceivedFrom));
        await DropdownActions.selectAntDropdown(this.page, 'Received Through', String(data.ReceivedThrough));
        await this.         ByHandName.fill(String(data.ByHandName));
        await this.         DateTime.click();
        await this.         DateNow.click();
        await DropdownActions.selectAntDropdown(this.page, 'Account Variant', String(data.AccVeriant));
        
//Verify the penny Drop API
    const [response] = await Promise.all([this.page.waitForResponse(
            response =>
                response.url().includes(
                    'STATIMLIAPI.PanIntegration/api/BankUpdation/PennyDrop'
                ) &&
                response.request().method() === 'POST',
            {
                timeout: 90000
            }
        ),
        this.Verify.click()

        
    ]);
    console.log("PennyDrop API triggered & HTTP Status:", response.status());
//API Level validation
if (!response.ok())
        {throw new Error(
            `PennyDrop API HTTP failure. Status: ${response.status()}`);
    }
// Read response body
        const responseBody = await response.json();
// Application-level validation
    if (
        responseBody.ResponseCode !== "200" ||
        responseBody.ResponseMsg !== "Success" ||
        responseBody.ErrorMessage !== ""
    ){throw new Error(
            `PennyDrop API Failed. ` +
            `ResponseCode: ${responseBody.ResponseCode}, ` +
            `ResponseMsg: ${responseBody.ResponseMsg}, ` +
            `ErrorMessage: ${responseBody.ErrorMessage}`
        );
    }
    console.log(`PennyDrop API HTTP Status: ${responseBody.ResponseMsg}`);
    console.log("===== PennyDrop END =====");
    await this.page.waitForTimeout(30000);
//Alert Handling
const Alert = new AlertHandle(this.page);
        await Alert.alertHandle(data);

        await this.         Close.click();

}        
}