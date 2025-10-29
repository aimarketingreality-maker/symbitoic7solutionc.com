#!/usr/bin/env node

/**
 * Phase Validation Script for Agent Orchestration Workflow
 *
 * This script validates that each phase of the website development
 * is complete and working before proceeding to the next phase.
 *
 * Usage: node scripts/validate-phase.js [phase-number]
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PHASES = {
  1: {
    name: 'Research & Strategy',
    checks: [
      { file: 'docs/EXECUTE_NOW.md', description: 'Execution plan exists' },
      { file: 'competitor-analysis-consulting-sites.md', description: 'Competitor analysis complete' },
      { file: 'case-studies-framework.md', description: 'Case study framework created' },
      { file: 'ux-research-report.md', description: 'UX research completed' }
    ]
  },
  2: {
    name: 'Brand Identity',
    checks: [
      { dir: 'brand-assets', description: 'Brand assets directory exists' },
      { file: 'brand-assets/brand-guidelines-complete.md', description: 'Brand guidelines complete' },
      { file: 'brand-assets/visual-identity-system.md', description: 'Visual identity system created' },
      { file: 'visual-concepts.md', description: 'Visual concepts documented' }
    ]
  },
  3: {
    name: 'UI Design',
    checks: [
      { file: 'homepage.html', description: 'Homepage design complete' },
      { file: 'services.html', description: 'Services page design complete' },
      { file: 'case-studies.html', description: 'Case studies design complete' },
      { file: 'about.html', description: 'About page design complete' },
      { file: 'contact.html', description: 'Contact page design complete' },
      { file: 'conversion-optimization-plan.md', description: 'Conversion optimization plan ready' }
    ]
  },
  4: {
    name: 'Development Setup',
    checks: [
      { file: 'package.json', description: 'Package configuration exists' },
      { file: 'next.config.js', description: 'Next.js configuration ready' },
      { file: 'tailwind.config.ts', description: 'Tailwind configuration exists' },
      { dir: 'app', description: 'App directory structure created' },
      { dir: 'components', description: 'Components directory exists' },
      { file: 'app/page.tsx', description: 'Homepage component created' },
      { file: 'app/services/page.tsx', description: 'Services page created' },
      { file: 'app/case-studies/page.tsx', description: 'Case studies page created' },
      { file: 'app/about/page.tsx', description: 'About page created' },
      { file: 'app/contact/page.tsx', description: 'Contact page created' }
    ]
  },
  5: {
    name: 'Core Development',
    checks: [
      { command: 'npm run build', description: 'Project builds successfully' },
      { url: 'http://localhost:3005', description: 'Development server running' },
      { file: 'components/ui/button.tsx', description: 'UI components implemented' },
      { file: 'app/api/contact/route.ts', description: 'Contact API endpoint ready' }
    ]
  }
};

function checkFile(filePath) {
  return fs.existsSync(path.join(process.cwd(), filePath));
}

function checkDirectory(dirPath) {
  const fullPath = path.join(process.cwd(), dirPath);
  return fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();
}

function runCommand(command) {
  try {
    execSync(command, { stdio: 'pipe', timeout: 30000 });
    return true;
  } catch (error) {
    return false;
  }
}

async function checkUrl(url) {
  try {
    const fetch = require('node-fetch');
    const response = await fetch(url, { timeout: 5000 });
    return response.ok;
  } catch (error) {
    return false;
  }
}

async function validatePhase(phaseNumber) {
  const phase = PHASES[phaseNumber];

  if (!phase) {
    console.error(`❌ Invalid phase number: ${phaseNumber}`);
    console.log('Available phases:', Object.keys(PHASES).join(', '));
    return false;
  }

  console.log(`\n🔍 Validating Phase ${phaseNumber}: ${phase.name}`);
  console.log('='.repeat(50));

  let allChecksPassed = true;
  const results = [];

  for (const check of phase.checks) {
    let passed = false;
    let details = '';

    try {
      if (check.file) {
        passed = checkFile(check.file);
        details = passed ? `✓ Found ${check.file}` : `✗ Missing ${check.file}`;
      } else if (check.dir) {
        passed = checkDirectory(check.dir);
        details = passed ? `✓ Found directory ${check.dir}` : `✗ Missing directory ${check.dir}`;
      } else if (check.command) {
        console.log(`⏳ Running command: ${check.command}`);
        passed = runCommand(check.command);
        details = passed ? `✓ Command succeeded` : `✗ Command failed`;
      } else if (check.url) {
        console.log(`⏳ Checking URL: ${check.url}`);
        passed = await checkUrl(check.url);
        details = passed ? `✓ URL accessible` : `✗ URL not accessible`;
      }

      results.push({
        description: check.description,
        passed,
        details
      });

      if (passed) {
        console.log(`✅ ${check.description}`);
      } else {
        console.log(`❌ ${check.description}`);
        console.log(`   ${details}`);
        allChecksPassed = false;
      }
    } catch (error) {
      console.log(`❌ ${check.description}`);
      console.log(`   Error: ${error.message}`);
      allChecksPassed = false;
      results.push({
        description: check.description,
        passed: false,
        details: `Error: ${error.message}`
      });
    }
  }

  console.log('\n' + '='.repeat(50));

  if (allChecksPassed) {
    console.log(`🎉 Phase ${phaseNumber} (${phase.name}) - ALL CHECKS PASSED`);
    console.log('✅ Ready to proceed to next phase');
  } else {
    console.log(`💥 Phase ${phaseNumber} (${phase.name}) - VALIDATION FAILED`);
    console.log('❌ Please complete all requirements before proceeding');
  }

  // Save validation results
  const validationResults = {
    phase: phaseNumber,
    name: phase.name,
    timestamp: new Date().toISOString(),
    allChecksPassed,
    results
  };

  fs.writeFileSync(
    path.join(process.cwd(), `phase-${phaseNumber}-validation.json`),
    JSON.stringify(validationResults, null, 2)
  );

  console.log(`\n📄 Validation results saved to: phase-${phaseNumber}-validation.json`);

  return allChecksPassed;
}

// Main execution
const phaseNumber = process.argv[2] ? parseInt(process.argv[2]) : 4;

if (require.main === module) {
  validatePhase(phaseNumber)
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Validation error:', error);
      process.exit(1);
    });
}

module.exports = { validatePhase, PHASES };