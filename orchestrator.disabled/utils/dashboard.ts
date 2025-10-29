/**
 * Dashboard - Real-time progress tracking and monitoring
 */

import { Orchestrator } from '../core/orchestrator';
import { TaskManager, Task, Agent } from '../core/task-manager';
import { AgentCommunicator } from '../core/agent-communicator';

export interface DashboardData {
  overview: OverviewStats;
  tasks: TaskStats;
  agents: AgentStats;
  communication: CommunicationStats;
  timeline: TimelineEvent[];
  alerts: Alert[];
}

export interface OverviewStats {
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  overallProgress: number;
  estimatedCompletion?: Date;
  currentVelocity: number; // tasks per hour
}

export interface TaskStats {
  byStatus: Record<string, number>;
  byDepartment: Record<string, number>;
  byPriority: Record<string, number>;
  averageDuration: number;
  longestRunning?: Task;
  recentlyCompleted: Task[];
  blocked: Task[];
}

export interface AgentStats {
  total: number;
  available: number;
  busy: number;
  byDepartment: Record<string, { total: number; busy: number }>;
  topPerformers: Array<{ agent: Agent; score: number }>;
  utilizationRate: number;
  averageLoadPerAgent: number;
}

export interface CommunicationStats {
  totalMessages: number;
  messagesPerHour: number;
  activeConversations: number;
  pendingHandoffs: number;
  recentBroadcasts: Array<{ sender: string; message: string; time: Date }>;
}

export interface TimelineEvent {
  id: string;
  timestamp: Date;
  type: 'task-start' | 'task-complete' | 'task-failed' | 'handoff' | 'broadcast' | 'milestone';
  description: string;
  agent?: string;
  taskId?: string;
  metadata?: any;
}

export interface Alert {
  id: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: Date;
  resolved: boolean;
  taskId?: string;
  agentName?: string;
}

export class Dashboard {
  private orchestrator: Orchestrator;
  private taskManager: TaskManager;
  private communicator: AgentCommunicator;
  private timeline: TimelineEvent[] = [];
  private alerts: Alert[] = [];
  private startTime: Date;

  constructor(
    orchestrator: Orchestrator,
    taskManager: TaskManager,
    communicator: AgentCommunicator
  ) {
    this.orchestrator = orchestrator;
    this.taskManager = taskManager;
    this.communicator = communicator;
    this.startTime = new Date();

    this.setupMonitoring();
  }

  /**
   * Setup real-time monitoring
   */
  private setupMonitoring(): void {
    // Monitor for blocked tasks
    setInterval(() => this.checkForBlockedTasks(), 30000); // Every 30 seconds

    // Monitor for slow tasks
    setInterval(() => this.checkForSlowTasks(), 60000); // Every minute

    // Monitor agent utilization
    setInterval(() => this.checkAgentUtilization(), 120000); // Every 2 minutes
  }

  /**
   * Get complete dashboard data
   */
  getDashboardData(): DashboardData {
    return {
      overview: this.getOverviewStats(),
      tasks: this.getTaskStats(),
      agents: this.getAgentStats(),
      communication: this.getCommunicationStats(),
      timeline: this.getRecentTimeline(20),
      alerts: this.getActiveAlerts()
    };
  }

  /**
   * Get overview statistics
   */
  private getOverviewStats(): OverviewStats {
    const report = this.orchestrator.generateStatusReport();
    const allTasks = this.taskManager.getAllTasks();
    const completedTasks = allTasks.filter(t => t.status === 'completed');

    // Calculate velocity (tasks per hour)
    const hoursSinceStart = (Date.now() - this.startTime.getTime()) / (1000 * 60 * 60);
    const velocity = hoursSinceStart > 0 ? completedTasks.length / hoursSinceStart : 0;

    // Estimate completion time based on velocity
    const remainingTasks = report.totalTasks - report.completedTasks;
    let estimatedCompletion: Date | undefined;
    if (velocity > 0 && remainingTasks > 0) {
      const hoursRemaining = remainingTasks / velocity;
      estimatedCompletion = new Date(Date.now() + hoursRemaining * 60 * 60 * 1000);
    }

    return {
      activeProjects: report.activePlans,
      completedProjects: report.completedPlans,
      totalTasks: report.totalTasks,
      completedTasks: report.completedTasks,
      failedTasks: allTasks.filter(t => t.status === 'failed').length,
      overallProgress: report.totalTasks > 0 ? (report.completedTasks / report.totalTasks) * 100 : 0,
      estimatedCompletion,
      currentVelocity: velocity
    };
  }

