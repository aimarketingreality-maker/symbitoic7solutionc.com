/**
 * Orchestrator - Main coordinator for parallel agent execution
 */

import { TaskManager, Task, TaskStatus, Department, Priority, Agent } from './task-manager';

export interface OrchestratorConfig {
  maxParallelTasks: number;
  taskTimeout: number;
  retryAttempts: number;
  autoCoachActivation: boolean;
}

export interface ExecutionPlan {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  parallelGroups: Task[][];
  estimatedDuration: number;
  startTime?: Date;
  endTime?: Date;
  status: 'planning' | 'executing' | 'completed' | 'failed';
}

export interface AgentExecution {
  taskId: string;
  agentName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime?: Date;
  endTime?: Date;
  output?: any;
  error?: string;
}

export class Orchestrator {
  private taskManager: TaskManager;
  private config: OrchestratorConfig;
  private activeExecutions: Map<string, AgentExecution> = new Map();
  private executionPlans: Map<string, ExecutionPlan> = new Map();
  private coachActive: boolean = false;

  constructor(agentsConfig: any, config: OrchestratorConfig) {
    this.taskManager = new TaskManager(agentsConfig);
    this.config = config;
  }

  /**
   * Decompose a high-level project goal into tasks
   */
  decomposeProject(projectGoal: string, context?: any): Task[] {
    // This would typically use AI to intelligently break down the project
    // For now, we'll provide the structure for manual task creation
    const tasks: Task[] = [];

    // Example decomposition patterns
    const patterns = {
      'new-feature': [
        { type: 'research' as const, department: 'product' as const, expertise: ['market', 'trends'] },
        { type: 'design' as const, department: 'design' as const, expertise: ['ui', 'ux'] },
        { type: 'feature' as const, department: 'engineering' as const, expertise: ['frontend', 'backend'] },
        { type: 'test' as const, department: 'testing' as const, expertise: ['testing', 'qa'] },
        { type: 'content' as const, department: 'marketing' as const, expertise: ['content', 'messaging'] },
        { type: 'deployment' as const, department: 'engineering' as const, expertise: ['devops', 'deployment'] }
      ],
      'bug-fix': [
        { type: 'analysis' as const, department: 'engineering' as const, expertise: ['debugging'] },
        { type: 'bug-fix' as const, department: 'engineering' as const, expertise: ['frontend', 'backend'] },
        { type: 'test' as const, department: 'testing' as const, expertise: ['testing'] }
      ],
      'mvp': [
        { type: 'research' as const, department: 'product' as const, expertise: ['market', 'validation'] },
        { type: 'design' as const, department: 'design' as const, expertise: ['ui', 'ux'] },
        { type: 'feature' as const, department: 'engineering' as const, expertise: ['rapid-prototyper', 'mvp'] },
        { type: 'test' as const, department: 'testing' as const, expertise: ['testing'] },
        { type: 'deployment' as const, department: 'engineering' as const, expertise: ['deployment'] }
      ]
    };

    return tasks;
  }

  /**
   * Create an execution plan from a list of tasks
   */
  createExecutionPlan(name: string, description: string, tasks: Task[]): string {
    const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Add all tasks to task manager
    const taskIds: string[] = [];
    for (const task of tasks) {
      const id = this.taskManager.addTask(task);
      taskIds.push(id);
    }

    // Organize tasks into parallel groups based on dependencies
    const parallelGroups = this.organizeParallelGroups(
      taskIds.map(id => this.taskManager.getTask(id)!).filter(t => t !== undefined)
    );

    // Calculate estimated duration
    const estimatedDuration = this.calculatePlanDuration(parallelGroups);

    const plan: ExecutionPlan = {
      id: planId,
      name,
      description,
      tasks: taskIds.map(id => this.taskManager.getTask(id)!).filter(t => t !== undefined),
      parallelGroups,
      estimatedDuration,
      status: 'planning'
    };

    this.executionPlans.set(planId, plan);

    return planId;
  }

  /**
   * Organize tasks into groups that can be executed in parallel
   */
  private organizeParallelGroups(tasks: Task[]): Task[][] {
    const groups: Task[][] = [];
    const processed = new Set<string>();
    const taskMap = new Map(tasks.map(t => [t.id, t]));

    // Build groups level by level based on dependencies
    let currentLevel: Task[] = [];

    // Find tasks with no dependencies for first group
    for (const task of tasks) {
      if (task.dependencies.length === 0) {
        currentLevel.push(task);
        processed.add(task.id);
      }
    }

    while (currentLevel.length > 0) {
      groups.push([...currentLevel]);
      const nextLevel: Task[] = [];

      // Find tasks whose dependencies are all in processed set
      for (const task of tasks) {
        if (processed.has(task.id)) continue;

        const allDependenciesMet = task.dependencies.every(depId => processed.has(depId));

        if (allDependenciesMet) {
          nextLevel.push(task);
          processed.add(task.id);
        }
      }

      currentLevel = nextLevel;
    }

    return groups;
  }

  /**
   * Calculate estimated duration for execution plan
   */
  private calculatePlanDuration(parallelGroups: Task[][]): number {
    let totalDuration = 0;

    for (const group of parallelGroups) {
      // Duration of a parallel group is the longest task in that group
      const groupDuration = Math.max(
        ...group.map(task => task.estimatedDuration || 30)
      );
      totalDuration += groupDuration;
    }

    return totalDuration;
  }

