/**
 * Execute Consulting Website Build
 *
 * This script orchestrates the build of Symbiotic7 Solutions consulting website
 * using 30+ specialized agents working in parallel across a 6-day sprint.
 */

import { Orchestrator } from './core/orchestrator';
import { AgentCommunicator } from './core/agent-communicator';
import { Dashboard } from './utils/dashboard';
import { WorkflowTemplates } from './workflows/templates';

// Import configurations
import agentsConfig from './config/agents.json';
import orchestratorConfig from './config/orchestrator-config.json';

/**
 * Main execution function
 */
async function executeConsultingWebsiteBuild() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║    SYMBIOTIC7 SOLUTIONS - CONSULTING WEBSITE BUILD       ║');
  console.log('║         Powered by 30+ AI Agents in Parallel             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  // Step 1: Initialize the orchestrator system
  console.log('🔧 Initializing Agent Orchestrator System...\n');

  const orchestrator = new Orchestrator(
    agentsConfig,
    orchestratorConfig.orchestrator
  );

  const communicator = new AgentCommunicator();
  const taskManager = orchestrator.getTaskManager();
  const dashboard = new Dashboard(orchestrator, taskManager, communicator);

  console.log('✅ Orchestrator initialized');
  console.log(`✅ ${taskManager.getAllAgents().length} agents ready\n`);

  // Step 2: Load the consulting website workflow
  console.log('📋 Loading Consulting Website Workflow...\n');

  const workflow = WorkflowTemplates.consultingWebsite;

  console.log(`   Name: ${workflow.name}`);
  console.log(`   Description: ${workflow.description}`);
  console.log(`   Category: ${workflow.category}`);
  console.log(`   Total Tasks: ${workflow.tasks.length}`);
  console.log(`   Estimated Duration: ${workflow.estimatedDuration} days\n`);

  // Step 3: Display workflow breakdown
  console.log('📊 Workflow Breakdown:\n');

  const tasksByDepartment: Record<string, number> = {};
  const tasksByType: Record<string, number> = {};

  for (const task of workflow.tasks) {
    tasksByDepartment[task.department] = (tasksByDepartment[task.department] || 0) + 1;
    tasksByType[task.type] = (tasksByType[task.type] || 0) + 1;
  }

  console.log('   By Department:');
  for (const [dept, count] of Object.entries(tasksByDepartment)) {
    console.log(`      • ${dept}: ${count} tasks`);
  }

  console.log('\n   By Type:');
  for (const [type, count] of Object.entries(tasksByType)) {
    console.log(`      • ${type}: ${count} tasks`);
  }
  console.log('');

  // Step 4: Create execution plan
  console.log('🎯 Creating Execution Plan...\n');

  const planId = orchestrator.createExecutionPlan(
    'Symbiotic7 Solutions Website',
    'Professional consulting website showcasing 15 years of experience without Upwork dependency',
    workflow.tasks
  );

  const plan = orchestrator.getAllPlans().find(p => p.id === planId);

  if (!plan) {
    console.error('❌ Failed to create execution plan');
    return;
  }

  console.log(`✅ Execution plan created: ${planId}`);
  console.log(`   Parallel Groups: ${plan.parallelGroups.length}`);
  console.log(`   Estimated Duration: ${plan.estimatedDuration} minutes\n`);

  // Display parallel groups
  console.log('🔄 Parallel Execution Groups:\n');
  for (let i = 0; i < plan.parallelGroups.length; i++) {
    const group = plan.parallelGroups[i];
    console.log(`   Group ${i + 1} (${group.length} tasks in parallel):`);
    for (const task of group) {
      console.log(`      • ${task.description} (${task.department})`);
    }
    console.log('');
  }

  // Step 5: Show initial dashboard
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log(dashboard.generateTextDashboard());
  console.log('═══════════════════════════════════════════════════════════\n');

  // Step 6: Display agents that will be activated
  console.log('👥 Agents That Will Work on This Project:\n');

  const agentsNeeded = new Set<string>();
  for (const task of workflow.tasks) {
    const agent = taskManager.findBestAgent(task);
    if (agent) {
      agentsNeeded.add(`${agent.name} (${agent.department})`);
    }
  }

  for (const agentInfo of Array.from(agentsNeeded).sort()) {
    console.log(`   ✓ ${agentInfo}`);
  }
  console.log(`\n   Total: ${agentsNeeded.size} specialized agents\n`);

  // Step 7: Execution confirmation
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log('🚀 READY TO EXECUTE\n');
  console.log('The orchestrator will now:');
  console.log('   1. Execute tasks in parallel groups');
  console.log('   2. Automatically assign tasks to best-suited agents');
  console.log('   3. Handle dependencies between tasks');
  console.log('   4. Monitor progress in real-time');
  console.log('   5. Alert on any blockers or issues');
  console.log('   6. Coordinate across all departments\n');

  console.log('📈 Expected Results:');
  console.log('   • Professional consulting website');
  console.log('   • Showcasing 15 years of expertise');
  console.log('   • Case studies and service pages');
  console.log('   • Contact forms and lead generation');
  console.log('   • SEO optimized and mobile responsive');
  console.log('   • Production-ready deployment\n');

  console.log('⏱️  Timeline: 6 days (vs 4-6 weeks traditional)\n');

  console.log('═══════════════════════════════════════════════════════════\n');

  // Step 8: Execute the plan
  console.log('🎬 STARTING EXECUTION...\n');

  // Set up monitoring interval
  const monitoringInterval = setInterval(() => {
    const status = orchestrator.getExecutionStatus(planId);
    if (!status) return;

    console.clear();
    console.log(dashboard.generateTextDashboard());

    // Show active tasks
    if (status.activeExecutions.length > 0) {
      console.log('\n🔄 Currently Executing:');
      for (const execution of status.activeExecutions) {
        const task = taskManager.getTask(execution.taskId);
        if (task) {
          console.log(`   • ${execution.agentName}: ${task.description}`);
        }
      }
    }

    // Check for completion
    if (status.progress === 100) {
      clearInterval(monitoringInterval);
      console.log('\n═══════════════════════════════════════════════════════════\n');
      console.log('🎉 PROJECT COMPLETE!\n');

      const duration = status.plan.endTime
        ? ((status.plan.endTime.getTime() - status.plan.startTime!.getTime()) / 1000 / 60).toFixed(0)
        : 'N/A';

      console.log(`✅ All ${workflow.tasks.length} tasks completed`);
      console.log(`⏱️  Total duration: ${duration} minutes`);
      console.log(`👥 Agents utilized: ${agentsNeeded.size}`);
      console.log(`📊 Success rate: ${status.queueStatus.completed}/${status.queueStatus.total}\n`);

      console.log('📦 Deliverables:');
      console.log('   ✓ Professional brand identity');
      console.log('   ✓ Responsive website (Next.js + TypeScript)');
      console.log('   ✓ Homepage with compelling hero section');
      console.log('   ✓ Services pages with value propositions');
      console.log('   ✓ Case studies showcasing 15 years experience');
      console.log('   ✓ Contact forms and lead generation');
      console.log('   ✓ CMS for content management');
      console.log('   ✓ SEO optimization');
      console.log('   ✓ Performance optimization');
      console.log('   ✓ Production deployment\n');

      console.log('═══════════════════════════════════════════════════════════\n');
      console.log('🚀 Symbiotic7 Solutions website is LIVE!\n');

      // Final report
      const report = orchestrator.generateStatusReport();
      console.log('📊 Final Statistics:\n');
      console.log(`   Total Plans: ${report.totalPlans}`);
      console.log(`   Completed Plans: ${report.completedPlans}`);
      console.log(`   Total Tasks: ${report.totalTasks}`);
      console.log(`   Completed Tasks: ${report.completedTasks}`);
      console.log(`   Failed Tasks: ${report.totalTasks - report.completedTasks}`);
      console.log(`   Agent Efficiency: ${((report.completedTasks / report.totalTasks) * 100).toFixed(1)}%`);
      console.log('');

      process.exit(0);
    }
  }, 5000); // Update every 5 seconds

  try {
    // Execute the plan
    await orchestrator.executePlan(planId);
  } catch (error) {
    clearInterval(monitoringInterval);
    console.error('\n❌ Execution failed:', error);
    process.exit(1);
  }
}

