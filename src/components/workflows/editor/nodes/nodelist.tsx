import { NodeType } from "@/domains/workflows/types";
import { cn } from "@/lib/utils";
import {
  GitBranch,
  Zap,
  Filter,
  Clock,
  ArrowLeftRight,
  Shuffle,
  Globe,
  Repeat,
  CheckCircle,
  Bot,
  MessageSquare,
  Database,
  AlertTriangle,
  Merge,
  Workflow,
  Settings,
  Mail,
  Cloud,
  HardDrive,
  Send,
  Banana,
  Webhook,
  Video,
  Mic,
  Volume2,
  Users,
  MessageCircle,
  Trash2,
  BarChart3,
  Eraser,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

// Node category definitions with colors
const NODE_CATEGORIES = {
  "Control Flow": {
    color: "bg-blue-50 border-blue-200 hover:border-blue-400 hover:bg-blue-100",
    iconColor: "text-blue-600",
    nodes: [
      NodeType.CONDITION,
      NodeType.SWITCH,
      NodeType.LOOP,
      NodeType.DELAY,
    ],
  },
  "Data Operations": {
    color:
      "bg-green-50 border-green-200 hover:border-green-400 hover:bg-green-100",
    iconColor: "text-green-600",
    nodes: [
      NodeType.FILTER,
      NodeType.TRANSFORM,
      NodeType.MERGE,
      NodeType.VALIDATE,
      NodeType.BUFFER,
      NodeType.SET_CONTEXT,
    ],
  },
  "HTTP & API": {
    color:
      "bg-purple-50 border-purple-200 hover:border-purple-400 hover:bg-purple-100",
    iconColor: "text-purple-600",
    nodes: [
      NodeType.HTTP,
      NodeType.HTTP_RESPONSE,
      NodeType.WEBHOOK_WAIT,
      NodeType.HUBSPOT,
    ],
  },
  "AI & Agents": {
    color:
      "bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100",
    iconColor: "text-amber-600",
    nodes: [
      NodeType.AI_AGENT,
      NodeType.AGENT_CREATE_SESSION,
      NodeType.AGENT_GET_MESSAGES,
      NodeType.AGENT_ADD_MESSAGE,
      NodeType.AGENT_UPDATE_SESSION_CONTEXT,
      NodeType.AGENT_DELETE_MESSAGES,
      NodeType.AGENT_CLEAR_MEMORY,
      NodeType.AGENT_MESSAGE_STATS,
      NodeType.AGENT_CLEANUP_SESSIONS,
    ],
  },
  Communication: {
    color:
      "bg-pink-50 border-pink-200 hover:border-pink-400 hover:bg-pink-100",
    iconColor: "text-pink-600",
    nodes: [NodeType.EMAIL, NodeType.SEND_MESSAGE],
  },
  Storage: {
    color:
      "bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-slate-100",
    iconColor: "text-slate-600",
    nodes: [NodeType.SQL, NodeType.CLOUD_STORAGE, NodeType.FILE_STORAGE],
  },
  Media: {
    color:
      "bg-rose-50 border-rose-200 hover:border-rose-400 hover:bg-rose-100",
    iconColor: "text-rose-600",
    nodes: [
      NodeType.VIDEO_GENERATION,
      NodeType.SPEECH_TO_TEXT,
      NodeType.TEXT_TO_SPEECH,
      NodeType.NANO_BANANA,
    ],
  },
  Advanced: {
    color:
      "bg-cyan-50 border-cyan-200 hover:border-cyan-400 hover:bg-cyan-100",
    iconColor: "text-cyan-600",
    nodes: [NodeType.ACTION, NodeType.ERROR_HANDLER, NodeType.SUB_WORKFLOW],
  },
} as const;

// Icon mapping for each node type
const NODE_ICONS: Record<NodeType, LucideIcon> = {
  [NodeType.CONDITION]: GitBranch,
  [NodeType.ACTION]: Zap,
  [NodeType.FILTER]: Filter,
  [NodeType.DELAY]: Clock,
  [NodeType.SWITCH]: ArrowLeftRight,
  [NodeType.TRANSFORM]: Shuffle,
  [NodeType.HTTP]: Globe,
  [NodeType.LOOP]: Repeat,
  [NodeType.VALIDATE]: CheckCircle,
  [NodeType.AI_AGENT]: Bot,
  [NodeType.SEND_MESSAGE]: Send,
  [NodeType.BUFFER]: Database,
  [NodeType.ERROR_HANDLER]: AlertTriangle,
  [NodeType.MERGE]: Merge,
  [NodeType.SUB_WORKFLOW]: Workflow,
  [NodeType.SET_CONTEXT]: Settings,
  [NodeType.AGENT_GET_MESSAGES]: MessageCircle,
  [NodeType.AGENT_ADD_MESSAGE]: MessageSquare,
  [NodeType.AGENT_UPDATE_SESSION_CONTEXT]: Settings,
  [NodeType.AGENT_DELETE_MESSAGES]: Trash2,
  [NodeType.AGENT_CLEAR_MEMORY]: Eraser,
  [NodeType.AGENT_MESSAGE_STATS]: BarChart3,
  [NodeType.AGENT_CLEANUP_SESSIONS]: Users,
  [NodeType.SQL]: Database,
  [NodeType.CLOUD_STORAGE]: Cloud,
  [NodeType.FILE_STORAGE]: HardDrive,
  [NodeType.HTTP_RESPONSE]: Globe,
  [NodeType.EMAIL]: Mail,
  [NodeType.NANO_BANANA]: Banana,
  [NodeType.WEBHOOK_WAIT]: Webhook,
  [NodeType.VIDEO_GENERATION]: Video,
  [NodeType.AGENT_CREATE_SESSION]: UserPlus,
  [NodeType.SPEECH_TO_TEXT]: Mic,
  [NodeType.TEXT_TO_SPEECH]: Volume2,
  [NodeType.HUBSPOT]: Users,
};

// Get category info for a node type
function getNodeCategory(
  nodeType: NodeType
): (typeof NODE_CATEGORIES)[keyof typeof NODE_CATEGORIES] | null {
  for (const category of Object.values(NODE_CATEGORIES)) {
    if (category.nodes.includes(nodeType)) {
      return category;
    }
  }
  return null;
}

// Format node name for display
function formatNodeName(nodeType: string): string {
  return nodeType.toLowerCase().replaceAll("_", " ");
}

interface NodeItemProps {
  nodeType: NodeType;
}

function NodeItem({ nodeType }: NodeItemProps) {
  const Icon = NODE_ICONS[nodeType];
  const category = getNodeCategory(nodeType);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/reactflow", nodeType);
        e.dataTransfer.effectAllowed = "move";
      }}
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2.5 cursor-grab active:cursor-grabbing transition-all duration-200 select-none",
        category?.color ||
          "bg-gray-50 border-gray-200 hover:border-gray-400 hover:bg-gray-100"
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white shadow-sm",
          category?.iconColor || "text-gray-600"
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <span className="text-sm font-medium text-gray-700 capitalize">
        {formatNodeName(nodeType)}
      </span>
    </div>
  );
}

interface NodeCategoryProps {
  name: string;
  nodes: NodeType[];
}

function NodeCategory({ name, nodes }: NodeCategoryProps) {
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
        {name}
      </h4>
      <div className="space-y-1.5">
        {nodes.map((nodeType) => (
          <NodeItem key={nodeType} nodeType={nodeType} />
        ))}
      </div>
    </div>
  );
}

export default function NodeList() {
  return (
    <div className="flex flex-col gap-6 mt-3">
      {Object.entries(NODE_CATEGORIES).map(([categoryName, category]) => (
        <NodeCategory
          key={categoryName}
          name={categoryName}
          nodes={category.nodes}
        />
      ))}
    </div>
  );
}
