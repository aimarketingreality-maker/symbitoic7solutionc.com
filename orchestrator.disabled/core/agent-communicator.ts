/**
 * Agent Communicator - Handles inter-agent communication and coordination
 */

export interface Message {
  id: string;
  from: string;
  to: string | 'broadcast';
  type: MessageType;
  content: any;
  timestamp: Date;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  metadata?: Record<string, any>;
}

export type MessageType =
  | 'task-assignment'
  | 'task-update'
  | 'task-complete'
  | 'task-blocked'
  | 'request-help'
  | 'provide-context'
  | 'handoff'
  | 'broadcast'
  | 'status-update'
  | 'coordination-request'
  | 'error-notification';

export interface Handoff {
  id: string;
  fromAgent: string;
  toAgent: string;
  taskId: string;
  context: any;
  reason: string;
  timestamp: Date;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface BroadcastMessage {
  id: string;
  sender: string;
  message: string;
  type: 'announcement' | 'alert' | 'celebration' | 'retrospective';
  timestamp: Date;
}

export class AgentCommunicator {
  private messages: Map<string, Message> = new Map();
  private handoffs: Map<string, Handoff> = new Map();
  private broadcasts: BroadcastMessage[] = [];
  private agentInboxes: Map<string, Message[]> = new Map();
  private messageListeners: Map<string, ((msg: Message) => void)[]> = new Map();

  /**
   * Send a message from one agent to another
   */
  sendMessage(from: string, to: string, type: MessageType, content: any, priority: Message['priority'] = 'normal'): string {
    const message: Message = {
      id: this.generateMessageId(),
      from,
      to,
      type,
      content,
      timestamp: new Date(),
      priority
    };

    this.messages.set(message.id, message);

    // Add to recipient's inbox
    if (to !== 'broadcast') {
      if (!this.agentInboxes.has(to)) {
        this.agentInboxes.set(to, []);
      }
      this.agentInboxes.get(to)!.push(message);

      // Notify listeners
      this.notifyListeners(to, message);
    } else {
      // Broadcast to all agents
      this.broadcastMessage(from, content, 'announcement');
    }

    return message.id;
  }

  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Broadcast a message to all agents
   */
  broadcastMessage(sender: string, message: string, type: BroadcastMessage['type']): string {
    const broadcast: BroadcastMessage = {
      id: this.generateMessageId(),
      sender,
      message,
      type,
      timestamp: new Date()
    };

    this.broadcasts.push(broadcast);

    // Send to all agent inboxes
    for (const [agentName, inbox] of this.agentInboxes.entries()) {
      if (agentName !== sender) {
        const msg: Message = {
          id: broadcast.id,
          from: sender,
          to: 'broadcast',
          type: 'broadcast',
          content: message,
          timestamp: broadcast.timestamp,
          priority: 'normal'
        };
        inbox.push(msg);
        this.notifyListeners(agentName, msg);
      }
    }

    return broadcast.id;
  }

  /**
   * Request help from another agent
   */
  requestHelp(from: string, to: string, reason: string, context: any): string {
    return this.sendMessage(from, to, 'request-help', {
      reason,
      context
    }, 'high');
  }

  /**
   * Initiate a task handoff between agents
   */
  initiateHandoff(fromAgent: string, toAgent: string, taskId: string, context: any, reason: string): string {
    const handoff: Handoff = {
      id: this.generateMessageId(),
      fromAgent,
      toAgent,
      taskId,
      context,
      reason,
      timestamp: new Date(),
      status: 'pending'
    };

    this.handoffs.set(handoff.id, handoff);

    // Send handoff message
    this.sendMessage(fromAgent, toAgent, 'handoff', {
      handoffId: handoff.id,
      taskId,
      context,
      reason
    }, 'high');

    return handoff.id;
  }

  /**
   * Accept a handoff
   */
  acceptHandoff(handoffId: string): boolean {
    const handoff = this.handoffs.get(handoffId);
    if (!handoff) return false;

    handoff.status = 'accepted';

    // Notify original agent
    this.sendMessage(handoff.toAgent, handoff.fromAgent, 'task-update', {
      handoffId,
      status: 'accepted',
      message: `Handoff accepted for task ${handoff.taskId}`
    }, 'high');

    return true;
  }

  /**
   * Reject a handoff
   */
  rejectHandoff(handoffId: string, reason: string): boolean {
    const handoff = this.handoffs.get(handoffId);
    if (!handoff) return false;

    handoff.status = 'rejected';

    // Notify original agent
    this.sendMessage(handoff.toAgent, handoff.fromAgent, 'task-update', {
      handoffId,
      status: 'rejected',
      reason
    }, 'urgent');

    return true;
  }

  /**
   * Get messages for an agent
   */
  getMessages(agentName: string, unreadOnly: boolean = false): Message[] {
    const inbox = this.agentInboxes.get(agentName) || [];

    if (unreadOnly) {
      // In a full implementation, we'd track read status
      return inbox;
    }

    return inbox;
  }

  /**
   * Get message by ID
   */
  getMessage(messageId: string): Message | undefined {
    return this.messages.get(messageId);
  }

