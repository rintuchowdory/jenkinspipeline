import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Lock, Bug, Package, Zap } from "lucide-react";
import { StageDetailsModal } from "./StageDetailsModal";
import { stageDetailsMap } from "@/lib/stageDetails";

/**
 * Design Philosophy: Technical Minimalism
 * - Animated pipeline flow with clear stage progression
 * - Monospace typography for stage names
 * - Teal accents for visual emphasis
 * - Smooth transitions and staggered animations
 * - Clickable stages that open detailed information modal
 */

interface PipelineStage {
  name: string;
  icon: React.ReactNode;
  description: string;
  isNew?: boolean;
  color: string;
}

const oldPipelineStages: PipelineStage[] = [
  {
    name: "Checkout",
    icon: <Package className="w-5 h-5" />,
    description: "Clone repository from SCM",
    color: "bg-slate-200",
  },
  {
    name: "Build",
    icon: <Zap className="w-5 h-5" />,
    description: "Compile application (placeholder)",
    color: "bg-slate-200",
  },
  {
    name: "Test",
    icon: <Bug className="w-5 h-5" />,
    description: "Run unit tests (placeholder)",
    color: "bg-slate-200",
  },
  {
    name: "Deploy",
    icon: <Package className="w-5 h-5" />,
    description: "Deploy to environment (placeholder)",
    color: "bg-slate-200",
  },
];

const newPipelineStages: PipelineStage[] = [
  {
    name: "Checkout",
    icon: <Package className="w-5 h-5" />,
    description: "Clone repository from SCM",
    color: "bg-teal-100",
  },
  {
    name: "Build",
    icon: <Zap className="w-5 h-5" />,
    description: "Maven build with Docker isolation",
    color: "bg-teal-100",
  },
  {
    name: "Test",
    icon: <Bug className="w-5 h-5" />,
    description: "Unit & integration tests in container",
    color: "bg-teal-100",
  },
  {
    name: "Security Scan",
    icon: <Lock className="w-5 h-5" />,
    description: "OWASP ZAP vulnerability scanning",
    color: "bg-green-100",
    isNew: true,
  },
  {
    name: "Deploy",
    icon: <Package className="w-5 h-5" />,
    description: "Deploy application to target",
    color: "bg-teal-100",
  },
];

interface StageNodeProps {
  stage: PipelineStage;
  index: number;
  totalStages: number;
  isAnimating: boolean;
  onStageClick: (stageName: string) => void;
}

function StageNode({
  stage,
  index,
  totalStages,
  isAnimating,
  onStageClick,
}: StageNodeProps) {
  const animationDelay = index * 150;

  return (
    <button
      onClick={() => onStageClick(stage.name)}
      className="w-full text-left flex items-center gap-3 opacity-0 animate-in fade-in slide-in-from-left hover:opacity-90 transition-opacity"
      style={{
        animationDelay: `${animationDelay}ms`,
        animationDuration: "600ms",
        animationFillMode: "forwards",
      }}
    >
      <div
        className={`${stage.color} rounded-lg p-3 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:scale-110 cursor-pointer`}
      >
        <div className="text-slate-700">{stage.icon}</div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <p className="font-mono font-semibold text-slate-900 text-sm hover:text-teal-600 transition-colors">
            {stage.name}
          </p>
          {stage.isNew && (
            <Badge variant="default" className="text-xs bg-green-600">
              NEW
            </Badge>
          )}
        </div>
        <p className="text-xs text-slate-600">{stage.description}</p>
      </div>

      {index < totalStages - 1 && (
        <div
          className="ml-2 opacity-0 animate-in fade-in"
          style={{
            animationDelay: `${animationDelay + 300}ms`,
            animationDuration: "400ms",
            animationFillMode: "forwards",
          }}
        >
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </div>
      )}
    </button>
  );
}

interface PipelineFlowProps {
  title: string;
  stages: PipelineStage[];
  isAnimating: boolean;
  onStageClick: (stageName: string) => void;
}

function PipelineFlowDiagram({
  title,
  stages,
  isAnimating,
  onStageClick,
}: PipelineFlowProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <Card className="p-6 border-slate-200 bg-white">
        <div className="space-y-4">
          {stages.map((stage, index) => (
            <StageNode
              key={stage.name}
              stage={stage}
              index={index}
              totalStages={stages.length}
              isAnimating={isAnimating}
              onStageClick={onStageClick}
            />
          ))}
        </div>

        {/* Timeline visualization */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-teal-600"></div>
            <p className="text-xs font-mono text-slate-600">Pipeline Timeline</p>
          </div>
          <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="absolute h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full opacity-0 animate-in fade-in"
              style={{
                width: `${(stages.length / 10) * 100}%`,
                animationDelay: "1000ms",
                animationDuration: "800ms",
                animationFillMode: "forwards",
              }}
            ></div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {stages.length} stages • Estimated duration: {stages.length * 2}
            min
          </p>
        </div>
      </Card>
    </div>
  );
}

export function PipelineFlow() {
  const [isAnimating, setIsAnimating] = useState(true);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  const handleReplay = () => {
    setIsAnimating(false);
    setTimeout(() => setIsAnimating(true), 100);
  };

  const handleStageClick = (stageName: string) => {
    setSelectedStage(stageName);
  };

  return (
    <section className="mb-16">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Pipeline Flow</h2>
          <p className="text-sm text-slate-600 mt-1">
            Click on any stage to view detailed configuration, required plugins, and troubleshooting tips
          </p>
        </div>
        <button
          onClick={handleReplay}
          className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors border border-teal-200"
        >
          Replay Animation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PipelineFlowDiagram
          title="Original Pipeline"
          stages={oldPipelineStages}
          isAnimating={isAnimating}
          onStageClick={handleStageClick}
        />
        <PipelineFlowDiagram
          title="Modernized Pipeline"
          stages={newPipelineStages}
          isAnimating={isAnimating}
          onStageClick={handleStageClick}
        />
      </div>

      {/* Stage Details Modal */}
      <StageDetailsModal
        isOpen={selectedStage !== null}
        stage={selectedStage ? stageDetailsMap[selectedStage] : null}
        onClose={() => setSelectedStage(null)}
      />

      {/* Comparison insights */}
      <Card className="mt-8 p-6 border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100">
        <h3 className="font-semibold text-slate-900 mb-4">Key Differences</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-300"></div>
              <p className="text-sm font-mono text-slate-700">
                <strong>4 Stages</strong>
              </p>
            </div>
            <p className="text-xs text-slate-600 ml-5">
              Basic pipeline with placeholders
            </p>
          </div>
          <div className="flex items-center justify-center">
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-teal-500"></div>
              <p className="text-sm font-mono text-slate-700">
                <strong>5 Stages</strong>
              </p>
            </div>
            <p className="text-xs text-slate-600 ml-5">
              Enhanced with Docker & security scanning
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}
