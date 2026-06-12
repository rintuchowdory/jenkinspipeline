import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { PipelineFlow } from "@/components/PipelineFlow";
import { SetupGuide } from "@/components/SetupGuide";
import { JenkinsfileExport } from "@/components/JenkinsfileExport";
import { IntegrationExamples } from "@/components/IntegrationExamples";

/**
 * Design Philosophy: Technical Minimalism
 * - Swiss-style clarity with generous whitespace
 * - Monospace code rendering with perfect legibility
 * - Neutral palette (charcoal, white) with teal accents
 * - Two-column split layout for direct comparison
 */

const oldPipeline = `pipeline {
    agent any
    
    environment {
        // Define environment variables
        APP_NAME = 'my-application'
        VERSION = "\${env.BUILD_NUMBER}"
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code...'
                checkout scm
            }
        }
        
        stage('Build') {
            steps {
                echo 'Building application...'
                // Example for Maven
                // sh 'mvn clean package'
                // Example for npm
                // sh 'npm install && npm run build'
            }
        }
        
        stage('Test') {
            steps {
                echo 'Running tests...'
                // Example for Maven
                // sh 'mvn test'
                // Example for npm
                // sh 'npm test'
            }
        }
        
        stage('Deploy') {
            steps {
                echo 'Deploying application...'
                // Add your deployment commands here
            }
        }
    }
    
    post {
        success {
            echo 'Pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed!'
        }
        always {
            echo 'Cleaning up...'
            cleanWs()
        }
    }
}`;

const newPipeline = `pipeline {
    agent {
        docker {
            image 'maven:3.8.6-openjdk-11-slim'
            args '-v \$HOME/.m2:/root/.m2'
        }
    }

    environment {
        APP_NAME = 'my-modern-application'
        VERSION = "\${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code from SCM...'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building application with Maven...'
                sh 'mvn clean package -DskipTests'
            }
        }

        stage('Test') {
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
        }

        stage('Security Scan') {
            agent {
                docker {
                    image 'owasp/zap2docker-stable'
                }
            }
            steps {
                echo 'Performing security scan...'
                sh 'zap.sh -cmd -quickurl http://localhost:8080'
                archiveArtifacts artifacts: 'report.html'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying application...'
                echo "Deploying \${env.APP_NAME}:\${env.VERSION}"
            }
        }
    }

    post {
        always {
            echo 'Always run cleanup actions...'
            cleanWs()
        }
        success {
            echo 'Pipeline successfully completed!'
        }
        failure {
            echo 'Pipeline failed. Check logs for details.'
        }
    }
}`;

interface CodeBlockProps {
  code: string;
  title: string;
  badge: string;
  badgeVariant: "default" | "secondary" | "destructive" | "outline";
}

function CodeBlock({ code, title, badge, badgeVariant }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <Badge variant={badgeVariant}>{badge}</Badge>
      </div>
      <Card className="relative bg-slate-950 border-slate-800 overflow-hidden">
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 rounded-md bg-slate-800 hover:bg-slate-700 transition-colors z-10"
          title="Copy to clipboard"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-slate-300" />
          )}
        </button>
        <pre className="p-4 overflow-x-auto text-sm font-mono text-slate-200 leading-relaxed">
          <code>{code}</code>
        </pre>
      </Card>
    </div>
  );
}

interface FeatureComparisonProps {
  feature: string;
  old: string;
  new: string;
  improvement: string;
}