  /**
   * Get task statistics
   */
  private getTaskStats(): TaskStats {
    const allTasks = this.taskManager.getAllTasks();
    const completedTasks = allTasks.filter(t => t.status === 'completed');

    // By status
    const byStatus: Record<string, number> = {};
    for (const task of allTasks) {
      byStatus[task.status] = (byStatus[task.status] || 0) + 1;
    }

    // By department
    const byDepartment: Record<string, number> = {};
    for (const task of allTasks) {
      byDepartment[task.department] = (byDepartment[task.department] || 0) + 1;
    }

    // By priority
    const byPriority: Record<string, number> = {};
    for (const task of allTasks) {
      byPriority[task.priority] = (byPriority[task.priority] || 0) + 1;
    }

    // Average duration
    const durations = completedTasks
      .filter(t => t.actualDuration)
      .map(t => t.actualDuration!);
    const averageDuration = durations.length > 0
      ? durations.reduce((a, b) => a + b, 0) / durations.length
      : 0;

    // Longest running task
    const inProgressTasks = allTasks.filter(t => t.status === 'in-progress' && t.startTime);
    const longestRunning = inProgressTasks.length > 0
      ? inProgressTasks.reduce((longest, task) => {
          const duration = Date.now() - (task.startTime?.getTime() || 0);
          const longestDuration = Date.now() - (longest.startTime?.getTime() || 0);
          return duration > longestDuration ? task : longest;
        })
      : undefined;

    // Recently completed
    const recentlyCompleted = completedTasks
      .sort((a, b) => (b.endTime?.getTime() || 0) - (a.endTime?.getTime() || 0))
      .slice(0, 5);

    // Blocked tasks
    const blocked = allTasks.filter(t => t.status === 'blocked');

    return {
      byStatus,
      byDepartment,
      byPriority,
      averageDuration,
      longestRunning,
      recentlyCompleted,
      blocked
    };
  }

