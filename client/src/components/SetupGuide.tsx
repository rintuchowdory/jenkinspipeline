import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";

/**
 * Design Philosophy: Technical Minimalism
 * - Clean step-by-step layout with clear progression
 * - Monospace code blocks for configuration
 * - Visual indicators for prerequisites and warnings
 * - Expandable sections for detailed information
 */

interface CodeSnippetProps {
  code: string;
  language: string;
  label: string;
}

function CodeSnippet({ code, language, label }: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {language}
          </Badge>
          <p className="text-xs font-mono text-slate-600">{label}</p>
        </div>
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 transition-colors"
          title="Copy to clipboard"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-600" />
          ) : (
            <Copy className="w-4 h-4 text-slate-600" />
          )}
        </button>
      </div>
      <pre className="bg-slate-950 text-slate-200 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-slate-800">
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface ExpandableSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function ExpandableSection({
  title,
  children,
  defaultOpen = false,
}: ExpandableSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-200 rounded-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <p className="font-semibold text-slate-900">{title}</p>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-600" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-600" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50">
          {children}
        </div>
      )}
    </div>
  );
}

interface SetupStepProps {
  number: number;
  title: string;
  description: string;
  children?: React.ReactNode;
  warning?: string;
}

function SetupStep({
  number,
  title,
  description,
  children,
  warning,
}: SetupStepProps) {
  return (
    <Card className="p-6 border-slate-200">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-teal-100 border-2 border-teal-600">
            <span className="font-bold text-teal-600">{number}</span>
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
          <p className="text-slate-700 mb-4">{description}</p>

          {warning && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">{warning}</p>
            </div>
          )}

          {children && <div className="space-y-3">{children}</div>}
        </div>
      </div>
    </Card>
  );
}

