import os from 'os'
import type { SystemMetrics } from '../openclaw/types'

let prevCpuInfo: os.CpuInfo[] | null = null
let prevNetworkRx = 0
let prevNetworkTx = 0
let prevTimestamp = Date.now()

function getCpuUsage(): number {
  const cpus = os.cpus()
  if (!prevCpuInfo) {
    prevCpuInfo = cpus
    return 0
  }

  let totalIdle = 0
  let totalTick = 0

  for (let i = 0; i < cpus.length; i++) {
    const prev = prevCpuInfo[i]
    const curr = cpus[i]

    const prevTotal = Object.values(prev.times).reduce((a, b) => a + b, 0)
    const currTotal = Object.values(curr.times).reduce((a, b) => a + b, 0)

    totalIdle += curr.times.idle - prev.times.idle
    totalTick += currTotal - prevTotal
  }

  prevCpuInfo = cpus
  return totalTick === 0 ? 0 : Math.round(((totalTick - totalIdle) / totalTick) * 100)
}

function getNetworkStats(): { rx: number; tx: number } {
  const interfaces = os.networkInterfaces()
  let totalRx = 0
  let totalTx = 0

  // os.networkInterfaces() doesn't give traffic stats on all platforms
  // We'll use a simple estimate based on time delta
  for (const name of Object.keys(interfaces)) {
    if (name === 'lo' || name === 'lo0') continue
    // NetworkInterfaces don't provide byte counters in Node.js
    // This is a placeholder - real implementation would use platform-specific calls
  }

  const now = Date.now()
  const elapsed = (now - prevTimestamp) / 1000
  prevTimestamp = now

  const rx = elapsed > 0 ? (totalRx - prevNetworkRx) / elapsed : 0
  const tx = elapsed > 0 ? (totalTx - prevNetworkTx) / elapsed : 0

  prevNetworkRx = totalRx
  prevNetworkTx = totalTx

  return { rx: Math.max(0, rx), tx: Math.max(0, tx) }
}

export function getSystemMetrics(): SystemMetrics {
  const totalMem = os.totalmem()
  const freeMem = os.freemem()
  const usedMem = totalMem - freeMem
  const cpuUsage = getCpuUsage()
  const network = getNetworkStats()

  return {
    cpu: {
      usage: cpuUsage,
      cores: os.cpus().length
    },
    memory: {
      used: usedMem,
      total: totalMem,
      percent: Math.round((usedMem / totalMem) * 100)
    },
    network,
    disk: {
      used: 0,
      total: 0,
      percent: 0
    },
    timestamp: Date.now()
  }
}

export class SystemMonitor {
  private timer: ReturnType<typeof setInterval> | null = null
  private onMetrics: (metrics: SystemMetrics) => void

  constructor(onMetrics: (metrics: SystemMetrics) => void) {
    this.onMetrics = onMetrics
  }

  start(intervalMs = 2000): void {
    this.stop()
    // Initial reading to prime CPU deltas
    getSystemMetrics()
    this.timer = setInterval(() => {
      const metrics = getSystemMetrics()
      this.onMetrics(metrics)
    }, intervalMs)
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }
}
