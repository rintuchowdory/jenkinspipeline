import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Copy, Check, Search, X } from "lucide-react";
import { useState, useMemo } from "react";

/**
 * Design Philosophy: Technical Minimalism
 * - Clean search and filter interface for integration discovery
 * - Monospace code blocks with copy functionality
 * - Category-based filtering for quick navigation
 * - Real-time search across all integration content
 */

interface CodeBlockProps {
  code: string;
  language: string;
  title: string;
}

interface IntegrationItem {
  id: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  content: CodeBlockProps[];
  instructions?: string[];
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

const integrationItems: IntegrationItem[] = [
  {
    id: "k8s-deployment",
    category: "Kubernetes",
    title: "Kubernetes Deployment Integration",
    description:
      "Deploy your application to Kubernetes clusters directly from your Jenkins pipeline.",
    tags: ["kubernetes", "deployment", "kubectl", "container orchestration"],
    content: [
      {
        code: `stage('Deploy to Kubernetes') {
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
}`,
        language: "groovy",
        title: "Kubernetes Deployment Stage",
      },
      {
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
      - name: my-app
        image: docker.io/myrepo/my-app:latest
        ports:
        - containerPort: 8080`,
        language: "yaml",
        title: "Kubernetes Deployment Manifest",
      },
    ],
    instructions: [
      "Create a kubeconfig file and store it as a Jenkins credential",
      "Install kubectl on your Jenkins agents",
      "Create a Kubernetes Deployment YAML file in your repository",
      "Update the image name and namespace in the deployment stage",
      "Configure RBAC permissions for the Jenkins service account",
    ],
  },
  {
    id: "aws-ecs",
    category: "AWS",
    title: "Deploy to AWS ECS",
    description:
      "Deploy your application to Amazon Elastic Container Service (ECS).",
    tags: ["aws", "ecs", "container", "deployment", "elastic"],
    content: [
      {
        code: `stage('Deploy to AWS ECS') {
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
                '''
            }
        }
    }
}`,
        language: "groovy",
        title: "AWS ECS Deployment",
      },
    ],
  },
  {
    id: "aws-beanstalk",
    category: "AWS",
    title: "Deploy to AWS Elastic Beanstalk",
    description: "Deploy your application to AWS Elastic Beanstalk environment.",
    tags: ["aws", "elastic beanstalk", "deployment", "paas"],
    content: [
      {
        code: `stage('Deploy to Elastic Beanstalk') {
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
                    pip install awsebcli
                    zip -r my-app-\${BUILD_NUMBER}.zip . -x ".*"
                    aws s3 cp my-app-\${BUILD_NUMBER}.zip s3://my-app-deployments/
                    eb deploy production-env --version-label v\${BUILD_NUMBER}
                '''
            }
        }
    }
}`,
        language: "groovy",
        title: "Elastic Beanstalk Deployment",
      },
    ],
  },
  {
    id: "docker-hub",
    category: "Docker Registry",
    title: "Push to Docker Hub",
    description:
      "Build and push Docker images to Docker Hub registry.",
    tags: ["docker", "registry", "docker hub", "image", "container"],
    content: [
      {
        code: `stage('Build Docker Image') {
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

stage('Push to Docker Hub') {
    when {
        branch 'main'
    }
    steps {
        echo 'Pushing Docker image to Docker Hub...'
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
}`,
        language: "groovy",
        title: "Docker Hub Push",
      },
    ],
  },
  {
    id: "amazon-ecr",
    category: "Docker Registry",
    title: "Push to Amazon ECR",
    description:
      "Build and push Docker images to Amazon Elastic Container Registry.",
    tags: ["aws", "ecr", "docker", "registry", "image"],
    content: [
      {
        code: `stage('Push to Amazon ECR') {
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
                    
                    # Tag and push image
                    docker tag my-app:\${BUILD_NUMBER} \\
                      123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:\${BUILD_NUMBER}
                    docker push \\
                      123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:\${BUILD_NUMBER}
                '''
            }
        }
    }
}`,
        language: "groovy",
        title: "Amazon ECR Push",
      },
    ],
  },
  {
    id: "github-actions",
    category: "GitHub Actions",
    title: "GitHub Actions Integration",
    description:
      "Trigger Jenkins pipelines from GitHub Actions and update commit status.",
    tags: ["github", "github actions", "ci/cd", "webhook", "automation"],
    content: [
      {
        code: `name: Trigger Jenkins Pipeline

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
            https://jenkins.example.com/job/my-app-pipeline/buildWithParameters`,
        language: "yaml",
        title: "GitHub Actions Workflow",
      },
    ],
  },
];

const categories = [
  "All",
  ...Array.from(new Set(integrationItems.map((item) => item.category))),
];

export function IntegrationExamples() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredItems = useMemo(() => {
    return integrationItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        searchQuery === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Integration Examples
      </h2>
      <p className="text-slate-600 mb-6">
        Connect your modernized Jenkins pipeline with popular deployment
        platforms and tools. Search or filter to find specific integrations.
      </p>

      {/* Search and Filter Section */}
      <Card className="p-6 border-slate-200 mb-6 bg-slate-50">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search integrations (e.g., Kubernetes, AWS, Docker)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 py-2 border-slate-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Category Filters */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900">Filter by Category:</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? "bg-teal-600 text-white"
                      : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <p className="text-xs text-slate-600">
            {filteredItems.length} integration
            {filteredItems.length !== 1 ? "s" : ""} found
          </p>
        </div>
      </Card>

      {/* Integration Items */}
      <div className="space-y-6">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <Card key={item.id} className="p-6 border-slate-200">
              <div className="space-y-4">
                {/* Header */}
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <Badge variant="outline" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                  <p className="text-slate-700 mb-3">{item.description}</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Code Blocks */}
                <div className="space-y-4 border-t border-slate-200 pt-4">
                  {item.content.map((block, idx) => (
                    <CodeBlock
                      key={idx}
                      code={block.code}
                      language={block.language}
                      title={block.title}
                    />
                  ))}
                </div>

                {/* Instructions */}
                {item.instructions && item.instructions.length > 0 && (
                  <div className="border-t border-slate-200 pt-4">
                    <h4 className="font-semibold text-slate-900 mb-3">
                      Setup Instructions:
                    </h4>
                    <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                      {item.instructions.map((instruction, idx) => (
                        <li key={idx}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 border-slate-200 text-center">
            <p className="text-slate-600 mb-2">No integrations found</p>
            <p className="text-sm text-slate-500">
              Try adjusting your search or filter criteria
            </p>
          </Card>
        )}
      </div>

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
              <li>✓ Install required CLI tools</li>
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