  /**
   * Execute an execution plan
   */
  async executeplan(planId: string): Promise<void> {
    const plan = this.executionPlans.get(planId);
    if (!plan) {
      throw new Error(`Execution plan ${planId} not found`);
    }

    plan.status = 'executing';
    plan.startTime = new Date();

    // Activate coach if configured
    if (this.config.autoCoachActivation && plan.tasks.length > 5) {
      await this.activateCoach(plan);
    }

    try {
      // Execute each parallel group sequentially
      for (const group of plan.parallelGroups) {
        await this.executeParallelGroup(group);
      }

      plan.status = 'completed';
      plan.endTime = new Date();
    } catch (error) {
      plan.status = 'failed';
      plan.endTime = new Date();
      throw error;
    }
  }

  /**
   * Execute a group of tasks in parallel
   */
  private async executeParallelGroup(tasks: Task[]): Promise<void> {
    const executions: Promise<void>[] = [];

    for (const task of tasks) {
      // Find best agent for task
      const agent = this.taskManager.findBestAgent(task);
      if (!agent) {
        console.warn(`No available agent for task ${task.id}`);
        continue;
      }

      // Assign and execute task
      this.taskManager.assignTask(task.id, agent.name);
      executions.push(this.executeTask(task, agent));
    }

    // Wait for all parallel executions to complete
    await Promise.allSettled(executions);
  }

  /**
   * Execute a single task with an agent
   */
  private async executeTask(task: Task, agent: Agent): Promise<void> {
    const execution: AgentExecution = {
      taskId: task.id,
      agentName: agent.name,
      status: 'running',
      startTime: new Date()
    };

    this.activeExecutions.set(task.id, execution);
    this.taskManager.startTask(task.id);

    try {
      // This is where we would invoke the actual agent
      // For now, we'll simulate with a placeholder
      const result = await this.invokeAgent(agent, task);

      execution.status = 'completed';
      execution.endTime = new Date();
      execution.output = result;

      this.taskManager.completeTask(task.id, result);
    } catch (error) {
      execution.status = 'failed';
      execution.endTime = new Date();
      execution.error = error instanceof Error ? error.message : String(error);

      this.taskManager.failTask(task.id, execution.error);

      // Retry logic if configured
      if (this.config.retryAttempts > 0) {
        console.log(`Retrying task ${task.id}...`);
        // Implement retry logic here
      }
    } finally {
      this.activeExecutions.delete(task.id);
    }
  }

  /**
   * Invoke an agent to execute a task
   * This would integrate with Claude Code's Task tool
   */
  private async invokeAgent(agent: Agent, task: Task): Promise<any> {
    // Placeholder for actual agent invocation
    // In practice, this would use the Task tool to invoke sub-agents
    console.log(`Invoking ${agent.name} for task ${task.id}: ${task.description}`);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, agent: agent.name, task: task.id });
      }, 1000);
    });
  }

  /**
   * Activate studio coach for complex projects
   */
  private async activateCoach(plan: ExecutionPlan): Promise<void> {
    if (this.coachActive) return;

    this.coachActive = true;
    console.log('🏆 Studio Coach activated for complex project coordination!');

    // Coach would provide motivation and coordination
    // This would use the Task tool to invoke the studio-coach agent
  }

  /**
   * Get real-time execution status
   */
  getExecutionStatus(planId: string): {
    plan: ExecutionPlan;
    progress: number;
    activeExecutions: AgentExecution[];
    queueStatus: any;
  } | null {
    const plan = this.executionPlans.get(planId);
    if (!plan) return null;

    const completed = plan.tasks.filter(t => t.status === 'completed').length;
    const progress = (completed / plan.tasks.length) * 100;

    const activeExecutions = Array.from(this.activeExecutions.values());
    const queueStatus = this.taskManager.getQueueStatus();

    return {
      plan,
      progress,
      activeExecutions,
      queueStatus
    };
  }

  /**
   * Get all execution plans
   */
  getAllPlans(): ExecutionPlan[] {
    return Array.from(this.executionPlans.values());
  }

  /**
   * Get task manager for direct access
   */
  getTaskManager(): TaskManager {
    return this.taskManager;
  }

  /**
   * Generate status report
   */
  generateStatusReport(): {
    totalPlans: number;
    activePlans: number;
    completedPlans: number;
    totalTasks: number;
    completedTasks: number;
    activeTasks: number;
    availableAgents: number;
    busyAgents: number;
  } {
    const plans = this.getAllPlans();
    const queueStatus = this.taskManager.getQueueStatus();
    const allAgents = this.taskManager.getAllAgents();
    const availableAgents = this.taskManager.getAvailableAgents();

    return {
      totalPlans: plans.length,
      activePlans: plans.filter(p => p.status === 'executing').length,
      completedPlans: plans.filter(p => p.status === 'completed').length,
      totalTasks: queueStatus.total,
      completedTasks: queueStatus.completed,
      activeTasks: queueStatus.inProgress,
      availableAgents: availableAgents.length,
      busyAgents: allAgents.length - availableAgents.length
    };
  }
}
