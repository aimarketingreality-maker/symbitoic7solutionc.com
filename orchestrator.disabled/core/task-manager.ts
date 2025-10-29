/**
 * Task Manager - Handles task queue, distribution, and dependency resolution
 */

export interface Task {
  id: string;
  type: TaskType;
  description: string;
  priority: Priority;
  department: Department;
  requiredExpertise: string[];
  assignedAgent?: string;
  status: TaskStatus;
  dependencies: string[]; // Task IDs this task depends on
  estimatedDuration?: number; // in minutes
  actualDuration?: number;
  startTime?: Date;
  endTime?: Date;
  result?: any;
  error?: string;
  metadata?: Record<string, any>;
}

export type TaskType =
  | 'feature'
  | 'bug-fix'
  | 'refactor'
  | 'research'
  | 'design'
  | 'test'
  | 'deployment'
  | 'content'
  | 'analysis';

export type Priority = 'critical' | 'high' | 'medium' | 'low';

export type Department =
  | 'engineering'
  | 'design'
  | 'product'
  | 'marketing'
  | 'project-management'
  | 'studio-operations'
  | 'testing'
  | 'bonus';

export type TaskStatus =
  | 'pending'
  | 'queued'
  | 'ready'
  | 'assigned'
  | 'in-progress'
  | 'blocked'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface Agent {
  name: string;
  department: Department;
  expertise: string[];
  tools: string[];
  capacity: number;
  currentLoad: number;
  availableSince?: Date;
  performance?: AgentPerformance;
}

export interface AgentPerformance {
  tasksCompleted: number;
  averageDuration: number;
  successRate: number;
  specialtyScore: Record<string, number>;
}

export class TaskManager {
  private tasks: Map<string, Task> = new Map();
  private agents: Map<string, Agent> = new Map();
  private taskQueue: Task[] = [];
  private dependencyGraph: Map<string, Set<string>> = new Map();

  constructor(agentsConfig: any) {
    this.loadAgents(agentsConfig);
  }

  /**
   * Load agents from configuration
   */
  private loadAgents(config: any): void {
    for (const [deptName, deptData] of Object.entries(config.departments)) {
      const department = deptName as Department;
      const agents = (deptData as any).agents;

      for (const agentConfig of agents) {
        const agent: Agent = {
          name: agentConfig.name,
          department,
          expertise: agentConfig.expertise,
          tools: agentConfig.tools,
          capacity: agentConfig.capacity,
          currentLoad: 0,
          performance: {
            tasksCompleted: 0,
            averageDuration: 0,
            successRate: 100,
            specialtyScore: {}
          }
        };

        this.agents.set(agent.name, agent);
      }
    }
  }

  /**
   * Add a new task to the queue
   */
  addTask(task: Omit<Task, 'id' | 'status'>): string {
    const id = this.generateTaskId();
    const fullTask: Task = {
      ...task,
      id,
      status: 'pending'
    };

    this.tasks.set(id, fullTask);
    this.updateDependencyGraph(fullTask);
    this.taskQueue.push(fullTask);
    this.sortTaskQueue();

    return id;
  }

  /**
   * Generate unique task ID
   */
  private generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Update dependency graph for task ordering
   */
  private updateDependencyGraph(task: Task): void {
    if (!this.dependencyGraph.has(task.id)) {
      this.dependencyGraph.set(task.id, new Set());
    }

    for (const depId of task.dependencies) {
      if (!this.dependencyGraph.has(depId)) {
        this.dependencyGraph.set(depId, new Set());
      }
      this.dependencyGraph.get(depId)!.add(task.id);
    }
  }

  /**
   * Sort task queue by priority and dependencies
   */
  private sortTaskQueue(): void {
    const priorityWeight = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1
    };

