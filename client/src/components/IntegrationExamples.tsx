import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, ExternalLink } from "lucide-react";
import { useState } from "react";

/**
 * Design Philosophy: Technical Minimalism
 * - Clean tabbed interface for different integration scenarios
 * - Monospace code blocks with copy functionality
 * - Clear documentation with external references
 */

interface CodeBlockProps {
  code: string;
  language: string;
  title: string;
}

function CodeBlock({ code, language, title }: CodeBlockProps) {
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
          <p className="text-xs font-mono text-slate-600">{title}</p>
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

export function IntegrationExamples() {
  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Integration Examples
      </h2>
      <p className="text-slate-600 mb-6">
        Connect your modernized Jenkins pipeline with popular deployment
        platforms and tools. Choose your integration scenario below.
      </p>

      <Tabs defaultValue="kubernetes" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="kubernetes">Kubernetes</TabsTrigger>
          <TabsTrigger value="aws">AWS</TabsTrigger>
          <TabsTrigger value="docker-registry">Docker Registry</TabsTrigger>
          <TabsTrigger value="github-actions">GitHub Actions</TabsTrigger>
        </TabsList>

        {/* Kubernetes Tab */}
        <TabsContent value="kubernetes" className="space-y-6 mt-6">
          <Card className="p-6 border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Kubernetes Deployment Integration
            </h3>
            <p className="text-slate-700 mb-6">
              Deploy your application to Kubernetes clusters directly from your
              Jenkins pipeline. This example shows how to use kubectl to apply
              deployments and manage rolling updates.
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  1. Jenkinsfile Deployment Stage
                </h4>
                <CodeBlock
                  code={`stage('Deploy to Kubernetes') {
    when {
        branch 'main'
    }
    steps {
        echo "Deploying to Kubernetes cluster..."
        script {
            withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')]) {
                sh '''
                    export KUBECONFIG=\${KUBECONFIG}
                    kubectl set image deployment/my-app \\
                      my-app=docker.io/myrepo/my-app:\${BUILD_NUMBER} \\
                      -n production
                    kubectl rollout status deployment/my-app -n production
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="Kubernetes Deployment"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  2. Kubernetes Deployment YAML
                </h4>
                <CodeBlock
                  code={`apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
      - name: my-app
        image: docker.io/myrepo/my-app:latest
        ports:
        - containerPort: 8080
        env:
        - name: ENVIRONMENT
          value: "production"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10`}
                  language="yaml"
                  title="Kubernetes Deployment Manifest"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  3. Setup Instructions
                </h4>
                <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                  <li>
                    Create a kubeconfig file and store it as a Jenkins credential
                  </li>
                  <li>Install kubectl on your Jenkins agents</li>
                  <li>
                    Create a Kubernetes Deployment YAML file in your repository
                  </li>
                  <li>
                    Update the image name and namespace in the deployment stage
                  </li>
                  <li>
                    Configure RBAC permissions for the Jenkins service account
                  </li>
                </ol>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* AWS Tab */}
        <TabsContent value="aws" className="space-y-6 mt-6">
          <Card className="p-6 border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              AWS Deployment Integration
            </h3>
            <p className="text-slate-700 mb-6">
              Deploy your application to AWS services including EC2, ECS, and
              Elastic Beanstalk. This example covers multiple deployment
              strategies.
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  1. Deploy to ECS (Elastic Container Service)
                </h4>
                <CodeBlock
                  code={`stage('Deploy to AWS ECS') {
    when {
        branch 'main'
    }
    steps {
        echo "Deploying to AWS ECS..."
        script {
            withCredentials([
                string(credentialsId: 'aws-access-key', variable: 'AWS_ACCESS_KEY_ID'),
                string(credentialsId: 'aws-secret-key', variable: 'AWS_SECRET_ACCESS_KEY')
            ]) {
                sh '''
                    export AWS_DEFAULT_REGION=us-east-1
                    
                    # Update ECS task definition
                    aws ecs register-task-definition \\
                      --family my-app-task \\
                      --container-definitions file://task-definition.json
                    
                    # Update ECS service
                    aws ecs update-service \\
                      --cluster production-cluster \\
                      --service my-app-service \\
                      --task-definition my-app-task \\
                      --force-new-deployment
                    
                    # Wait for deployment to complete
                    aws ecs wait services-stable \\
                      --cluster production-cluster \\
                      --services my-app-service
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="AWS ECS Deployment"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  2. Deploy to Elastic Beanstalk
                </h4>
                <CodeBlock
                  code={`stage('Deploy to Elastic Beanstalk') {
    when {
        branch 'main'
    }
    steps {
        echo "Deploying to AWS Elastic Beanstalk..."
        script {
            withCredentials([
                string(credentialsId: 'aws-access-key', variable: 'AWS_ACCESS_KEY_ID'),
                string(credentialsId: 'aws-secret-key', variable: 'AWS_SECRET_ACCESS_KEY')
            ]) {
                sh '''
                    export AWS_DEFAULT_REGION=us-east-1
                    
                    # Install EB CLI
                    pip install awsebcli
                    
                    # Create deployment package
                    zip -r my-app-\${BUILD_NUMBER}.zip . -x ".*"
                    
                    # Upload to S3
                    aws s3 cp my-app-\${BUILD_NUMBER}.zip \\
                      s3://my-app-deployments/
                    
                    # Deploy to Elastic Beanstalk
                    eb deploy production-env \\
                      --version-label v\${BUILD_NUMBER}
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="AWS Elastic Beanstalk Deployment"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  3. AWS IAM Policy for Jenkins
                </h4>
                <CodeBlock
                  code={`{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ecs:RegisterTaskDefinition",
        "ecs:UpdateService",
        "ecs:DescribeServices",
        "ecs:DescribeTaskDefinition"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "iam:PassRole"
      ],
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/ecsTaskExecutionRole"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::my-app-deployments/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "elasticbeanstalk:*"
      ],
      "Resource": "*"
    }
  ]
}`}
                  language="json"
                  title="AWS IAM Policy"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Docker Registry Tab */}
        <TabsContent value="docker-registry" className="space-y-6 mt-6">
          <Card className="p-6 border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Docker Registry Integration
            </h3>
            <p className="text-slate-700 mb-6">
              Push Docker images to registries like Docker Hub, Amazon ECR, or
              private registries. Includes image tagging and vulnerability
              scanning.
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  1. Build and Push to Docker Hub
                </h4>
                <CodeBlock
                  code={`stage('Build Docker Image') {
    steps {
        echo 'Building Docker image...'
        script {
            sh '''
                docker build -t myrepo/my-app:\${BUILD_NUMBER} .
                docker tag myrepo/my-app:\${BUILD_NUMBER} myrepo/my-app:latest
            '''
        }
    }
}

stage('Push to Docker Registry') {
    when {
        branch 'main'
    }
    steps {
        echo 'Pushing Docker image to registry...'
        script {
            withCredentials([usernamePassword(
                credentialsId: 'docker-hub-credentials',
                usernameVariable: 'DOCKER_USER',
                passwordVariable: 'DOCKER_PASS'
            )]) {
                sh '''
                    echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
                    docker push myrepo/my-app:\${BUILD_NUMBER}
                    docker push myrepo/my-app:latest
                    docker logout
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="Docker Hub Push"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  2. Push to Amazon ECR
                </h4>
                <CodeBlock
                  code={`stage('Push to Amazon ECR') {
    when {
        branch 'main'
    }
    steps {
        echo 'Pushing Docker image to Amazon ECR...'
        script {
            withCredentials([
                string(credentialsId: 'aws-access-key', variable: 'AWS_ACCESS_KEY_ID'),
                string(credentialsId: 'aws-secret-key', variable: 'AWS_SECRET_ACCESS_KEY')
            ]) {
                sh '''
                    export AWS_DEFAULT_REGION=us-east-1
                    
                    # Get ECR login token
                    aws ecr get-login-password | docker login \\
                      --username AWS \\
                      --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com
                    
                    # Tag image for ECR
                    docker tag my-app:\${BUILD_NUMBER} \\
                      123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:\${BUILD_NUMBER}
                    
                    # Push to ECR
                    docker push \\
                      123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:\${BUILD_NUMBER}
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="Amazon ECR Push"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  3. Image Scanning and Cleanup
                </h4>
                <CodeBlock
                  code={`stage('Scan Docker Image') {
    steps {
        echo 'Scanning Docker image for vulnerabilities...'
        script {
            sh '''
                # Using Trivy for image scanning
                trivy image --severity HIGH,CRITICAL \\
                  myrepo/my-app:\${BUILD_NUMBER} || true
            '''
        }
    }
}

post {
    always {
        echo 'Cleaning up Docker images...'
        sh '''
            docker rmi myrepo/my-app:\${BUILD_NUMBER} || true
            docker rmi myrepo/my-app:latest || true
        '''
    }
}`}
                  language="groovy"
                  title="Image Scanning and Cleanup"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* GitHub Actions Tab */}
        <TabsContent value="github-actions" className="space-y-6 mt-6">
          <Card className="p-6 border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              GitHub Actions Integration
            </h3>
            <p className="text-slate-700 mb-6">
              Trigger Jenkins pipelines from GitHub Actions or integrate Jenkins
              results back into GitHub. Includes status checks and pull request
              comments.
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  1. Trigger Jenkins from GitHub Actions
                </h4>
                <CodeBlock
                  code={`name: Trigger Jenkins Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  trigger-jenkins:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Jenkins Build
        run: |
          curl -X POST \\
            -H "Authorization: Bearer \${{ secrets.JENKINS_TOKEN }}" \\
            -H "Content-Type: application/json" \\
            -d '{
              "parameter": [
                {"name": "GIT_BRANCH", "value": "\${{ github.ref }}"},
                {"name": "GIT_COMMIT", "value": "\${{ github.sha }}"}
              ]
            }' \\
            https://jenkins.example.com/job/my-app-pipeline/buildWithParameters
      
      - name: Wait for Jenkins Build
        run: |
          # Poll Jenkins API for build status
          BUILD_URL="https://jenkins.example.com/job/my-app-pipeline/lastBuild/api/json"
          
          for i in {1..60}; do
            STATUS=\$(curl -s -H "Authorization: Bearer \${{ secrets.JENKINS_TOKEN }}" \\
              \$BUILD_URL | jq -r '.result')
            
            if [ "\$STATUS" == "SUCCESS" ]; then
              echo "Build succeeded!"
              exit 0
            elif [ "\$STATUS" == "FAILURE" ]; then
              echo "Build failed!"
              exit 1
            fi
            
            sleep 10
          done`}
                  language="yaml"
                  title="GitHub Actions Workflow"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  2. Jenkins Webhook for GitHub Status Checks
                </h4>
                <CodeBlock
                  code={`stage('Update GitHub Status') {
    steps {
        script {
            withCredentials([string(credentialsId: 'github-token', variable: 'GITHUB_TOKEN')]) {
                sh '''
                    REPO="owner/repo"
                    COMMIT=\${GIT_COMMIT}
                    
                    # Update commit status
                    curl -X POST \\
                      -H "Authorization: token \${GITHUB_TOKEN}" \\
                      -H "Accept: application/vnd.github.v3+json" \\
                      https://api.github.com/repos/\${REPO}/statuses/\${COMMIT} \\
                      -d '{
                        "state": "pending",
                        "description": "Build in progress",
                        "context": "continuous-integration/jenkins",
                        "target_url": "\${BUILD_URL}"
                      }'
                '''
            }
        }
    }
}

post {
    success {
        script {
            withCredentials([string(credentialsId: 'github-token', variable: 'GITHUB_TOKEN')]) {
                sh '''
                    curl -X POST \\
                      -H "Authorization: token \${GITHUB_TOKEN}" \\
                      -H "Accept: application/vnd.github.v3+json" \\
                      https://api.github.com/repos/owner/repo/statuses/\${GIT_COMMIT} \\
                      -d '{
                        "state": "success",
                        "description": "Build successful",
                        "context": "continuous-integration/jenkins"
                      }'
                '''
            }
        }
    }
    failure {
        script {
            withCredentials([string(credentialsId: 'github-token', variable: 'GITHUB_TOKEN')]) {
                sh '''
                    curl -X POST \\
                      -H "Authorization: token \${GITHUB_TOKEN}" \\
                      -H "Accept: application/vnd.github.v3+json" \\
                      https://api.github.com/repos/owner/repo/statuses/\${GIT_COMMIT} \\
                      -d '{
                        "state": "failure",
                        "description": "Build failed",
                        "context": "continuous-integration/jenkins"
                      }'
                '''
            }
        }
    }
}`}
                  language="groovy"
                  title="Jenkins GitHub Status Update"
                />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 mb-3">
                  3. Setup Instructions
                </h4>
                <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                  <li>
                    Generate a Jenkins API token in Jenkins user settings
                  </li>
                  <li>
                    Add the token as a GitHub secret (JENKINS_TOKEN)
                  </li>
                  <li>
                    Create a GitHub personal access token with repo scope
                  </li>
                  <li>
                    Add GitHub token as Jenkins credential (github-token)
                  </li>
                  <li>
                    Configure GitHub webhook pointing to Jenkins
                  </li>
                  <li>
                    Update repository owner and names in the workflows
                  </li>
                </ol>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Reference Card */}
      <Card className="mt-8 p-6 border-slate-200 bg-gradient-to-br from-slate-50 to-transparent">
        <h3 className="font-semibold text-slate-900 mb-4">
          Integration Checklist
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2">
              Before Deploying:
            </p>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>✓ Set up credentials in Jenkins Credential Store</li>
              <li>✓ Install required CLI tools (kubectl, aws-cli, etc.)</li>
              <li>✓ Configure IAM/RBAC permissions</li>
              <li>✓ Test credentials with manual commands</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2">
              Security Best Practices:
            </p>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>✓ Never hardcode credentials in Jenkinsfile</li>
              <li>✓ Use Jenkins Credentials Store for secrets</li>
              <li>✓ Rotate credentials regularly</li>
              <li>✓ Enable audit logging for deployments</li>
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}