  /**
   * Get agent statistics
   */
  private getAgentStats(): AgentStats {
    const allAgents = this.taskManager.getAllAgents();
    const availableAgents = this.taskManager.getAvailableAgents();

    // By department
    const byDepartment: Record<string, { total: number; busy: number }> = {};
    for (const agent of allAgents) {
      if (!byDepartment[agent.department]) {
        byDepartment[agent.department] = { total: 0, busy: 0 };
      }
      byDepartment[agent.department].total++;
      if (agent.currentLoad > 0) {
        byDepartment[agent.department].busy++;
      }
    }

    // Top performers
    const topPerformers = allAgents
      .filter(a => a.performance)
      .map(agent => ({
        agent,
        score: this.calculatePerformanceScore(agent)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Utilization rate
    const totalCapacity = allAgents.reduce((sum, a) => sum + a.capacity, 0);
    const totalLoad = allAgents.reduce((sum, a) => sum + a.currentLoad, 0);
    const utilizationRate = totalCapacity > 0 ? (totalLoad / totalCapacity) * 100 : 0;

    // Average load per agent
    const averageLoadPerAgent = allAgents.length > 0 ? totalLoad / allAgents.length : 0;

    return {
      total: allAgents.length,
      available: availableAgents.length,
      busy: allAgents.length - availableAgents.length,
      byDepartment,
      topPerformers,
      utilizationRate,
      averageLoadPerAgent
    };
  }

  /**
   * Calculate performance score for an agent
   */
  private calculatePerformanceScore(agent: Agent): number {
    if (!agent.performance) return 0;

    let score = 0;

    // Tasks completed (weight: 40%)
    score += agent.performance.tasksCompleted * 0.4;

    // Success rate (weight: 30%)
    score += agent.performance.successRate * 0.3;

    // Speed bonus - inverse of average duration (weight: 20%)
    if (agent.performance.averageDuration > 0) {
      score += (100 / agent.performance.averageDuration) * 0.2;
    }

    // Specialty expertise (weight: 10%)
    const specialtyCount = Object.keys(agent.performance.specialtyScore).length;
    score += specialtyCount * 0.1;

    return score;
  }

  /**
   * Get communication statistics
   */
  private getCommunicationStats(): CommunicationStats {
    const commStats = this.communicator.getStats();
    const broadcasts = this.communicator.getRecentBroadcasts(5);

    // Calculate messages per hour
    const hoursSinceStart = (Date.now() - this.startTime.getTime()) / (1000 * 60 * 60);
    const messagesPerHour = hoursSinceStart > 0 ? commStats.totalMessages / hoursSinceStart : 0;

    return {
      totalMessages: commStats.totalMessages,
      messagesPerHour,
      activeConversations: 0, // Would need conversation tracking
      pendingHandoffs: commStats.pendingHandoffs,
      recentBroadcasts: broadcasts.map(b => ({
        sender: b.sender,
        message: b.message,
        time: b.timestamp
      }))
    };
  }

  /**
   * Add timeline event
   */
  addTimelineEvent(
    type: TimelineEvent['type'],
    description: string,
    agent?: string,
    taskId?: string,
    metadata?: any
  ): void {
    const event: TimelineEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      type,
      description,
      agent,
      taskId,
      metadata
    };

    this.timeline.push(event);

    // Keep only last 100 events
    if (this.timeline.length > 100) {
      this.timeline = this.timeline.slice(-100);
    }
  }

  /**
   * Get recent timeline events
   */
  getRecentTimeline(count: number = 20): TimelineEvent[] {
    return this.timeline.slice(-count).reverse();
  }

  /**
   * Add alert
   */
  addAlert(
    severity: Alert['severity'],
    message: string,
    taskId?: string,
    agentName?: string
  ): string {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      severity,
      message,
      timestamp: new Date(),
      resolved: false,
      taskId,
      agentName
    };

    this.alerts.push(alert);

    // Auto-resolve info alerts after 5 minutes
    if (severity === 'info') {
      setTimeout(() => this.resolveAlert(alert.id), 5 * 60 * 1000);
    }

    return alert.id;
  }

  /**
   * Resolve alert
   */
  resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    if (!alert) return false;

    alert.resolved = true;
    return true;
  }

  /**
   * Get active alerts
   */
  getActiveAlerts(): Alert[] {
    return this.alerts.filter(a => !a.resolved);
  }

  /**
   * Check for blocked tasks
   */
  private checkForBlockedTasks(): void {
    const blockedTasks = this.taskManager.getTasksByStatus('blocked');

    for (const task of blockedTasks) {
      // Check if already alerted
      const existingAlert = this.alerts.find(
        a => !a.resolved && a.taskId === task.id && a.severity === 'warning'
      );

      if (!existingAlert) {
        this.addAlert(
          'warning',
          `Task "${task.description}" is blocked`,
          task.id,
          task.assignedAgent
        );
      }
    }
  }

  /**
   * Check for slow tasks
   */
  private checkForSlowTasks(): void {
    const inProgressTasks = this.taskManager.getTasksByStatus('in-progress');

    for (const task of inProgressTasks) {
      if (!task.startTime || !task.estimatedDuration) continue;

      const elapsed = (Date.now() - task.startTime.getTime()) / (1000 * 60);
      const threshold = task.estimatedDuration * 1.5; // 50% over estimate

      if (elapsed > threshold) {
        const existingAlert = this.alerts.find(
          a => !a.resolved && a.taskId === task.id && a.message.includes('taking longer')
        );

        if (!existingAlert) {
          this.addAlert(
            'info',
            `Task "${task.description}" is taking longer than expected`,
            task.id,
            task.assignedAgent
          );
        }
      }
    }
  }

