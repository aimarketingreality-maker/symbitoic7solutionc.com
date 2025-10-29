#!/usr/bin/env node

/**
 * Validated Agent Workflow Script
 *
 * This script implements the improved agent orchestration workflow
 * with proper validation, testing, and version control for each phase.
 *
 * Usage: node scripts/validated-workflow.js [phase-number] [--force]
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const { validatePhase } = require('./validate-phase');

const WORKFLOW_PHASES = {
  1: {
    name: 'Research & Strategy',
    agents: ['trend-researcher', 'feedback-synthesizer', 'ux-researcher'],
    description: 'Market analysis, case studies, and user research',
    deliverables: ['competitor analysis', 'case study framework', 'user personas'],
    estimatedTime: '2-3 hours'
  },
  2: {
    name: 'Brand Identity',
    agents: ['brand-guardian', 'visual-storyteller'],
    description: 'Create professional brand system and visual concepts',
    deliverables: ['brand guidelines', 'visual concepts', 'logo designs'],
    estimatedTime: '2-3 hours'
  },
  3: {
    name: 'UI Design',
    agents: ['ui-designer', 'ux-researcher'],
    description: 'Design all pages and optimize user experience',
    deliverables: ['page designs', 'UX optimization', 'mobile layouts'],
    estimatedTime: '3-4 hours'
  },
  4: {
    name: 'Development Setup',
    agents: ['rapid-prototyper'],
    description: 'Scaffold Next.js project with all dependencies',
    deliverables: ['project structure', 'components', 'configuration'],
    estimatedTime: '1-2 hours'
  },
  5: {
    name: 'Core Development',
    agents: ['frontend-developer', 'backend-architect'],
    description: 'Build all pages and implement functionality',
    deliverables: ['working website', 'API endpoints', 'forms'],
    estimatedTime: '4-6 hours'
  },
  6: {
    name: 'Content & Testing',
    agents: ['content-creator', 'test-writer-fixer', 'performance-benchmarker'],
    description: 'Add content, write tests, and optimize performance',
    deliverables: ['content', 'tests', 'performance optimization'],
    estimatedTime: '3-4 hours'
  },
  7: {
    name: 'Deployment',
    agents: ['devops-automator', 'app-store-optimizer'],
    description: 'Deploy to production and optimize for search',
    deliverables: ['live website', 'SEO optimization', 'monitoring'],
    estimatedTime: '2-3 hours'
  }
};

function createFeatureBranch(phaseNumber) {
  const branchName = `phase-${phaseNumber}-${WORKFLOW_PHASES[phaseNumber].name.toLowerCase().replace(/\s+/g, '-')}`;

  try {
    // Check if we're in a git repository
    execSync('git status', { stdio: 'pipe' });

    // Create and checkout feature branch
    execSync(`git checkout -b ${branchName}`, { stdio: 'pipe' });
    console.log(`📂 Created feature branch: ${branchName}`);
    return branchName;
  } catch (error) {
    console.log('⚠️  Git not available or not in a git repository');
    return null;
  }
}

function commitPhase(phaseNumber, phaseName) {
  try {
    const message = `feat: Complete Phase ${phaseNumber} - ${phaseName}

✅ Validation passed
✅ All deliverables complete
✅ Ready for next phase

Generated with validated agent workflow
`;

    execSync('git add .', { stdio: 'pipe' });
    execSync(`git commit -m "${message}"`, { stdio: 'pipe' });
    console.log('💾 Phase changes committed to git');
    return true;
  } catch (error) {
    console.log('⚠️  Could not commit changes to git');
    return false;
  }
}

function runTests() {
  console.log('🧪 Running development tests...');

  const tests = [
    { command: 'npm run type-check', description: 'TypeScript compilation' },
    { command: 'npm run lint', description: 'Code linting' },
    { command: 'npm run build', description: 'Production build' }
  ];

  let allPassed = true;

  for (const test of tests) {
    try {
      console.log(`⏳ ${test.description}...`);
      execSync(test.command, { stdio: 'pipe', timeout: 60000 });
      console.log(`✅ ${test.description} passed`);
    } catch (error) {
      console.log(`❌ ${test.description} failed`);
      allPassed = false;
    }
  }

  return allPassed;
}

async function executePhase(phaseNumber, options = {}) {
  const phase = WORKFLOW_PHASES[phaseNumber];
  const force = options.force || false;

  if (!phase) {
    console.error(`❌ Invalid phase number: ${phaseNumber}`);
    console.log('Available phases:', Object.keys(WORKFLOW_PHASES).join(', '));
    return false;
  }

  console.log(`\n🚀 Starting Phase ${phaseNumber}: ${phase.name}`);
  console.log('='.repeat(60));
  console.log(`📋 Description: ${phase.description}`);
  console.log(`🤖 Agents: ${phase.agents.join(', ')}`);
  console.log(`⏱️  Estimated time: ${phase.estimatedTime}`);
  console.log(`📦 Deliverables: ${phase.deliverables.join(', ')}`);
  console.log('');

  // Validate previous phase if not Phase 1
  if (phaseNumber > 1 && !force) {
    console.log(`🔍 Validating Phase ${phaseNumber - 1} before proceeding...`);
    const previousPhaseValid = await validatePhase(phaseNumber - 1);

    if (!previousPhaseValid) {
      console.log(`❌ Phase ${phaseNumber - 1} validation failed. Use --force to proceed anyway.`);
      return false;
    }

    console.log(`✅ Phase ${phaseNumber - 1} validation passed\n`);
  }

  // Create feature branch
  const branchName = createFeatureBranch(phaseNumber);

  // Phase execution would happen here with actual agent coordination
  console.log(`🤖 Executing agent coordination for Phase ${phaseNumber}...`);
  console.log(`   This is where the actual agent orchestration would occur`);
  console.log(`   Agents: ${phase.agents.join(', ')}`);
  console.log('');

  // Simulate agent work (in real implementation, this would coordinate actual agents)
  console.log(`⏳ Agents working on deliverables...`);

  // Validate current phase
  console.log(`\n🔍 Validating Phase ${phaseNumber} completion...`);
  const phaseValid = await validatePhase(phaseNumber);

  if (!phaseValid) {
    console.log(`❌ Phase ${phaseNumber} validation failed!`);
    console.log('Please fix the issues before proceeding.');

    if (branchName) {
      try {
        execSync('git checkout main', { stdio: 'pipe' });
        console.log('📂 Switched back to main branch');
      } catch (error) {
        console.log('Could not switch back to main branch');
      }
    }

    return false;
  }

  // Run additional tests for development phases
  if (phaseNumber >= 4) {
    console.log('\n🧪 Running development tests...');
    const testsPassed = runTests();

    if (!testsPassed) {
      console.log('❌ Development tests failed!');
      return false;
    }
  }

  // Commit phase if validation passed
  if (branchName) {
    commitPhase(phaseNumber, phase.name);
  }

  console.log('\n' + '='.repeat(60));
  console.log(`🎉 Phase ${phaseNumber} (${phase.name}) - COMPLETED SUCCESSFULLY!`);
  console.log(`✅ All validations passed`);
  console.log(`✅ All deliverables complete`);
  console.log(`✅ Ready to proceed to Phase ${phaseNumber + 1}`);

  if (phaseNumber < Object.keys(WORKFLOW_PHASES).length) {
    console.log(`\n➡️  Next: Phase ${phaseNumber + 1} - ${WORKFLOW_PHASES[phaseNumber + 1].name}`);
    console.log(`     Run: node scripts/validated-workflow.js ${phaseNumber + 1}`);
  } else {
    console.log('\n🏆 ALL PHASES COMPLETE! Website is ready for production.');
  }

  return true;
}

// Main execution
const phaseNumber = process.argv[2] ? parseInt(process.argv[2]) : 1;
const force = process.argv.includes('--force');

if (require.main === module) {
  executePhase(phaseNumber, { force })
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Workflow error:', error);
      process.exit(1);
    });
}

module.exports = { executePhase, WORKFLOW_PHASES };