  /**
   * Mark messages as read
   */
  markAsRead(agentName: string, messageIds: string[]): void {
    // In a full implementation, we'd mark these as read
    // For now, we'll just remove them from the inbox
    const inbox = this.agentInboxes.get(agentName);
    if (!inbox) return;

    this.agentInboxes.set(
      agentName,
      inbox.filter(msg => !messageIds.includes(msg.id))
    );
  }

  /**
   * Register a listener for agent messages
   */
  registerListener(agentName: string, callback: (msg: Message) => void): void {
    if (!this.messageListeners.has(agentName)) {
      this.messageListeners.set(agentName, []);
    }
    this.messageListeners.get(agentName)!.push(callback);
  }

  /**
   * Notify listeners of new message
   */
  private notifyListeners(agentName: string, message: Message): void {
    const listeners = this.messageListeners.get(agentName);
    if (!listeners) return;

    for (const callback of listeners) {
      try {
        callback(message);
      } catch (error) {
        console.error(`Error in message listener for ${agentName}:`, error);
      }
    }
  }

  /**
   * Send coordination request between multiple agents
   */
  requestCoordination(from: string, agents: string[], taskIds: string[], message: string): string[] {
    const messageIds: string[] = [];

    for (const agent of agents) {
      const id = this.sendMessage(from, agent, 'coordination-request', {
        taskIds,
        message,
        requiredAgents: agents
      }, 'high');
      messageIds.push(id);
    }

    return messageIds;
  }

  /**
   * Send status update
   */
  sendStatusUpdate(from: string, taskId: string, status: string, details?: any): string {
    return this.sendMessage(from, 'broadcast', 'status-update', {
      taskId,
      status,
      details
    }, 'normal');
  }

  /**
   * Report task completion
   */
  reportCompletion(from: string, taskId: string, result: any): string {
    return this.sendMessage(from, 'broadcast', 'task-complete', {
      taskId,
      result,
      completedAt: new Date()
    }, 'normal');
  }

  /**
   * Report task blocked
   */
  reportBlocked(from: string, taskId: string, blocker: string, requestHelp: boolean = false): string {
    const content = {
      taskId,
      blocker,
      blockedAt: new Date(),
      helpRequested: requestHelp
    };

    if (requestHelp) {
      // Also send to studio-producer for resolution
      this.sendMessage(from, 'studio-producer', 'task-blocked', content, 'urgent');
    }

    return this.sendMessage(from, 'broadcast', 'task-blocked', content, 'high');
  }

  /**
   * Send error notification
   */
  reportError(from: string, taskId: string, error: string, critical: boolean = false): string {
    return this.sendMessage(from, 'broadcast', 'error-notification', {
      taskId,
      error,
      critical,
      timestamp: new Date()
    }, critical ? 'urgent' : 'high');
  }

  /**
   * Get all broadcasts
   */
  getAllBroadcasts(): BroadcastMessage[] {
    return this.broadcasts;
  }

  /**
   * Get recent broadcasts
   */
  getRecentBroadcasts(count: number = 10): BroadcastMessage[] {
    return this.broadcasts.slice(-count);
  }

  /**
   * Get handoff by ID
   */
  getHandoff(handoffId: string): Handoff | undefined {
    return this.handoffs.get(handoffId);
  }

  /**
   * Get all handoffs
   */
  getAllHandoffs(): Handoff[] {
    return Array.from(this.handoffs.values());
  }

  /**
   * Get pending handoffs for an agent
   */
  getPendingHandoffs(agentName: string): Handoff[] {
    return Array.from(this.handoffs.values()).filter(
      h => h.toAgent === agentName && h.status === 'pending'
    );
  }

  /**
   * Get communication stats
   */
  getStats(): {
    totalMessages: number;
    totalBroadcasts: number;
    totalHandoffs: number;
    pendingHandoffs: number;
    messagesByType: Record<MessageType, number>;
    messagesByPriority: Record<Message['priority'], number>;
  } {
    const messagesByType: Record<MessageType, number> = {} as any;
    const messagesByPriority: Record<Message['priority'], number> = {} as any;

    for (const message of this.messages.values()) {
      messagesByType[message.type] = (messagesByType[message.type] || 0) + 1;
      messagesByPriority[message.priority] = (messagesByPriority[message.priority] || 0) + 1;
    }

    return {
      totalMessages: this.messages.size,
      totalBroadcasts: this.broadcasts.length,
      totalHandoffs: this.handoffs.size,
      pendingHandoffs: Array.from(this.handoffs.values()).filter(h => h.status === 'pending').length,
      messagesByType,
      messagesByPriority
    };
  }

  /**
   * Clear old messages (cleanup)
   */
  clearOldMessages(olderThanDays: number = 7): number {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    let cleared = 0;

    for (const [id, message] of this.messages.entries()) {
      if (message.timestamp < cutoffDate) {
        this.messages.delete(id);
        cleared++;
      }
    }

    // Clear from inboxes too
    for (const [agent, inbox] of this.agentInboxes.entries()) {
      const filtered = inbox.filter(msg => msg.timestamp >= cutoffDate);
      this.agentInboxes.set(agent, filtered);
    }

    // Clear old broadcasts
    this.broadcasts = this.broadcasts.filter(b => b.timestamp >= cutoffDate);

    return cleared;
  }
}
