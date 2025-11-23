import { NodeType } from "@/domains/workflows/types";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export default function NodeList() {
  const nodeList = Object.values(NodeType);
  return (
    <div className="flex flex-col gap-2">
      {nodeList.map((n) => {
        return (
          <div>
            <Card>
              <CardContent>
                <CardTitle>{n.toLowerCase().replaceAll("_", " ")}</CardTitle>
              </CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
