/**
 * iCloud Mail Integration using IMAP/SMTP
 * 
 * Works with @me.com, @icloud.com, @mac.com accounts using App-Specific Passwords
 * No Apple Developer account required!
 */

import Imap from 'imap'
import { simpleParser, ParsedMail } from 'mailparser'
import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'

export interface EmailMessage {
    id: string
    subject: string
    from: {
        name?: string
        address: string
    }
    to: Array<{
        name?: string
        address: string
    }>
    date: Date
    snippet: string
    body?: {
        text?: string
        html?: string
    }
    hasAttachments: boolean
    labels: string[]
}

export interface SendEmailOptions {
    to: string | string[]
    subject: string
    text?: string
    html?: string
    cc?: string | string[]
    bcc?: string | string[]
    attachments?: Array<{
        filename: string
        content: string | Buffer
        contentType?: string
    }>
}

/**
 * iCloud Mail Integration Class
 * 
 * Uses IMAP for reading emails and SMTP for sending
 * Requires App-Specific Password from appleid.apple.com
 */
export class ICloudMailIntegration {
    private imapConfig: Imap.Config
    private smtpTransporter: Transporter | null = null
    private email: string
    private password: string

    constructor(email: string, appSpecificPassword: string) {
        this.email = email
        this.password = appSpecificPassword

        // IMAP configuration for iCloud
        this.imapConfig = {
            user: email,
            password: appSpecificPassword,
            host: 'imap.mail.me.com',
            port: 993,
            tls: true,
            tlsOptions: {
                rejectUnauthorized: false
            }
        }
    }

    /**
     * Get SMTP transporter (lazy initialization)
     */
    private getSmtpTransporter(): Transporter {
        if (!this.smtpTransporter) {
            this.smtpTransporter = nodemailer.createTransport({
                host: 'smtp.mail.me.com',
                port: 587,
                secure: false, // Use STARTTLS
                auth: {
                    user: this.email,
                    pass: this.password
                },
                tls: {
                    rejectUnauthorized: false
                }
            })
        }
        return this.smtpTransporter
    }

