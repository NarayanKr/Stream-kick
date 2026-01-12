import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Clock, Server, Database, Globe, Cpu, Zap } from "lucide-react";

interface StatusItemProps {
  name: string;
  status: 'operational' | 'degraded' | 'down';
  uptime: string;
  icon: React.ReactNode;
}

function StatusItem({ name, status, uptime, icon }: StatusItemProps) {
  const statusConfig = {
    operational: { color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: <CheckCircle2 className="w-4 h-4" />, label: 'Operational' },
    degraded: { color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: <Clock className="w-4 h-4" />, label: 'Degraded' },
    down: { color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: <AlertCircle className="w-4 h-4" />, label: 'Down' }
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card/50 hover:bg-card/80 transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2.5 rounded-lg bg-background border border-border">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-muted-foreground">{uptime} uptime</p>
        </div>
      </div>
      <Badge variant="outline" className={`${config.color} flex items-center gap-1.5 px-3 py-1`}>
        {config.icon}
        {config.label}
      </Badge>
    </div>
  );
}

export default function Status() {
  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold mb-4">System Status</h1>
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
            <CheckCircle2 className="w-6 h-6" />
            <span className="font-semibold text-lg">All systems operational</span>
          </div>
        </div>

        <div className="grid gap-8">
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Server className="w-5 h-5 text-primary" />
              Core Infrastructure
            </h2>
            <div className="grid gap-3">
              <StatusItem name="Main Website" status="operational" uptime="99.99%" icon={<Globe className="w-5 h-5" />} />
              <StatusItem name="API Gateway" status="operational" uptime="99.95%" icon={<Zap className="w-5 h-5" />} />
              <StatusItem name="Database Cluster" status="operational" uptime="100%" icon={<Database className="w-5 h-5" />} />
              <StatusItem name="Asset CDN" status="operational" uptime="99.99%" icon={<Globe className="w-5 h-5" />} />
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-primary" />
              Backend Services
            </h2>
            <div className="grid gap-3">
              <StatusItem name="Stream Aggregator" status="operational" uptime="99.90%" icon={<Cpu className="w-5 h-5" />} />
              <StatusItem name="Thumbnail Generator" status="degraded" uptime="98.50%" icon={<Cpu className="w-5 h-5" />} />
              <StatusItem name="Search Index" status="operational" uptime="99.98%" icon={<Cpu className="w-5 h-5" />} />
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Scheduled Tasks
            </h2>
            <div className="grid gap-3">
              <StatusItem name="Daily Database Backup" status="operational" uptime="Last run: 2h ago" icon={<Database className="w-5 h-5" />} />
              <StatusItem name="Match Data Sync (Cron)" status="operational" uptime="Last run: 5m ago" icon={<Clock className="w-5 h-5" />} />
              <StatusItem name="Cache Purge" status="operational" uptime="Last run: 15m ago" icon={<Zap className="w-5 h-5" />} />
            </div>
          </section>

          <Card className="bg-card/30 border-dashed">
            <CardHeader>
              <CardTitle className="text-lg">Health Check Endpoints</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-mono text-muted-foreground">GET /api/health</span>
                  <Badge variant="secondary">200 OK</Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-mono text-muted-foreground">GET /api/health/db</span>
                  <Badge variant="secondary">200 OK</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
