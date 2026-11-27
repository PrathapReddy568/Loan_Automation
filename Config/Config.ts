import dotenv from 'dotenv';
import path from 'node:path';   

const env = process.env.TEST_ENV || 'uat';

/*here when Config file imported multiple times in Page.ts & test.spec.ts files then every time it .env file loads shows 
injecting env (0) from Env\.env.uat to avoid loading multiple times we use if condition where if Base URL is already loaded
 then it wont load the .env file again.*/

if (!process.env.BASE_URL) {
    dotenv.config({
        path: path.resolve(process.cwd(), 'Env', `.env.${env}`)
    });
}
console.log("TEST_ENV =", process.env.TEST_ENV);

export const Config = {

BASE_URL:                       process.env.BASE_URL!,
DEPLOY_URL:                     process.env.DEPLOY_URL!,
ShriMithra_URL:                 process.env.ShriMithra_URL!,
EXCEL_PATH:                     process.env.EXCEL_PATH!,
Eligible_Loan_Path:             process.env.Eligible_Loan_Path!,
PolicyData :                    process.env.PolicyData!,
Loan_Validation_Path:           process.env.Loan_Validation_Path!,
PaymentApproval_Path:           process.env.PaymentApproval_Path!,  
BankDetails_Path:               process.env.BankDetails_Path!,
ScreenShot_Path:                process.env.ScreenShot_Path!,
PaymentProcess_Path:            process.env.PaymentProcess_Path!,
documentUpload_Path:            process.env.documentUpload_Path!,

}