    /**
     * Connect to IMAP and execute a function
     */
    private async withImap<T>(
        fn: (imap: Imap) => Promise<T>
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            const imap = new Imap(this.imapConfig)

            imap.once('ready', async () => {
                try {
                    const result = await fn(imap)
                    imap.end()
                    resolve(result)
                } catch (error) {
                    imap.end()
                    reject(error)
                }
            })

            imap.once('error', (err: Error) => {
                reject(err)
            })

            imap.connect()
        })
    }

    /**
     * Fetch email messages from a mailbox
     */
    private async fetchMessages(
        imap: Imap,
        mailbox: string,
        searchCriteria: any[],
        limit: number = 50
    ): Promise<EmailMessage[]> {
        return new Promise((resolve, reject) => {
            imap.openBox(mailbox, true, (err, box) => {
                if (err) {
                    reject(err)
                    return
                }

                imap.search(searchCriteria, (err, results) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    if (!results || results.length === 0) {
                        resolve([])
                        return
                    }

                    // Limit results
                    const uids = results.slice(-limit)
                    const fetch = imap.fetch(uids, {
                        bodies: '',
                        struct: true
                    })

                    const messages: EmailMessage[] = []

                    fetch.on('message', (msg, seqno) => {
                        msg.on('body', (stream: any) => {
                            simpleParser(stream as any, (err: any, parsed: ParsedMail) => {
                                if (err) {
                                    console.error('Parse error:', err)
                                    return
                                }

                                messages.push(this.parsedMailToMessage(parsed, seqno.toString()))
                            })
                        })
                    })

                    fetch.once('error', reject)
                    fetch.once('end', () => {
                        // Sort by date descending
                        messages.sort((a, b) => b.date.getTime() - a.date.getTime())
                        resolve(messages)
                    })
                })
            })
        })
    }

    /**
     * Convert parsed mail to EmailMessage
     */
    private parsedMailToMessage(parsed: ParsedMail, id: string): EmailMessage {
        // Handle from address safely
        let from: any = { address: 'unknown' }
        if (parsed.from) {
            const fromValue: any = parsed.from.value
            const fromAddrs = Array.isArray(fromValue) ? fromValue : [fromValue]
            from = fromAddrs[0] || { address: 'unknown' }
        }

        // Handle to addresses safely
        let toAddrs: any[] = []
        if (parsed.to) {
            if (Array.isArray(parsed.to)) {
                toAddrs = parsed.to.flatMap(t => Array.isArray(t.value) ? t.value : [t.value])
            } else {
                const toValue: any = parsed.to.value
                toAddrs = Array.isArray(toValue) ? toValue : [toValue]
            }
        }

        const text = parsed.text || ''
        const snippet = text.substring(0, 200).replace(/\n/g, ' ').trim()

        return {
            id,
            subject: parsed.subject || '(No Subject)',
            from: {
                name: from.name || undefined,
                address: from.address || 'unknown'
            },
            to: toAddrs.map((addr: any) => ({
                name: addr.name || undefined,
                address: addr.address || ''
            })),
            date: parsed.date || new Date(),
            snippet,
            body: {
                text: parsed.text || undefined,
                html: parsed.html ? String(parsed.html) : undefined
            },
            hasAttachments: (parsed.attachments?.length || 0) > 0,
            labels: []
        }
    }

    /**
     * List recent messages from inbox
     * @param limit - Number of messages to fetch (default: 50)
     */
    async listMessages(limit: number = 50): Promise<EmailMessage[]> {
        return this.withImap(async (imap) => {
            return this.fetchMessages(imap, 'INBOX', ['ALL'], limit)
        })
    }

    /**
     * Get a specific message by ID
     * Note: ID is the sequence number from listMessages
     */
    async getMessage(id: string): Promise<EmailMessage | null> {
        return this.withImap(async (imap) => {
            const messages = await this.fetchMessages(
                imap,
                'INBOX',
                [['UID', id]],
                1
            )
            return messages[0] || null
        })
    }

    /**
     * Search messages by query
     * @param query - Search term (searches subject and body)
     */
    async searchMessages(query: string): Promise<EmailMessage[]> {
        return this.withImap(async (imap) => {
            // Search in subject and body
            const criteria = [
                'OR',
                ['SUBJECT', query],
                ['BODY', query]
            ]
            return this.fetchMessages(imap, 'INBOX', criteria, 100)
        })
    }

    /**
     * Get unread messages
     */
    async getUnreadMessages(): Promise<EmailMessage[]> {
        return this.withImap(async (imap) => {
            return this.fetchMessages(imap, 'INBOX', ['UNSEEN'], 50)
        })
    }

    /**
     * Get messages from today
     */
    async getTodayMessages(): Promise<EmailMessage[]> {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        return this.withImap(async (imap) => {
            const sinceDate = today.toISOString().split('T')[0].replace(/-/g, '-')
            return this.fetchMessages(imap, 'INBOX', [['SINCE', sinceDate]], 100)
        })
    }

    /**
     * Send an email
     */
    async sendMessage(options: SendEmailOptions): Promise<boolean> {
        try {
            const transporter = this.getSmtpTransporter()

            await transporter.sendMail({
                from: this.email,
                to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
                cc: options.cc,
                bcc: options.bcc,
                subject: options.subject,
                text: options.text,
                html: options.html,
                attachments: options.attachments
            })

            return true
        } catch (error) {
            console.error('Failed to send email:', error)
            return false
        }
    }

    /**
     * Mark a message as read
     * @param id - Message sequence number
     */
    async markAsRead(id: string): Promise<boolean> {
        return this.withImap(async (imap) => {
            return new Promise((resolve, reject) => {
                imap.openBox('INBOX', false, (err) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    imap.addFlags(id, ['\\Seen'], (err) => {
                        if (err) {
                            reject(err)
                            return
                        }
                        resolve(true)
                    })
                })
            })
        })
    }

    /**
     * Move message to trash
     * @param id - Message sequence number
     */
    async deleteMessage(id: string): Promise<boolean> {
        return this.withImap(async (imap) => {
            return new Promise((resolve, reject) => {
                imap.openBox('INBOX', false, (err) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    imap.addFlags(id, ['\\Deleted'], (err) => {
                        if (err) {
                            reject(err)
                            return
                        }

                        imap.expunge((err) => {
                            if (err) {
                                reject(err)
                                return
                            }
                            resolve(true)
                        })
                    })
                })
            })
        })
    }

    /**
     * Get mailbox statistics
     */
    async getStats(): Promise<{
        total: number
        unread: number
    }> {
        return this.withImap(async (imap) => {
            return new Promise((resolve, reject) => {
                imap.openBox('INBOX', true, (err, box) => {
                    if (err) {
                        reject(err)
                        return
                    }

                    imap.search(['UNSEEN'], (err, unseenResults) => {
                        if (err) {
                            reject(err)
                            return
                        }

                        resolve({
                            total: box.messages.total,
                            unread: unseenResults.length
                        })
                    })
                })
            })
        })
    }
}

/**
 * Helper function to create a singleton instance
 */
let icloudMailInstance: ICloudMailIntegration | null = null

export function getICloudMail(email?: string, password?: string): ICloudMailIntegration {
    if (!icloudMailInstance) {
        const emailAddr = email || process.env.ICLOUD_EMAIL || ''
        const pass = password || process.env.ICLOUD_APP_PASSWORD || ''

        if (!emailAddr || !pass) {
            throw new Error('iCloud email and app-specific password are required')
        }

        icloudMailInstance = new ICloudMailIntegration(emailAddr, pass)
    }

    return icloudMailInstance
}
