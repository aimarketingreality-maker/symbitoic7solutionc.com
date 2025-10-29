# Agent Workflow Testbed

## Overview
A comprehensive testing environment for developing and validating sub-agent workflows using Claude skills to generate PRDs and build businesses from concept to deployment.

## Project Structure
```
agent-workflow-testbed/
├── docs/                          # Documentation and PRDs
├── orchestrator/                  # Central orchestration system
├── agents/                        # Specialized sub-agents
├── workflows/                     # Workflow definitions and templates
├── features/                      # Feature implementations
├── testing/                       # Testing configurations and scripts
└── git-hooks/                     # Git workflow automation
```

## Mission
To create a systematic approach for:
1. Researching and developing business ideas into actionable PRDs
2. Coordinating specialized sub-agents for parallel development
3. Implementing rigorous testing and validation workflows
4. Maintaining high-quality code standards through automated reviews

## Core Principles
- **Context Preservation**: Each agent maintains its own context and references
- **Parallel Development**: Features developed simultaneously by specialized teams
- **Quality Assurance**: Every feature fully tested with visual validation
- **Documentation**: Comprehensive documentation in `docs/feature[feature-name]`
- **Status Tracking**: Clear workflow states: ready → in-progress → ready-for-review → done

## Agent Workflow
1. **Research Phase**: Market research and opportunity analysis
2. **PRD Development**: Detailed product requirements with orchestrator oversight
3. **Feature Breakdown**: Decomposition into parallel development tasks
4. **Implementation**: Specialized teams implement features
5. **Testing & Validation**: Playwright testing with visual screenshots
6. **Code Review**: Team lead validation before main branch merge
7. **Documentation**: Complete feature documentation

## Getting Started
See individual README files in each directory for specific setup instructions.