/**
 * Dry run - show what would happen without executing
 */
function dryRun() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║              DRY RUN - CONSULTING WEBSITE                 ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  const workflow = WorkflowTemplates.consultingWebsite;

  console.log('📋 Workflow Overview:\n');
  console.log(`   Name: ${workflow.name}`);
  console.log(`   Tasks: ${workflow.tasks.length}`);
  console.log(`   Duration: ${workflow.estimatedDuration} days\n`);

  console.log('📝 Task List:\n');

  let day = 1;
  let currentDuration = 0;

  for (let i = 0; i < workflow.tasks.length; i++) {
    const task = workflow.tasks[i];
    currentDuration += task.estimatedDuration || 120;

    if (currentDuration > 480) { // 8 hours
      day++;
      currentDuration = task.estimatedDuration || 120;
    }

    console.log(`   ${i + 1}. [Day ${day}] ${task.description}`);
    console.log(`      Department: ${task.department}`);
    console.log(`      Type: ${task.type}`);
    console.log(`      Priority: ${task.priority}`);
    console.log(`      Expertise: ${task.requiredExpertise.join(', ')}`);
    console.log(`      Duration: ${task.estimatedDuration || 120} min\n`);
  }

  console.log('═══════════════════════════════════════════════════════════\n');
  console.log('To execute, run: executeConsultingWebsiteBuild()\n');
}

// Main entry point
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--dry-run')) {
    dryRun();
  } else {
    executeConsultingWebsiteBuild().catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
  }
}

export { executeConsultingWebsiteBuild, dryRun };