  /**
   * Check agent utilization
   */
  private checkAgentUtilization(): void {
    const stats = this.getAgentStats();

    // Alert if utilization is too high
    if (stats.utilizationRate > 90) {
      const existingAlert = this.alerts.find(
        a => !a.resolved && a.message.includes('Agent utilization')
      );

      if (!existingAlert) {
        this.addAlert(
          'warning',
          `Agent utilization is high (${stats.utilizationRate.toFixed(1)}%). Consider redistributing tasks.`
        );
      }
    }

    // Alert if utilization is too low
    if (stats.utilizationRate < 20 && this.taskManager.getAllTasks().length > 0) {
      const existingAlert = this.alerts.find(
        a => !a.resolved && a.message.includes('Agent utilization') && a.message.includes('low')
      );

      if (!existingAlert) {
        this.addAlert(
          'info',
          `Agent utilization is low (${stats.utilizationRate.toFixed(1)}%). Agents are underutilized.`
        );
      }
    }
  }

  /**
   * Generate text-based dashboard output
   */
  generateTextDashboard(): string {
    const data = this.getDashboardData();
    const lines: string[] = [];

    lines.push('╔═══════════════════════════════════════════════════════════╗');
    lines.push('║          AGENT ORCHESTRATOR DASHBOARD                     ║');
    lines.push('╠═══════════════════════════════════════════════════════════╣');
    lines.push('');

    // Overview
    lines.push('📊 OVERVIEW');
    lines.push(`   Progress: ${data.overview.overallProgress.toFixed(1)}%`);
    lines.push(`   Tasks: ${data.overview.completedTasks}/${data.overview.totalTasks} completed`);
    lines.push(`   Projects: ${data.overview.activeProjects} active, ${data.overview.completedProjects} completed`);
    lines.push(`   Velocity: ${data.overview.currentVelocity.toFixed(2)} tasks/hour`);
    if (data.overview.estimatedCompletion) {
      lines.push(`   ETA: ${data.overview.estimatedCompletion.toLocaleString()}`);
    }
    lines.push('');

    // Agents
    lines.push('👥 AGENTS');
    lines.push(`   Available: ${data.agents.available}/${data.agents.total}`);
    lines.push(`   Utilization: ${data.agents.utilizationRate.toFixed(1)}%`);
    lines.push(`   Top Performers:`);
    for (const { agent, score } of data.agents.topPerformers.slice(0, 3)) {
      lines.push(`      • ${agent.name} (score: ${score.toFixed(1)})`);
    }
    lines.push('');

    // Tasks by status
    lines.push('📋 TASKS BY STATUS');
    for (const [status, count] of Object.entries(data.tasks.byStatus)) {
      if (count > 0) {
        lines.push(`   ${status}: ${count}`);
      }
    }
    lines.push('');

    // Alerts
    if (data.alerts.length > 0) {
      lines.push('⚠️  ACTIVE ALERTS');
      for (const alert of data.alerts.slice(0, 5)) {
        const icon = {
          critical: '🔴',
          error: '❌',
          warning: '⚠️',
          info: 'ℹ️'
        }[alert.severity];
        lines.push(`   ${icon} ${alert.message}`);
      }
      lines.push('');
    }

    // Recent activity
    if (data.timeline.length > 0) {
      lines.push('🕐 RECENT ACTIVITY');
      for (const event of data.timeline.slice(0, 5)) {
        const time = event.timestamp.toLocaleTimeString();
        lines.push(`   [${time}] ${event.description}`);
      }
      lines.push('');
    }

    lines.push('╚═══════════════════════════════════════════════════════════╝');

    return lines.join('\n');
  }
}
