import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, AlertCircle, Zap } from "lucide-react";
import { useState } from "react";

/**
 * Design Philosophy: Technical Minimalism
 * - Clean modal layout with tabbed interface
 * - Monospace code blocks for configuration
 * - Clear hierarchy and organized information
 * - Teal accents for interactive elements
 */

export interface StageDetail {
  name: string;
  description: string;
  configuration: {
    old?: string;
    new?: string;
  };
  requiredPlugins: {
    name: string;
    version: string;
    description: string;
  }[];
  troubleshooting: {
    issue: string;
    solution: string;
  }[];
  bestPractices: string[];
}

interface StageDetailsModalProps {
  isOpen: boolean;
  stage: StageDetail | null;
  onClose: () => void;
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-mono text-slate-600 uppercase tracking-wide">
          {label}
        </p>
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
      <pre className="bg-slate-950 text-slate-200 p-3 rounded-lg overflow-x-auto text-xs font-mono leading-relaxed border border-slate-800">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function StageDetailsModal({
  isOpen,
  stage,
  onClose,
}: StageDetailsModalProps) {
  if (!stage) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <DialogTitle className="text-2xl">{stage.name}</DialogTitle>
            {stage.configuration.new && (
              <Badge variant="default" className="bg-teal-600">
                MODERNIZED
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-600">{stage.description}</p>
        </DialogHeader>

        <Tabs defaultValue="configuration" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="configuration">Configuration</TabsTrigger>
            <TabsTrigger value="plugins">Plugins</TabsTrigger>
            <TabsTrigger value="troubleshooting">Troubleshooting</TabsTrigger>
            <TabsTrigger value="best-practices">Best Practices</TabsTrigger>
          </TabsList>

          {/* Configuration Tab */}
          <TabsContent value="configuration" className="space-y-4 mt-4">
            <div className="space-y-4">
              {stage.configuration.old && (
                <CodeBlock
                  code={stage.configuration.old}
                  label="Original Configuration"
                />
              )}
              {stage.configuration.new && (
                <CodeBlock
                  code={stage.configuration.new}
                  label="Modernized Configuration"
                />
              )}
            </div>
          </TabsContent>

          {/* Plugins Tab */}
          <TabsContent value="plugins" className="space-y-4 mt-4">
            {stage.requiredPlugins.length > 0 ? (
              <div className="space-y-3">
                {stage.requiredPlugins.map((plugin, index) => (
                  <Card key={index} className="p-4 border-slate-200">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-mono font-semibold text-slate-900">
                          {plugin.name}
                        </p>
                        <p className="text-xs text-slate-600 mt-1">
                          v{plugin.version}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-700">{plugin.description}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-4 bg-slate-50 border-slate-200">
                <p className="text-sm text-slate-600">
                  No additional plugins required for this stage.
                </p>
              </Card>
            )}
          </TabsContent>

          {/* Troubleshooting Tab */}
          <TabsContent value="troubleshooting" className="space-y-4 mt-4">
            {stage.troubleshooting.length > 0 ? (
              <div className="space-y-4">
                {stage.troubleshooting.map((item, index) => (
                  <Card key={index} className="p-4 border-slate-200">
                    <div className="flex gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900 mb-2">
                          {item.issue}
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {item.solution}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-4 bg-slate-50 border-slate-200">
                <p className="text-sm text-slate-600">
                  No known troubleshooting issues for this stage.
                </p>
              </Card>
            )}
          </TabsContent>

          {/* Best Practices Tab */}
          <TabsContent value="best-practices" className="space-y-4 mt-4">
            {stage.bestPractices.length > 0 ? (
              <div className="space-y-3">
                {stage.bestPractices.map((practice, index) => (
                  <Card key={index} className="p-4 border-slate-200 bg-gradient-to-r from-teal-50 to-transparent">
                    <div className="flex gap-3">
                      <Zap className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-700">{practice}</p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-4 bg-slate-50 border-slate-200">
                <p className="text-sm text-slate-600">
                  No specific best practices documented for this stage.
                </p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
