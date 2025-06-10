# CI/CD Pipeline Documentation

This document describes the comprehensive CI/CD pipeline implemented for the Multi-Cloud CDK Library using GitHub Actions.

## Overview

The CI/CD pipeline consists of multiple workflows that ensure code quality, security, and automated publishing to NPM:

- **CI Workflow** - Continuous Integration for all pushes and PRs
- **Release Workflow** - Automated releases and NPM publishing
- **Security Workflow** - Security scanning and vulnerability detection
- **Dependabot Auto-merge** - Automated dependency updates

## Workflows

### 1. CI Workflow (`.github/workflows/ci.yml`)

Runs on every push and pull request to `main` and `develop` branches.

#### Jobs:

**Test Job**
- Runs on Node.js 18.x and 20.x
- Executes linting, type checking, tests, and build
- Uploads coverage reports to Codecov

**Security Job**
- Runs npm audit for dependency vulnerabilities
- Checks for moderate and higher severity issues

**Quality Job**
- Runs SonarCloud analysis for code quality
- Checks bundle size with bundlesize

**Compatibility Job**
- Tests on Ubuntu, Windows, and macOS
- Validates package installation across platforms

**Integration Job**
- Runs integration tests with cloud provider credentials
- Tests examples and documentation

**Documentation Job**
- Generates and deploys documentation to GitHub Pages

**Notification Job**
- Sends Slack notifications on success/failure

### 2. Release Workflow (`.github/workflows/release.yml`)

Triggered by:
- Git tags matching `v*` pattern
- Manual workflow dispatch

#### Jobs:

**Validate Job**
- Validates version format and uniqueness
- Runs full test suite before release

**Build Job**
- Creates production build
- Generates documentation
- Creates NPM package

**Test Package Job**
- Tests package installation on multiple platforms
- Validates package imports and functionality

**Publish NPM Job**
- Publishes to NPM registry
- Supports both stable and prerelease versions
- Uses `--access public` for scoped packages

**Create Release Job**
- Creates GitHub release with changelog
- Uploads package artifacts
- Generates release notes

**Update Documentation Job**
- Deploys latest documentation to GitHub Pages

**Notification Job**
- Sends success notifications to Slack and Discord

### 3. Security Workflow (`.github/workflows/security.yml`)

Runs weekly and on security-related changes.

#### Jobs:

**Dependency Scan**
- npm audit for known vulnerabilities
- Fails on high/critical vulnerabilities

**Snyk Scan**
- Third-party security scanning with Snyk
- Detailed vulnerability reporting

**CodeQL Analysis**
- GitHub's semantic code analysis
- Detects security vulnerabilities and coding errors

**Secret Scan**
- TruffleHog for secret detection
- GitLeaks for credential scanning

**License Scan**
- Checks for forbidden licenses (GPL, AGPL, etc.)
- Generates license compliance report

**Docker Scan**
- Trivy vulnerability scanner for container images
- SARIF report upload to GitHub Security

**Security Scorecard**
- OSSF Scorecard for security best practices
- Automated security posture assessment

### 4. Dependabot Auto-merge (`.github/workflows/dependabot-auto-merge.yml`)

Automatically handles Dependabot PRs based on update type:

- **Auto-approve**: Dev dependencies and patch updates
- **Auto-merge**: Safe updates after CI passes
- **Manual review**: Major version updates
- **Labeling**: Automatic categorization of updates

## Configuration Files

### Package.json Scripts

```json
{
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts --fix",
    "format": "prettier --write src/**/*.ts",
    "type-check": "tsc --noEmit",
    "docs": "typedoc src/index.ts --out docs/generated",
    "prepublishOnly": "npm run build && npm run test && npm run lint:check"
  }
}
```

### Quality Tools

- **ESLint**: TypeScript linting with Prettier integration
- **Prettier**: Code formatting with consistent style
- **Jest**: Testing with coverage reporting
- **TypeDoc**: API documentation generation
- **SonarCloud**: Code quality and security analysis

### Semantic Release

Automated versioning and changelog generation using conventional commits:

