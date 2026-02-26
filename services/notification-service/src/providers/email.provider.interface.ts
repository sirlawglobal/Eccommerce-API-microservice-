export interface EmailOptions {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    from?: string;
}

export interface IEmailProvider {
    sendEmail(options: EmailOptions): Promise<void>;
}
