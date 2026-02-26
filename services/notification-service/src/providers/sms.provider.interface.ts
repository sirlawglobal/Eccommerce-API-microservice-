export interface SmsOptions {
    to: string;
    message: string;
}

export interface ISmsProvider {
    sendSms(options: SmsOptions): Promise<void>;
}