function FeatureComparison({
  feature,
  old,
  new: newVal,
  improvement,
}: FeatureComparisonProps) {
  return (
    <Card className="p-4 border-slate-200">
      <h4 className="font-semibold text-foreground mb-3">{feature}</h4>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-mono text-muted-foreground mb-1">OLD</p>
          <p className="text-sm text-foreground">{old}</p>
        </div>
        <div>
          <p className="text-xs font-mono text-muted-foreground mb-1">NEW</p>
          <p className="text-sm text-foreground font-medium">{newVal}</p>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-slate-200">
        <p className="text-xs text-slate-600 italic">{improvement}</p>
      </div>
    </Card>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="container py-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Jenkins Pipeline Modernization
          </h1>
          <p className="text-lg text-slate-600">
            Side-by-side comparison of the original and modernized pipeline configurations
          </p>
        </div>
      </header>

      <main className="container py-12">
        {/* Pipeline Flow Visualization */}
        <PipelineFlow />

        {/* Feature Comparison Grid */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Key Improvements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureComparison
              feature="Execution Environment"
              old="agent any (inconsistent)"
              new="Docker agents (isolated)"
              improvement="Ensures consistent builds across different Jenkins agents with reproducible environments."
            />
            <FeatureComparison
              feature="Build Isolation"
              old="Shared environment"
              new="Maven container with caching"
              improvement="Each build runs in an isolated container, preventing dependency conflicts and improving reproducibility."
            />
            <FeatureComparison
              feature="Security"
              old="No scanning"
              new="OWASP ZAP integration"
              improvement="Automated vulnerability scanning is now part of the CI process, catching security issues early."
            />
            <FeatureComparison
              feature="Artifact Management"
              old="None"
              new="Automated archiving"
              improvement="Security reports and build artifacts are automatically archived for compliance and auditing."
            />
            <FeatureComparison
              feature="Build Steps"
              old="Placeholder comments"
              new="Actual Maven commands"
              improvement="Real build, test, and deployment commands are now in place for immediate execution."
            />
            <FeatureComparison
              feature="Pipeline Structure"
              old="Simple sequential"
              new="Declarative with lifecycle hooks"
              improvement="Better organization with dedicated post-execution blocks for success, failure, and cleanup."
            />
          </div>
        </section>

        {/* Setup Guide */}
        <SetupGuide />

        {/* Jenkinsfile Export */}
        <JenkinsfileExport />

        {/* Integration Examples */}
        <IntegrationExamples />

        {/* Code Comparison */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Configuration Comparison
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <CodeBlock
              code={oldPipeline}
              title="Original Pipeline"
              badge="LEGACY"
              badgeVariant="destructive"
            />
            <CodeBlock
              code={newPipeline}
              title="Modernized Pipeline"
              badge="MODERN"
              badgeVariant="default"
            />
          </div>
        </section>

        {/* Detailed Changes */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Detailed Changes
          </h2>
          <div className="space-y-4">
            <Card className="p-6 border-slate-200">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="text-teal-600 text-lg">→</span> Docker Agent Configuration
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                The modernized pipeline uses Docker agents to ensure consistent build environments. The Maven image is pinned to version 3.8.6-openjdk-11-slim, and Maven cache is mounted to improve build performance across runs.
              </p>
            </Card>

            <Card className="p-6 border-slate-200">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="text-teal-600 text-lg">→</span> Security Scanning Stage
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                A new Security Scan stage has been added using the OWASP ZAP Docker image. This stage automatically scans the application for vulnerabilities and archives the report as a build artifact.
              </p>
            </Card>

            <Card className="p-6 border-slate-200">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="text-teal-600 text-lg">→</span> Actual Build Commands
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                The Build and Test stages now include real Maven commands instead of placeholder comments. Tests are skipped during the build phase and run separately in the dedicated Test stage.
              </p>
            </Card>

            <Card className="p-6 border-slate-200">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="text-teal-600 text-lg">→</span> Improved Post-Execution Handling
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                The post section now includes an always block that runs cleanup actions regardless of build status, followed by specific success and failure handlers for better error reporting.
              </p>
            </Card>
          </div>
        </section>

        {/* Benefits Summary */}
        <section className="bg-white border border-slate-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Benefits of Modernization
          </h2>
          <ul className="space-y-3 text-slate-700">
            <li className="flex gap-3">
              <span className="text-teal-600 font-bold">✓</span>
              <span>
                <strong>Consistency:</strong> Docker agents ensure the same environment across all builds.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-teal-600 font-bold">✓</span>
              <span>
                <strong>Security:</strong> Integrated vulnerability scanning catches issues early in the pipeline.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-teal-600 font-bold">✓</span>
              <span>
                <strong>Performance:</strong> Maven cache mounting reduces build times on subsequent runs.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-teal-600 font-bold">✓</span>
              <span>
                <strong>Maintainability:</strong> Clear stage separation and better organization improve code readability.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-teal-600 font-bold">✓</span>
              <span>
                <strong>Scalability:</strong> Docker-based approach makes it easy to add more stages and integrations.
              </span>
            </li>
          </ul>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="container py-8 text-center text-slate-600 text-sm">
          <p>
            This comparison demonstrates modern Jenkins pipeline best practices for CI/CD infrastructure.
          </p>
        </div>
      </footer>
    </div>
  );
}
