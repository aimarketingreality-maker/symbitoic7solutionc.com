/**
 * Workflow Templates - Pre-built patterns for common development scenarios
 */

import { Task, Priority, Department } from '../core/task-manager';

export interface WorkflowTemplate {
  name: string;
  description: string;
  category: 'development' | 'marketing' | 'operations' | 'research';
  estimatedDuration: number; // in days
  tasks: Omit<Task, 'id' | 'status'>[];
}

/**
 * Build a New MVP App Workflow
 */
export const MVPWorkflow: WorkflowTemplate = {
  name: 'Build MVP Application',
  description: 'Complete workflow for creating a minimum viable product from concept to launch',
  category: 'development',
  estimatedDuration: 6,
  tasks: [
    // Day 1: Research & Planning
    {
      type: 'research',
      description: 'Research market trends and competitor analysis',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['trends', 'market', 'research'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'research',
      description: 'Identify target audience and user personas',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['user-research', 'insights'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'design',
      description: 'Create initial wireframes and user flows',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['ux', 'wireframes'],
      dependencies: [],
      estimatedDuration: 180
    },

    // Day 2: Design & Setup
    {
      type: 'design',
      description: 'Design UI components and visual identity',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['ui', 'visual', 'branding'],
      dependencies: [],
      estimatedDuration: 240
    },
    {
      type: 'feature',
      description: 'Set up project scaffolding and development environment',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['rapid-prototyper', 'scaffolding'],
      dependencies: [],
      estimatedDuration: 60
    },

    // Day 3-4: Core Development
    {
      type: 'feature',
      description: 'Implement authentication and user management',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['backend', 'auth'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'feature',
      description: 'Build core feature functionality (frontend)',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['frontend', 'ui'],
      dependencies: [],
      estimatedDuration: 360
    },
    {
      type: 'feature',
      description: 'Build core feature functionality (backend)',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['backend', 'api'],
      dependencies: [],
      estimatedDuration: 360
    },
    {
      type: 'feature',
      description: 'Integrate payment processing',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['backend', 'payment'],
      dependencies: [],
      estimatedDuration: 120
    },

    // Day 5: Testing & Polish
    {
      type: 'test',
      description: 'Write and execute core feature tests',
      priority: 'high',
      department: 'testing',
      requiredExpertise: ['testing', 'qa'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'design',
      description: 'Add delight moments and micro-interactions',
      priority: 'medium',
      department: 'design',
      requiredExpertise: ['whimsy', 'animation'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'test',
      description: 'Performance testing and optimization',
      priority: 'high',
      department: 'testing',
      requiredExpertise: ['performance', 'optimization'],
      dependencies: [],
      estimatedDuration: 120
    },

    // Day 6: Launch Prep
    {
      type: 'deployment',
      description: 'Set up CI/CD pipeline and staging environment',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['devops', 'deployment'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'content',
      description: 'Create landing page and marketing copy',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['content', 'copywriting'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'content',
      description: 'Prepare launch materials for social media',
      priority: 'medium',
      department: 'marketing',
      requiredExpertise: ['social', 'content'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'deployment',
      description: 'Deploy to production and monitor',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['devops', 'deployment'],
      dependencies: [],
      estimatedDuration: 60
    }
  ]
};

/**
 * Feature Development Workflow
 */
export const FeatureWorkflow: WorkflowTemplate = {
  name: 'Develop New Feature',
  description: 'End-to-end workflow for adding a new feature to existing application',
  category: 'development',
  estimatedDuration: 3,
  tasks: [
    {
      type: 'research',
      description: 'Analyze user feedback and feature requests',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['feedback', 'analysis'],
      dependencies: [],
      estimatedDuration: 60
    },
    {
      type: 'design',
      description: 'Design feature UI/UX',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['ui', 'ux'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'feature',
      description: 'Implement feature backend logic',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['backend', 'api'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'feature',
      description: 'Implement feature frontend components',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['frontend', 'ui'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'test',
      description: 'Write unit and integration tests',
      priority: 'high',
      department: 'testing',
      requiredExpertise: ['testing'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'deployment',
      description: 'Deploy feature with feature flag',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['devops', 'deployment'],
      dependencies: [],
      estimatedDuration: 30
    }
  ]
};

/**
 * Bug Fix Workflow
 */
export const BugFixWorkflow: WorkflowTemplate = {
  name: 'Fix Critical Bug',
  description: 'Rapid response workflow for critical bug fixes',
  category: 'development',
  estimatedDuration: 0.5,
  tasks: [
    {
      type: 'bug-fix',
      description: 'Investigate and reproduce bug',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['debugging', 'testing'],
      dependencies: [],
      estimatedDuration: 60
    },
    {
      type: 'bug-fix',
      description: 'Implement fix and test locally',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['backend', 'frontend'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'test',
      description: 'Verify fix with regression tests',
      priority: 'critical',
      department: 'testing',
      requiredExpertise: ['testing', 'qa'],
      dependencies: [],
      estimatedDuration: 30
    },
    {
      type: 'deployment',
      description: 'Deploy hotfix to production',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['devops'],
      dependencies: [],
      estimatedDuration: 20
    }
  ]
};

/**
 * Viral Marketing Campaign Workflow
 */
export const ViralCampaignWorkflow: WorkflowTemplate = {
  name: 'Launch Viral Marketing Campaign',
  description: 'Multi-platform viral marketing campaign workflow',
  category: 'marketing',
  estimatedDuration: 3,
  tasks: [
    {
      type: 'research',
      description: 'Research trending topics and viral patterns',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['trends', 'viral'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'content',
      description: 'Create TikTok content strategy',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['tiktok', 'viral-content'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'content',
      description: 'Create Instagram content strategy',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['instagram', 'visual-content'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'content',
      description: 'Create Twitter engagement strategy',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['twitter', 'engagement'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'design',
      description: 'Create shareable visual assets',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['visual', 'graphics'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'content',
      description: 'Launch and monitor campaign performance',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['growth', 'analytics'],
      dependencies: [],
      estimatedDuration: 240
    }
  ]
};

/**
 * Consulting Website Workflow (Based on APG Software model)
 */
export const ConsultingWebsiteWorkflow: WorkflowTemplate = {
  name: 'Build Consulting Company Website',
  description: 'Complete website showcasing 15 years of consulting experience with case studies and service offerings',
  category: 'development',
  estimatedDuration: 6,
  tasks: [
    // Strategy & Planning
    {
      type: 'research',
      description: 'Analyze competitor consulting websites and best practices',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['market', 'research'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'research',
      description: 'Compile 15 years of case studies and success metrics',
      priority: 'high',
      department: 'product',
      requiredExpertise: ['research', 'analysis'],
      dependencies: [],
      estimatedDuration: 180
    },

    // Design & Branding
    {
      type: 'design',
      description: 'Create professional brand identity and visual system',
      priority: 'critical',
      department: 'design',
      requiredExpertise: ['branding', 'identity'],
      dependencies: [],
      estimatedDuration: 240
    },
    {
      type: 'design',
      description: 'Design homepage showcasing expertise and credibility',
      priority: 'critical',
      department: 'design',
      requiredExpertise: ['ui', 'ux'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'design',
      description: 'Design services pages with clear value propositions',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['ui', 'ux'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'design',
      description: 'Design case studies and portfolio showcase',
      priority: 'high',
      department: 'design',
      requiredExpertise: ['visual', 'storytelling'],
      dependencies: [],
      estimatedDuration: 120
    },

    // Development
    {
      type: 'feature',
      description: 'Set up Next.js project with TypeScript',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['rapid-prototyper', 'frontend'],
      dependencies: [],
      estimatedDuration: 60
    },
    {
      type: 'feature',
      description: 'Build responsive homepage with hero section',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['frontend', 'ui'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'feature',
      description: 'Build services section with interactive cards',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['frontend', 'ui'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'feature',
      description: 'Build case studies section with filtering',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['frontend'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'feature',
      description: 'Build contact form with email integration',
      priority: 'high',
      department: 'engineering',
      requiredExpertise: ['backend', 'frontend'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'feature',
      description: 'Implement CMS for easy content updates',
      priority: 'medium',
      department: 'engineering',
      requiredExpertise: ['backend', 'cms'],
      dependencies: [],
      estimatedDuration: 120
    },

    // Content Creation
    {
      type: 'content',
      description: 'Write compelling homepage copy highlighting 15 years experience',
      priority: 'critical',
      department: 'marketing',
      requiredExpertise: ['content', 'copywriting'],
      dependencies: [],
      estimatedDuration: 120
    },
    {
      type: 'content',
      description: 'Write detailed service descriptions and benefits',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['content', 'copywriting'],
      dependencies: [],
      estimatedDuration: 180
    },
    {
      type: 'content',
      description: 'Write case studies with measurable results',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['content', 'storytelling'],
      dependencies: [],
      estimatedDuration: 240
    },
    {
      type: 'content',
      description: 'Create about page and team bios',
      priority: 'medium',
      department: 'marketing',
      requiredExpertise: ['content'],
      dependencies: [],
      estimatedDuration: 90
    },

    // Testing & Optimization
    {
      type: 'test',
      description: 'Test responsiveness across all devices',
      priority: 'high',
      department: 'testing',
      requiredExpertise: ['testing', 'qa'],
      dependencies: [],
      estimatedDuration: 60
    },
    {
      type: 'test',
      description: 'Performance testing and optimization',
      priority: 'high',
      department: 'testing',
      requiredExpertise: ['performance'],
      dependencies: [],
      estimatedDuration: 90
    },
    {
      type: 'content',
      description: 'SEO optimization for key service terms',
      priority: 'high',
      department: 'marketing',
      requiredExpertise: ['seo', 'content'],
      dependencies: [],
      estimatedDuration: 120
    },

    // Launch
    {
      type: 'deployment',
      description: 'Set up hosting and deploy to production',
      priority: 'critical',
      department: 'engineering',
      requiredExpertise: ['devops', 'deployment'],
      dependencies: [],
      estimatedDuration: 60
    },
    {
      type: 'content',
      description: 'Create launch announcement and outreach plan',
      priority: 'medium',
      department: 'marketing',
      requiredExpertise: ['content', 'growth'],
      dependencies: [],
      estimatedDuration: 90
    }
  ]
};

/**
 * All available workflow templates
 */
export const WorkflowTemplates: Record<string, WorkflowTemplate> = {
  mvp: MVPWorkflow,
  feature: FeatureWorkflow,
  bugFix: BugFixWorkflow,
  viralCampaign: ViralCampaignWorkflow,
  consultingWebsite: ConsultingWebsiteWorkflow
};

/**
 * Get workflow template by name
 */
export function getWorkflowTemplate(name: string): WorkflowTemplate | undefined {
  return WorkflowTemplates[name];
}

/**
 * List all available workflow templates
 */
export function listWorkflowTemplates(): Array<{ name: string; description: string; category: string }> {
  return Object.entries(WorkflowTemplates).map(([key, template]) => ({
    name: key,
    description: template.description,
    category: template.category
  }));
}

/**
 * Create tasks from a workflow template with custom context
 */
export function instantiateWorkflow(
  templateName: string,
  context?: Record<string, any>
): Omit<Task, 'id' | 'status'>[] | null {
  const template = WorkflowTemplates[templateName];
  if (!template) return null;

  // Clone tasks and optionally customize based on context
  const tasks = template.tasks.map(task => ({ ...task }));

  // Could add logic here to customize tasks based on context
  // For example, adjusting priorities, adding dependencies, etc.

  return tasks;
}
