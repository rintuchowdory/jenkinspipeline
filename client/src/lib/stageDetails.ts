import { StageDetail } from "@/components/StageDetailsModal";

export const stageDetailsMap: Record<string, StageDetail> = {
  Checkout: {
    name: "Checkout",
    description: "Clone repository from source control management (SCM)",
    configuration: {
      old: `stage('Checkout') {
    steps {
        echo 'Checking out code...'
        checkout scm
    }
}`,
      new: `stage('Checkout') {
    steps {
        echo 'Checking out code from SCM...'
        checkout scm
    }
}`,
    },
    requiredPlugins: [
      {
        name: "Git Plugin",
        version: "4.11.5+",
        description:
          "Provides Git repository support for Jenkins pipelines. Required for cloning repositories from GitHub, GitLab, Bitbucket, etc.",
      },
      {
        name: "Pipeline SCM Step",
        version: "2.13+",
        description:
          "Provides the 'checkout scm' step for declarative pipelines. Allows automatic checkout based on pipeline trigger configuration.",
      },
    ],
    troubleshooting: [
      {
        issue: "Checkout fails with 'Repository not found'",
        solution:
          "Verify the repository URL in your Jenkins job configuration. Ensure the Jenkins agent has network access to the Git server and proper SSH keys or credentials are configured.",
      },
      {
        issue: "Slow checkout on large repositories",
        solution:
          "Consider using shallow clones with 'git clone --depth 1' or enable Git LFS (Large File Storage) to reduce clone time. You can configure this in the Git plugin settings.",
      },
      {
        issue: "Credentials not found during checkout",
        solution:
          "Ensure credentials are properly stored in Jenkins Credentials Store. Use the correct credential ID in your Jenkinsfile and verify the credential type matches the authentication method (SSH key, username/password, or token).",
      },
    ],
    bestPractices: [
      "Always use 'checkout scm' in declarative pipelines to automatically use the branch/commit that triggered the build.",
      "Store credentials securely in Jenkins Credentials Store, never hardcode them in Jenkinsfiles.",
      "Use sparse checkout for large monorepos to reduce clone time and disk usage.",
      "Enable webhook triggers in your Git repository to automatically trigger builds on push events.",
    ],
  },

  Build: {
    name: "Build",
    description: "Compile and package the application",
    configuration: {
      old: `stage('Build') {
    steps {
        echo 'Building application...'
        // Example for Maven
        // sh 'mvn clean package'
        // Example for npm
        // sh 'npm install && npm run build'
    }
}`,
      new: `stage('Build') {
    steps {
        echo 'Building application with Maven...'
        sh 'mvn clean package -DskipTests'
    }
}`,
    },
    requiredPlugins: [
      {
        name: "Pipeline: Basic Steps",
        version: "2.23+",
        description:
          "Provides basic pipeline steps like 'sh' for executing shell commands.",
      },
      {
        name: "Docker Pipeline",
        version: "1.28+",
        description:
          "Enables Docker agent support and container-based builds within Jenkins pipelines.",
      },
    ],
    troubleshooting: [
      {
        issue: "Maven build fails with 'mvn: command not found'",
        solution:
          "Maven is not installed on the agent. Either install Maven globally or use the Docker agent with Maven image (maven:3.8.6-openjdk-11-slim) as shown in the modernized pipeline.",
      },
      {
        issue: "Build fails due to dependency resolution",
        solution:
          "Check Maven repository connectivity and credentials. Ensure your settings.xml is properly configured. Consider using Maven cache mounting (-v $HOME/.m2:/root/.m2) to speed up subsequent builds.",
      },
      {
        issue: "Out of memory errors during build",
        solution:
          "Increase JVM heap size with MAVEN_OPTS environment variable: export MAVEN_OPTS='-Xmx2g'. Adjust based on your agent's available memory.",
      },
    ],
    bestPractices: [
      "Use Docker agents to ensure consistent build environments across different Jenkins agents.",
      "Skip tests during the build phase and run them in a dedicated Test stage for better separation of concerns.",
      "Cache Maven dependencies by mounting the .m2 directory to reduce build times.",
      "Use meaningful Maven profiles for different build configurations (dev, staging, production).",
      "Generate and archive build artifacts (JARs, WARs) for deployment stages.",
    ],
  },

  Test: {
    name: "Test",
    description: "Run unit and integration tests",
    configuration: {
      old: `stage('Test') {
    steps {
        echo 'Running tests...'
        // Example for Maven
        // sh 'mvn test'
        // Example for npm
        // sh 'npm test'
    }
}`,
      new: `stage('Test') {
    agent {
        docker {
            image 'maven:3.8.6-openjdk-11-slim'
            args '-v \$HOME/.m2:/root/.m2'
        }
    }
    steps {
        echo 'Running unit and integration tests...'
        sh 'mvn test'
    }
}`,
    },
    requiredPlugins: [
      {
        name: "JUnit Plugin",
        version: "1.57+",
        description:
          "Parses JUnit test reports and displays test results in Jenkins UI. Essential for test reporting.",
      },
      {
        name: "Cobertura Plugin",
        version: "1.16+",
        description:
          "Generates code coverage reports from Cobertura XML files. Helps track test coverage metrics over time.",
      },
    ],
    troubleshooting: [
      {
        issue: "Tests fail but build continues",
        solution:
          "By default, Maven test failures stop the build. If tests are being skipped, verify -DskipTests is not in the Build stage command. Use 'mvn test' in the Test stage without skip flag.",
      },
      {
        issue: "Test reports not being parsed",
        solution:
          "Ensure test results are generated in JUnit XML format. Add 'junit' step in post section: junit 'target/surefire-reports/**/*.xml'. Verify the path matches your test output directory.",
      },
      {
        issue: "Tests timeout or hang",
        solution:
          "Increase timeout with Maven surefire plugin configuration. Add to pom.xml: <argLine>-Dcom.sun.jndi.ldap.connect.pool.timeout=3000</argLine>. Consider running tests in parallel with -DparallelTestClasses.",
      },
    ],
    bestPractices: [
      "Run tests in a separate stage from the build to isolate concerns and allow for better error reporting.",
      "Use Docker agents for test stages to ensure consistent test environments.",
      "Generate and archive test reports (JUnit XML, code coverage) as build artifacts.",
      "Implement code coverage thresholds and fail builds if coverage drops below acceptable levels.",
      "Run integration tests separately from unit tests using Maven profiles or separate stages.",
      "Cache test dependencies to reduce test execution time on subsequent builds.",
    ],
  },

  "Security Scan": {
    name: "Security Scan",
    description: "Perform automated security vulnerability scanning",
    configuration: {
      new: `stage('Security Scan') {
    agent {
        docker {
            image 'owasp/zap2docker-stable'
        }
    }
    steps {
        echo 'Performing security scan...'
        sh 'zap.sh -cmd -quickurl http://localhost:8080 -quickprogress -quickout /zap/report.html'
        archiveArtifacts artifacts: 'report.html'
    }
}`,
    },
    requiredPlugins: [
      {
        name: "OWASP ZAP Plugin",
        version: "1.4.5+",
        description:
          "Integrates OWASP ZAP security scanning into Jenkins pipelines. Provides automated vulnerability detection.",
      },
      {
        name: "Warnings Next Generation",
        version: "9.0+",
        description:
          "Parses security scan reports and displays warnings in Jenkins UI. Useful for tracking security issues over time.",
      },
    ],
    troubleshooting: [
      {
        issue: "ZAP container fails to start",
        solution:
          "Ensure Docker is available on the Jenkins agent. Verify the OWASP ZAP Docker image is pulled: docker pull owasp/zap2docker-stable. Check Docker daemon is running and Jenkins agent has proper permissions.",
      },
      {
        issue: "Security scan takes too long",
        solution:
          "Use ZAP's quick scan mode (-cmd -quickurl) instead of full scan. For faster scanning, consider using baseline scans or limiting the scope to specific URLs. Increase timeout in Jenkins job configuration.",
      },
      {
        issue: "False positives in security reports",
        solution:
          "Configure ZAP context files to define application scope and authentication. Use ZAP's rule configuration to disable non-applicable checks. Review and document false positives in your security policy.",
      },
    ],
    bestPractices: [
      "Run security scans in a dedicated stage to separate security concerns from build and test stages.",
      "Use Docker agents for security scanning to ensure consistent scanning environments.",
      "Archive security reports as build artifacts for compliance and auditing purposes.",
      "Set up failure thresholds for critical vulnerabilities to fail builds automatically.",
      "Integrate with vulnerability management tools (e.g., DefectDojo, Snyk) for centralized tracking.",
      "Schedule periodic full security scans in addition to pipeline-based quick scans.",
      "Document and track security findings over time to measure security posture improvements.",
    ],
  },

  Deploy: {
    name: "Deploy",
    description: "Deploy application to target environment",
    configuration: {
      old: `stage('Deploy') {
    steps {
        echo 'Deploying application...'
        // Add your deployment commands here
    }
}`,
      new: `stage('Deploy') {
    steps {
        echo 'Deploying application...'
        echo "Deploying \${env.APP_NAME}:\${env.VERSION}"
    }
}`,
    },
    requiredPlugins: [
      {
        name: "Kubernetes Plugin",
        version: "1.30+",
        description:
          "Enables deployment to Kubernetes clusters. Provides kubectl integration and pod management.",
      },
      {
        name: "AWS Steps",
        version: "1.7.0+",
        description:
          "Provides AWS-specific deployment steps for S3, EC2, CloudFormation, and other AWS services.",
      },
      {
        name: "Ansible Plugin",
        version: "1.1.1+",
        description:
          "Integrates Ansible for infrastructure provisioning and application deployment.",
      },
    ],
    troubleshooting: [
      {
        issue: "Deployment fails with permission denied",
        solution:
          "Verify Jenkins agent has proper credentials and permissions for the target environment. Check SSH keys, API tokens, or cloud credentials are correctly configured in Jenkins Credentials Store.",
      },
      {
        issue: "Deployment times out",
        solution:
          "Increase deployment timeout in Jenkins job configuration. Check network connectivity to deployment target. Verify deployment scripts are not waiting for user input. Consider using async deployment patterns.",
      },
      {
        issue: "Rollback needed after failed deployment",
        solution:
          "Implement deployment versioning and maintain previous stable versions. Create a separate rollback stage that can be triggered manually. Document rollback procedures for your deployment targets.",
      },
    ],
    bestPractices: [
      "Use environment-specific credentials and configurations for different deployment targets.",
      "Implement blue-green or canary deployments to minimize downtime and risk.",
      "Archive deployment logs and artifacts for audit trails and troubleshooting.",
      "Use infrastructure-as-code (Terraform, CloudFormation) for reproducible deployments.",
      "Implement health checks after deployment to verify application is running correctly.",
      "Set up automated rollback on deployment failure or health check failure.",
      "Document deployment procedures and maintain runbooks for manual intervention if needed.",
    ],
  },
};