export function SetupGuide() {
  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Setup Guide</h2>
      <p className="text-slate-600 mb-6">
        Follow these step-by-step instructions to implement the modernized
        Jenkins pipeline in your environment.
      </p>

      <Tabs defaultValue="prerequisites" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="prerequisites">Prerequisites</TabsTrigger>
          <TabsTrigger value="installation">Installation</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        {/* Prerequisites Tab */}
        <TabsContent value="prerequisites" className="space-y-4 mt-6">
          <div className="space-y-4">
            <SetupStep
              number={1}
              title="Verify Jenkins Installation"
              description="Ensure you have Jenkins 2.387+ installed with the Pipeline plugin enabled."
            >
              <CodeSnippet
                code={`# Check Jenkins version
curl -s http://localhost:8080 | grep -i "Jenkins"

# Or access the Jenkins UI and check:
# Manage Jenkins → System Information → Jenkins Version`}
                language="bash"
                label="Check Jenkins Version"
              />
              <p className="text-sm text-slate-600 mt-3">
                If you need to update Jenkins, visit{" "}
                <a
                  href="https://www.jenkins.io/download/"
                  className="text-teal-600 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  jenkins.io/download
                </a>
              </p>
            </SetupStep>

            <SetupStep
              number={2}
              title="Install Docker"
              description="Docker is required for running containerized build environments. Ensure Docker is installed and running on your Jenkins agents."
            >
              <CodeSnippet
                code={`# Check Docker installation
docker --version

# Verify Docker daemon is running
docker ps

# If not installed, visit: https://docs.docker.com/get-docker/`}
                language="bash"
                label="Verify Docker"
              />
              <p className="text-sm text-slate-600 mt-3">
                Ensure the Jenkins user has permission to run Docker commands:
              </p>
              <CodeSnippet
                code={`# Add Jenkins user to docker group
sudo usermod -aG docker jenkins

# Restart Jenkins to apply changes
sudo systemctl restart jenkins`}
                language="bash"
                label="Docker Permissions"
              />
            </SetupStep>

            <SetupStep
              number={3}
              title="Required Jenkins Plugins"
              description="Install the following plugins through Jenkins UI or Jenkins Configuration as Code (JCasC)."
            >
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-900">
                  Required Plugins:
                </p>
                <ul className="space-y-2">
                  {[
                    {
                      name: "Pipeline",
                      version: "2.6+",
                      desc: "Core pipeline functionality",
                    },
                    {
                      name: "Docker Pipeline",
                      version: "1.28+",
                      desc: "Docker agent support",
                    },
                    {
                      name: "Git",
                      version: "4.11+",
                      desc: "Git repository integration",
                    },
                    {
                      name: "JUnit",
                      version: "1.57+",
                      desc: "Test result reporting",
                    },
                  ].map((plugin) => (
                    <li key={plugin.name} className="flex gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono font-semibold">
                          {plugin.name}
                        </span>
                        <span className="text-slate-600"> (v{plugin.version})</span>
                        <span className="text-slate-500"> - {plugin.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <ExpandableSection
                title="Install via Jenkins UI"
                defaultOpen={false}
              >
                <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                  <li>Go to Manage Jenkins → Plugin Manager</li>
                  <li>Search for each plugin by name</li>
                  <li>Check the checkbox and click "Install without restart"</li>
                  <li>Restart Jenkins when all plugins are installed</li>
                </ol>
              </ExpandableSection>
            </SetupStep>
          </div>
        </TabsContent>

        {/* Installation Tab */}
        <TabsContent value="installation" className="space-y-4 mt-6">
          <div className="space-y-4">
            <SetupStep
              number={1}
              title="Create a New Pipeline Job"
              description="Create a new Jenkins job configured to use a Jenkinsfile from your repository."
            >
              <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                <li>Click "New Item" on Jenkins dashboard</li>
                <li>Enter a job name (e.g., "my-app-pipeline")</li>
                <li>Select "Pipeline" as the job type</li>
                <li>Click "OK" to create the job</li>
              </ol>
            </SetupStep>

            <SetupStep
              number={2}
              title="Configure Pipeline Source"
              description="Set up the pipeline to read from your Git repository."
            >
              <ExpandableSection
                title="Configuration Steps"
                defaultOpen={true}
              >
                <ol className="space-y-3 text-sm text-slate-700">
                  <li className="flex gap-2">
                    <span className="font-semibold">1.</span>
                    <span>
                      In the job configuration, scroll to "Pipeline" section
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">2.</span>
                    <span>
                      Select "Pipeline script from SCM" from the Definition
                      dropdown
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">3.</span>
                    <span>
                      Choose "Git" as the SCM and enter your repository URL
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">4.</span>
                    <span>
                      Set the Script Path to "Jenkinsfile" (or your custom path)
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">5.</span>
                    <span>Click "Save"</span>
                  </li>
                </ol>
              </ExpandableSection>
            </SetupStep>

            <SetupStep
              number={3}
              title="Add Jenkinsfile to Repository"
              description="Place the modernized Jenkinsfile in the root of your Git repository."
            >
              <CodeSnippet
                code={`# Clone your repository
git clone <your-repo-url>
cd <your-repo>

# Copy the modernized Jenkinsfile
cp Jenkinsfile.modern Jenkinsfile

# Commit and push
git add Jenkinsfile
git commit -m "Add modernized Jenkins pipeline"
git push origin main`}
                language="bash"
                label="Add Jenkinsfile"
              />
              <p className="text-sm text-slate-600 mt-3">
                Alternatively, you can copy the Jenkinsfile content directly
                into Jenkins using the inline script option.
              </p>
            </SetupStep>

            <SetupStep
              number={4}
              title="Configure Credentials"
              description="Set up credentials for Git repository access and other services."
              warning="Never commit credentials or secrets to your repository. Always use Jenkins Credentials Store."
            >
              <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                <li>Go to Manage Jenkins → Credentials</li>
                <li>Click "Add Credentials" in the appropriate domain</li>
                <li>
                  Select credential type (SSH Key, Username/Password, or Token)
                </li>
                <li>Fill in the required information</li>
                <li>Note the Credential ID for use in your Jenkinsfile</li>
              </ol>
            </SetupStep>
          </div>
        </TabsContent>

        {/* Configuration Tab */}
        <TabsContent value="configuration" className="space-y-4 mt-6">
          <div className="space-y-4">
            <SetupStep
              number={1}
              title="Customize Environment Variables"
              description="Update the pipeline environment variables to match your application."
            >
              <CodeSnippet
                code={`environment {
    // Update these values for your application
    APP_NAME = 'my-modern-application'
    VERSION = "\${env.BUILD_NUMBER}"
    
    // Optional: Add more environment variables
    DOCKER_REGISTRY = 'docker.io'
    DOCKER_USERNAME = credentials('docker-username')
    DOCKER_PASSWORD = credentials('docker-password')
}`}
                language="groovy"
                label="Environment Variables"
              />
            </SetupStep>

            <SetupStep
              number={2}
              title="Configure Docker Agent"
              description="Customize the Docker image and mount points for your build environment."
            >
              <CodeSnippet
                code={`agent {
    docker {
        // Use appropriate image for your tech stack
        image 'maven:3.8.6-openjdk-11-slim'
        
        // Mount volumes for caching and data persistence
        args '-v \$HOME/.m2:/root/.m2 -v /var/run/docker.sock:/var/run/docker.sock'
        
        // Optional: Set resource limits
        // args '-m 2g --memory-swap 2g'
    }
}`}
                language="groovy"
                label="Docker Agent Configuration"
              />
              <ExpandableSection
                title="Common Docker Images"
                defaultOpen={false}
              >
                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-slate-900">
                    Select based on your tech stack:
                  </p>
                  <ul className="space-y-1 text-slate-700">
                    <li>
                      <span className="font-mono">maven:3.8.6-openjdk-11-slim</span> -
                      Java/Maven projects
                    </li>
                    <li>
                      <span className="font-mono">node:18-alpine</span> - Node.js
                      projects
                    </li>
                    <li>
                      <span className="font-mono">python:3.11-slim</span> - Python
                      projects
                    </li>
                    <li>
                      <span className="font-mono">golang:1.20-alpine</span> - Go
                      projects
                    </li>
                  </ul>
                </div>
              </ExpandableSection>
            </SetupStep>

            <SetupStep
              number={3}
              title="Configure Build Commands"
              description="Update the build and test commands for your specific project."
            >
              <CodeSnippet
                code={`stage('Build') {
    steps {
        echo 'Building application...'
        // Update these commands for your project
        sh 'mvn clean package -DskipTests'
        
        // For Node.js projects:
        // sh 'npm install && npm run build'
        
        // For Python projects:
        // sh 'pip install -r requirements.txt && python setup.py build'
    }
}

stage('Test') {
    steps {
        echo 'Running tests...'
        // Update for your project
        sh 'mvn test'
        
        // For Node.js:
        // sh 'npm test'
        
        // For Python:
        // sh 'pytest'
    }
}`}
                language="groovy"
                label="Build and Test Configuration"
              />
            </SetupStep>

            <SetupStep
              number={4}
              title="Configure Deployment Stage"
              description="Set up the deployment stage for your target environment."
            >
              <CodeSnippet
                code={`stage('Deploy') {
    steps {
        echo "Deploying \${env.APP_NAME}:\${env.VERSION}"
        
        // Example: Deploy to Kubernetes
        // sh 'kubectl apply -f k8s-deployment.yaml'
        
        // Example: Deploy to AWS
        // sh 'aws s3 cp target/*.jar s3://my-bucket/releases/'
        
        // Example: Deploy via SSH
        // sh 'scp -r dist/* user@server:/var/www/app/'
    }
}`}
                language="groovy"
                label="Deployment Configuration"
              />
            </SetupStep>
          </div>
        </TabsContent>

        {/* Validation Tab */}
        <TabsContent value="validation" className="space-y-4 mt-6">
          <div className="space-y-4">
            <SetupStep
              number={1}
              title="Validate Jenkinsfile Syntax"
              description="Check your Jenkinsfile for syntax errors before running the pipeline."
            >
              <CodeSnippet
                code={`# Using Jenkins CLI
java -jar jenkins-cli.jar -s http://localhost:8080 \
  declarative-linter < Jenkinsfile

# Or validate through Jenkins UI:
# 1. Go to your pipeline job
# 2. Click "Pipeline Syntax" in the left menu
# 3. Paste your Jenkinsfile content
# 4. Click "Validate" button`}
                language="bash"
                label="Validate Jenkinsfile"
              />
            </SetupStep>

            <SetupStep
              number={2}
              title="Run Initial Build"
              description="Execute the first build to verify the pipeline works correctly."
            >
              <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                <li>Go to your pipeline job on the Jenkins dashboard</li>
                <li>Click "Build Now" to start the first build</li>
                <li>Monitor the build progress in the "Build History"</li>
                <li>
                  Click on the build number to view detailed logs and output
                </li>
                <li>Check each stage completes successfully</li>
              </ol>
            </SetupStep>

            <SetupStep
              number={3}
              title="Verify Build Artifacts"
              description="Confirm that build artifacts are being generated and archived correctly."
            >
              <CodeSnippet
                code={`# After a successful build, verify artifacts:
# 1. Go to the build page in Jenkins UI
# 2. Look for "Build Artifacts" section
# 3. Verify expected files are present:
#    - target/*.jar (for Maven)
#    - dist/ folder (for Node.js)
#    - build/ folder (for Python)

# Check artifact archiving in post section:
post {
    always {
        archiveArtifacts artifacts: 'target/**/*.jar', fingerprint: true
    }
}`}
                language="groovy"
                label="Verify Artifacts"
              />
            </SetupStep>

            <SetupStep
              number={4}
              title="Set Up Webhooks (Optional)"
              description="Configure automatic builds when code is pushed to your repository."
            >
              <ExpandableSection
                title="GitHub Webhook Setup"
                defaultOpen={false}
              >
                <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                  <li>Go to your GitHub repository Settings</li>
                  <li>Click "Webhooks" in the left menu</li>
                  <li>Click "Add webhook"</li>
                  <li>
                    Set Payload URL to:
                    <code className="bg-slate-100 px-2 py-1 rounded text-xs">
                      http://your-jenkins-url/github-webhook/
                    </code>
                  </li>
                  <li>Set Content type to "application/json"</li>
                  <li>Select "Push events" trigger</li>
                  <li>Click "Add webhook"</li>
                </ol>
              </ExpandableSection>
            </SetupStep>

            <SetupStep
              number={5}
              title="Monitor and Troubleshoot"
              description="Set up monitoring and review logs for any issues."
            >
              <div className="space-y-3 text-sm">
                <p className="text-slate-700">
                  <strong>Check build logs:</strong> Click on a build number to
                  view detailed execution logs for each stage.
                </p>
                <p className="text-slate-700">
                  <strong>Common issues:</strong>
                </p>
                <ul className="space-y-1 text-slate-600 list-disc list-inside">
                  <li>Docker image not found - verify image name and registry</li>
                  <li>
                    Credentials not found - verify credential IDs in Jenkinsfile
                  </li>
                  <li>
                    Permission denied - check Jenkins user has required
                    permissions
                  </li>
                  <li>
                    Build timeout - increase timeout in job configuration or
                    optimize build steps
                  </li>
                </ul>
              </div>
            </SetupStep>
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Reference Card */}
      <Card className="mt-8 p-6 border-slate-200 bg-gradient-to-br from-teal-50 to-transparent">
        <h3 className="font-semibold text-slate-900 mb-4">Quick Reference</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2">
              Useful Jenkins URLs:
            </p>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>
                <span className="font-mono">http://localhost:8080</span> - Jenkins
                UI
              </li>
              <li>
                <span className="font-mono">/manage</span> - Manage Jenkins
              </li>
              <li>
                <span className="font-mono">/pluginManager</span> - Plugin Manager
              </li>
              <li>
                <span className="font-mono">/credentials</span> - Credentials Store
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2">
              Troubleshooting Commands:
            </p>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>
                <span className="font-mono">docker ps</span> - List running
                containers
              </li>
              <li>
                <span className="font-mono">docker logs &lt;id&gt;</span> - View
                container logs
              </li>
              <li>
                <span className="font-mono">systemctl status jenkins</span> -
                Jenkins status
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}
