import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { History as HistoryIcon, Search, Calendar, Filter, Leaf, Bug, Mountain } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface UnifiedAnalysis {
  id: string;
  type: 'disease' | 'growth' | 'soil';
  created_at: string;
  file_name: string;
  result: string;
  confidence: number;
  details?: any;
}

const History = () => {
  const [analyses, setAnalyses] = useState<UnifiedAnalysis[]>([]);
  const [filteredAnalyses, setFilteredAnalyses] = useState<UnifiedAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  useEffect(() => {
    fetchAllAnalyses();
  }, []);

  useEffect(() => {
    filterAnalyses();
  }, [analyses, searchTerm, typeFilter, dateFilter]);

  const fetchAllAnalyses = async () => {
    setIsLoading(true);
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Not authenticated');

      // Fetch disease analyses
      const { data: diseaseData } = await supabase
        .from('disease_analyses')
        .select('*, uploads(file_name, created_at)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch growth analyses
      const { data: growthData } = await supabase
        .from('growth_analyses')
        .select('*, uploads(file_name, created_at)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch soil analyses
      const { data: soilData } = await supabase
        .from('soil_analyses')
        .select('*, uploads(file_name, created_at)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Unify the data
      const unified: UnifiedAnalysis[] = [
        ...(diseaseData?.map(d => ({
          id: d.id,
          type: 'disease' as const,
          created_at: d.created_at,
          file_name: (d.uploads as any)?.file_name || 'Unknown',
          result: d.disease_label,
          confidence: d.confidence,
          details: { severity: d.severity, recommendations: d.recommendations }
        })) || []),
        ...(growthData?.map(g => ({
          id: g.id,
          type: 'growth' as const,
          created_at: g.created_at,
          file_name: (g.uploads as any)?.file_name || 'Unknown',
          result: g.growth_stage,
          confidence: g.confidence,
          details: { recommendations: g.recommendations, expected_next_stage_weeks: g.expected_next_stage_weeks }
        })) || []),
        ...(soilData?.map(s => ({
          id: s.id,
          type: 'soil' as const,
          created_at: s.created_at,
          file_name: (s.uploads as any)?.file_name || 'Unknown',
          result: s.soil_type,
          confidence: s.confidence,
          details: { 
            ph_level: s.ph_level, 
            nitrogen: s.nitrogen, 
            phosphorus: s.phosphorus, 
            potassium: s.potassium,
            moisture: s.moisture,
            recommendations: s.recommendations 
          }
        })) || [])
      ];

      // Sort by date
      unified.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setAnalyses(unified);
    } catch (err: any) {
      toast.error('Failed to load analysis history');
    } finally {
      setIsLoading(false);
    }
  };

  const filterAnalyses = () => {
    let filtered = [...analyses];

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(a => a.type === typeFilter);
    }

    // Date filter
    const now = new Date();
    if (dateFilter === 'today') {
      filtered = filtered.filter(a => {
        const date = new Date(a.created_at);
        return date.toDateString() === now.toDateString();
      });
    } else if (dateFilter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(a => new Date(a.created_at) >= weekAgo);
    } else if (dateFilter === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(a => new Date(a.created_at) >= monthAgo);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.result.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAnalyses(filtered);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'disease': return <Bug className="w-4 h-4" />;
      case 'growth': return <Leaf className="w-4 h-4" />;
      case 'soil': return <Mountain className="w-4 h-4" />;
      default: return null;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'disease': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'growth': return 'bg-success/10 text-success border-success/20';
      case 'soil': return 'bg-primary/10 text-primary border-primary/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <DashboardLayout>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5" />
            Analysis History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by filename or result..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="disease">Disease Detection</SelectItem>
                <SelectItem value="growth">Growth Monitoring</SelectItem>
                <SelectItem value="soil">Soil Analysis</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger>
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results Count */}
          <div className="text-sm text-muted-foreground">
            Showing {filteredAnalyses.length} of {analyses.length} analyses
          </div>

          {/* Analysis List */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-1/3" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredAnalyses.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-12 text-center">
                <HistoryIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No analyses found</p>
                <p className="text-sm text-muted-foreground">
                  {analyses.length === 0
                    ? "Start by uploading an image for analysis"
                    : "Try adjusting your filters"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAnalyses.map(analysis => (
                <Card key={analysis.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge variant="outline" className={getTypeColor(analysis.type)}>
                            {getTypeIcon(analysis.type)}
                            <span className="ml-1 capitalize">{analysis.type}</span>
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(analysis.created_at), 'MMM dd, yyyy • HH:mm')}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg capitalize">{analysis.result}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{analysis.file_name}</p>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Confidence: </span>
                            <span className="font-medium">{analysis.confidence.toFixed(1)}%</span>
                          </div>
                          {analysis.type === 'soil' && analysis.details?.ph_level && (
                            <div>
                              <span className="text-muted-foreground">pH: </span>
                              <span className="font-medium">{analysis.details.ph_level}</span>
                            </div>
                          )}
                          {analysis.type === 'disease' && analysis.details?.severity && (
                            <div>
                              <span className="text-muted-foreground">Severity: </span>
                              <span className="font-medium capitalize">{analysis.details.severity}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default History;