- `feat:` → Minor version bump
- `fix:` → Patch version bump
- `BREAKING CHANGE:` → Major version bump

## Required Secrets

Configure these secrets in GitHub repository settings:

### NPM Publishing
- `NPM_TOKEN` - NPM authentication token with publish permissions

### Cloud Provider Credentials (for integration tests)
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AZURE_CLIENT_ID` - Azure service principal client ID
- `AZURE_CLIENT_SECRET` - Azure service principal secret
- `AZURE_TENANT_ID` - Azure tenant ID
- `GOOGLE_APPLICATION_CREDENTIALS` - GCP service account JSON

### Code Quality
- `SONAR_TOKEN` - SonarCloud authentication token
- `SNYK_TOKEN` - Snyk authentication token

### Notifications
- `SLACK_WEBHOOK_URL` - Slack webhook for CI notifications
- `SECURITY_SLACK_WEBHOOK_URL` - Slack webhook for security alerts
- `DISCORD_WEBHOOK` - Discord webhook for release notifications

## Branch Strategy

### Main Branch (`main`)
- Production-ready code
- Triggers full CI/CD pipeline
- Automatic releases on version tags
- Protected branch with required status checks

### Development Branch (`develop`)
- Integration branch for features
- Beta releases with `-beta` suffix
- Full CI pipeline without production deployment

### Feature Branches
- Created from `develop`
- Must pass CI checks before merge
- Squash merge recommended

## Release Process

### Automatic Release (Recommended)

1. **Commit with conventional format**:
   ```bash
   git commit -m "feat: add new ML service support"
   git commit -m "fix: resolve authentication issue"
   git commit -m "feat!: breaking change in API"
   ```

2. **Push to main branch**:
   ```bash
   git push origin main
   ```

3. **Semantic Release automatically**:
   - Analyzes commits since last release
   - Determines version bump type
   - Generates changelog
   - Creates GitHub release
   - Publishes to NPM

### Manual Release

1. **Create and push tag**:
   ```bash
   git tag v1.2.3
   git push origin v1.2.3
   ```

2. **Or use workflow dispatch**:
   - Go to Actions → Release workflow
   - Click "Run workflow"
   - Enter version number
   - Select if prerelease

## Monitoring and Alerts

### CI/CD Monitoring
- GitHub Actions dashboard for workflow status
- Slack notifications for build failures
- Email notifications for security issues

### Quality Metrics
- SonarCloud dashboard for code quality trends
- Codecov for test coverage tracking
- NPM download statistics

### Security Monitoring
- Dependabot alerts for vulnerable dependencies
- Security advisories from GitHub
- Weekly security scans

## Troubleshooting

### Common Issues

**Build Failures**
- Check Node.js version compatibility
- Verify all dependencies are installed
- Review TypeScript compilation errors

**Test Failures**
- Run tests locally: `npm test`
- Check test coverage: `npm run test:coverage`
- Review failed test output in Actions logs

**Publishing Issues**
- Verify NPM_TOKEN is valid and has publish permissions
- Check if version already exists on NPM
- Ensure package.json is correctly configured

**Security Scan Failures**
- Review vulnerability details in scan results
- Update vulnerable dependencies
- Add exceptions for false positives if necessary

### Getting Help

1. **Check workflow logs** in GitHub Actions
2. **Review error messages** and stack traces
3. **Search existing issues** in the repository
4. **Create new issue** with detailed error information

## Best Practices

1. **Use conventional commits** for automatic versioning
2. **Write comprehensive tests** to maintain coverage
3. **Keep dependencies updated** with Dependabot
4. **Monitor security alerts** and address promptly
5. **Review code quality metrics** regularly
6. **Test locally** before pushing to remote
7. **Use feature branches** for development
8. **Squash commits** when merging PRs

## Performance Optimization

- **Parallel job execution** for faster CI runs
- **Caching** for Node.js dependencies
- **Matrix builds** for multi-platform testing
- **Conditional job execution** to skip unnecessary work
- **Artifact sharing** between jobs to avoid rebuilds
