export class ReconnectManager {
  private attempt = 0
  private baseDelay = 1000
  private maxDelay = 30000
  private jitterFactor = 0.3

  getNextDelay(): number {
    const exponential = Math.min(this.baseDelay * Math.pow(2, this.attempt), this.maxDelay)
    const jitter = exponential * this.jitterFactor * (Math.random() * 2 - 1)
    this.attempt++
    return Math.max(0, Math.round(exponential + jitter))
  }

  getAttempt(): number {
    return this.attempt
  }

  reset(): void {
    this.attempt = 0
  }
}
