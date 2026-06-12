import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Copy, Check } from "lucide-react";
import { useState } from "react";

/**
 * Design Philosophy: Technical Minimalism
 * - Clean export interface with prominent download button
 * - Monospace code display for Jenkinsfile content
 * - Copy and download functionality
 */

const MODERNIZED_JENKINSFILE = `pipeline {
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
            steps {
                echo 'Running OWASP ZAP security scan...'
                sh '''
                    docker run --rm -v \$(pwd):/zap/wrk:rw \
                    -t owasp/zap2docker-stable zap-baseline.py \
                    -t http://localhost:8080 -r report.html
                '''
            }
        }

        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                echo "Deploying \${APP_NAME}:\${VERSION} to production..."
                // Add your deployment commands here
                // Example: sh 'kubectl apply -f k8s-deployment.yaml'
                echo 'Deployment completed successfully!'
            }
        }
    }

    post {
        always {
            echo 'Pipeline execution completed'
            // Archive test results
            junit 'target/surefire-reports/**/*.xml'
            // Archive artifacts
            archiveArtifacts artifacts: 'target/**/*.jar', fingerprint: true
        }
        success {
            echo 'Pipeline succeeded!'
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}`;

export function JenkinsfileExport() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MODERNIZED_JENKINSFILE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([MODERNIZED_JENKINSFILE], {
      type: "text/plain;charset=utf-8",
    });
    element.href = URL.createObjectURL(file);
    element.download = "Jenkinsfile";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Download Modernized Jenkinsfile
      </h2>
      <p className="text-slate-600 mb-6">
        Get the complete modernized Jenkinsfile ready to use in your Jenkins
        environment. Download it directly or copy the content to your
        repository.
      </p>

      <Card className="p-6 border-slate-200 bg-white">
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Button
              onClick={handleDownload}
              className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Jenkinsfile
            </Button>
            <Button
              onClick={handleCopy}
              variant="outline"
              className="flex items-center gap-2 border-slate-300 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  Copied to Clipboard
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy to Clipboard
                </>
              )}
            </Button>
          </div>

          {/* Jenkinsfile Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-mono text-slate-600">
                Jenkinsfile (Groovy)
              </p>
              <p className="text-xs text-slate-500">
                {MODERNIZED_JENKINSFILE.split("\n").length} lines
              </p>
            </div>
            <pre className="bg-slate-950 text-slate-200 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-slate-800 max-h-96">
              <code>{MODERNIZED_JENKINSFILE}</code>
            </pre>
          </div>

          {/* Usage Instructions */}
          <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
            <h3 className="font-semibold text-slate-900">Quick Start:</h3>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
              <li>Download or copy the Jenkinsfile content</li>
              <li>
                Place it in the root of your Git repository as{" "}
                <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono">
                  Jenkinsfile
                </code>
              </li>
              <li>
                Create a new Pipeline job in Jenkins and configure it to use
                this file
              </li>
              <li>
                Customize environment variables and deployment steps for your
                application
              </li>
              <li>Run the pipeline and monitor the build progress</li>
            </ol>
          </div>

          {/* Important Notes */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
            <p className="text-sm font-semibold text-blue-900">
              📝 Important Notes:
            </p>
            <ul className="space-y-1 text-sm text-blue-800 list-disc list-inside">
              <li>
                Update the <code className="bg-white px-1 rounded text-xs">
                  APP_NAME
                </code>{" "}
                variable to match your application name
              </li>
              <li>
                Ensure Docker is installed and running on your Jenkins agents
              </li>
              <li>
                Configure credentials in Jenkins for Git repository access if
                needed
              </li>
              <li>
                Customize the Deploy stage with your specific deployment
                commands
              </li>
              <li>
                Review the Setup Guide for detailed configuration instructions
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}
