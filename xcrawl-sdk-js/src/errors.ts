// Error system
export class XcrawlError extends Error {
    code: string
    status?: number
    request_id?: string
    details?: unknown

    constructor(code: string, message: string, status?: number, request_id?: string, details?: unknown) {
        super(message)
        this.name = 'XcrawlError'
        this.code = code
        this.status = status
        this.request_id = request_id
        this.details = details

        // Maintain correct prototype chain
        Object.setPrototypeOf(this, XcrawlError.prototype)
    }
}

export class JobTimeoutError extends XcrawlError {
    timeoutSeconds: number
    jobId: string

    constructor(jobId: string, timeoutSeconds: number) {
        super(
            'JOB_TIMEOUT',
            `Job ${jobId} did not complete within ${timeoutSeconds} seconds`
        )
        this.name = 'JobTimeoutError'
        this.jobId = jobId
        this.timeoutSeconds = timeoutSeconds

        Object.setPrototypeOf(this, JobTimeoutError.prototype)
    }
}