    this.taskQueue.sort((a, b) => {
      // First by dependency readiness
      const aReady = this.areTaskDependenciesMet(a);
      const bReady = this.areTaskDependenciesMet(b);

      if (aReady !== bReady) {
        return aReady ? -1 : 1;
      }

      // Then by priority
      const priorityDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      // Then by estimated duration (shorter first for quick wins)
      if (a.estimatedDuration && b.estimatedDuration) {
        return a.estimatedDuration - b.estimatedDuration;
      }

      return 0;
    });
  }

  /**
   * Check if all task dependencies are completed
   */
  areTaskDependenciesMet(task: Task): boolean {
    if (task.dependencies.length === 0) {
      return true;
    }

    return task.dependencies.every(depId => {
      const depTask = this.tasks.get(depId);
      return depTask && depTask.status === 'completed';
    });
  }

  /**
   * Find the best agent for a task based on expertise and availability
   */
  findBestAgent(task: Task): Agent | null {
    const eligibleAgents = Array.from(this.agents.values()).filter(agent => {
      // Check if agent is from the right department
      if (agent.department !== task.department) {
        return false;
      }

      // Check if agent has required expertise
      const hasExpertise = task.requiredExpertise.some(expertise =>
        agent.expertise.includes(expertise)
      );

      // Check if agent has capacity
      const hasCapacity = agent.currentLoad < agent.capacity;

      return hasExpertise && hasCapacity;
    });

    if (eligibleAgents.length === 0) {
      return null;
    }

    // Score agents based on expertise match and performance
    const scoredAgents = eligibleAgents.map(agent => {
      let score = 0;

      // Expertise match score
      const matchingExpertise = task.requiredExpertise.filter(exp =>
        agent.expertise.includes(exp)
      );
      score += matchingExpertise.length * 10;

      // Availability score (prefer less loaded agents)
      score += (agent.capacity - agent.currentLoad) * 5;

      // Performance score
      if (agent.performance) {
        score += agent.performance.successRate / 10;

        // Specialty score for this type of work
        for (const exp of task.requiredExpertise) {
          if (agent.performance.specialtyScore[exp]) {
            score += agent.performance.specialtyScore[exp];
          }
        }
      }

      return { agent, score };
    });

    // Sort by score and return best agent
    scoredAgents.sort((a, b) => b.score - a.score);
    return scoredAgents[0].agent;
  }

  /**
   * Assign task to an agent
   */
  assignTask(taskId: string, agentName: string): boolean {
    const task = this.tasks.get(taskId);
    const agent = this.agents.get(agentName);

    if (!task || !agent) {
      return false;
    }

    if (!this.areTaskDependenciesMet(task)) {
      console.warn(`Cannot assign task ${taskId} - dependencies not met`);
      return false;
    }

    task.assignedAgent = agentName;
    task.status = 'assigned';
    agent.currentLoad++;

    // Remove from queue
    this.taskQueue = this.taskQueue.filter(t => t.id !== taskId);

    return true;
  }

  /**
   * Get all ready tasks that can be executed in parallel
   */
  getReadyTasks(maxTasks: number = 5): Task[] {
    const readyTasks: Task[] = [];

    for (const task of this.taskQueue) {
      if (readyTasks.length >= maxTasks) {
        break;
      }

      if (task.status === 'pending' && this.areTaskDependenciesMet(task)) {
        const agent = this.findBestAgent(task);
        if (agent) {
          task.status = 'ready';
          readyTasks.push(task);
        }
      }
    }

    return readyTasks;
  }

  /**
   * Mark task as started
   */
  startTask(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = 'in-progress';
      task.startTime = new Date();
    }
  }

  /**
   * Mark task as completed
   */
  completeTask(taskId: string, result?: any): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.status = 'completed';
    task.endTime = new Date();
    task.result = result;

    if (task.startTime && task.endTime) {
      task.actualDuration = (task.endTime.getTime() - task.startTime.getTime()) / 1000 / 60;
    }

    // Update agent
    if (task.assignedAgent) {
      const agent = this.agents.get(task.assignedAgent);
      if (agent) {
        agent.currentLoad--;
        agent.availableSince = new Date();

        if (agent.performance) {
          agent.performance.tasksCompleted++;

          // Update specialty scores
          for (const expertise of task.requiredExpertise) {
            if (!agent.performance.specialtyScore[expertise]) {
              agent.performance.specialtyScore[expertise] = 0;
            }
            agent.performance.specialtyScore[expertise] += 1;
          }
        }
      }
    }

    // Check if any blocked tasks can now proceed
    this.checkBlockedTasks(taskId);
  }

  /**
   * Mark task as failed
   */
  failTask(taskId: string, error: string): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.status = 'failed';
    task.endTime = new Date();
    task.error = error;

    // Update agent
    if (task.assignedAgent) {
      const agent = this.agents.get(task.assignedAgent);
      if (agent) {
        agent.currentLoad--;
        agent.availableSince = new Date();

        if (agent.performance) {
          const totalTasks = agent.performance.tasksCompleted + 1;
          agent.performance.successRate =
            (agent.performance.successRate * agent.performance.tasksCompleted) / totalTasks;
        }
      }
    }
  }

  /**
   * Check if any tasks blocked by this task can now proceed
   */
  private checkBlockedTasks(completedTaskId: string): void {
    const dependentTaskIds = this.dependencyGraph.get(completedTaskId);
    if (!dependentTaskIds) return;

    for (const taskId of dependentTaskIds) {
      const task = this.tasks.get(taskId);
      if (task && task.status === 'blocked' && this.areTaskDependenciesMet(task)) {
        task.status = 'pending';
        this.taskQueue.push(task);
        this.sortTaskQueue();
      }
    }
  }

  /**
   * Get task by ID
   */
  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  /**
   * Get all tasks
   */
  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Get tasks by status
   */
  getTasksByStatus(status: TaskStatus): Task[] {
    return Array.from(this.tasks.values()).filter(t => t.status === status);
  }

  /**
   * Get tasks by department
   */
  getTasksByDepartment(department: Department): Task[] {
    return Array.from(this.tasks.values()).filter(t => t.department === department);
  }

  /**
   * Get agent by name
   */
  getAgent(name: string): Agent | undefined {
    return this.agents.get(name);
  }

  /**
   * Get all agents
   */
  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  /**
   * Get available agents
   */
  getAvailableAgents(): Agent[] {
    return Array.from(this.agents.values()).filter(a => a.currentLoad < a.capacity);
  }

  /**
   * Get queue status
   */
  getQueueStatus(): {
    total: number;
    pending: number;
    ready: number;
    inProgress: number;
    completed: number;
    failed: number;
  } {
    const tasks = this.getAllTasks();
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      ready: tasks.filter(t => t.status === 'ready').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length
    };
  }
}
