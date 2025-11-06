import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Shield, AlertTriangle, Activity, TrendingUp, ArrowLeft, MapPin, Users } from 'lucide-react';
import { apiClient } from '@/App';
import { toast } from 'sonner';

const AuthorityDashboard = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [tourists, setTourists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [incidentsRes, analyticsRes, touristsRes] = await Promise.all([
        apiClient.get('/incidents'),
        apiClient.get('/incidents/analytics'),
        apiClient.get('/tourists')
      ]);
      setIncidents(incidentsRes.data);
      setAnalytics(analyticsRes.data);
      setTourists(touristsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateIncidentStatus = async (incidentId, newStatus) => {
    try {
      await apiClient.patch(`/incidents/${incidentId}/status`, { status: newStatus });
      toast.success('Incident status updated');
      fetchData();
    } catch (error) {
      console.error('Error updating incident:', error);
      toast.error('Failed to update incident status');
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };
    return colors[severity] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-blue-100 text-blue-800',
      investigating: 'bg-yellow-100 text-yellow-800',
      resolved: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-12 h-12 text-sky-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200" data-testid="authority-header">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-sky-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900" data-testid="authority-title">
                  Authority Dashboard
                </h1>
                <p className="text-sm text-gray-600">Safety Monitoring & Response</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              data-testid="back-home-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="stats-cards">
            <StatsCard
              icon={<AlertTriangle className="w-6 h-6" />}
              title="Total Incidents"
              value={analytics.total_incidents}
              color="text-red-600"
              bgColor="bg-red-100"
              testId="stat-total-incidents"
            />
            <StatsCard
              icon={<Activity className="w-6 h-6" />}
              title="Open Cases"
              value={analytics.by_status?.open || 0}
              color="text-blue-600"
              bgColor="bg-blue-100"
              testId="stat-open-cases"
            />
            <StatsCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Critical Alerts"
              value={analytics.by_severity?.critical || 0}
              color="text-orange-600"
              bgColor="bg-orange-100"
              testId="stat-critical-alerts"
            />
            <StatsCard
              icon={<Users className="w-6 h-6" />}
              title="Registered Tourists"
              value={tourists.length}
              color="text-green-600"
              bgColor="bg-green-100"
              testId="stat-tourists"
            />
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="incidents" className="space-y-6">
          <TabsList className="bg-white shadow-md p-1 rounded-xl" data-testid="authority-tabs">
            <TabsTrigger 
              value="incidents" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-incidents"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Incidents
            </TabsTrigger>
            <TabsTrigger 
              value="tourists" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-tourists"
            >
              <Users className="w-4 h-4 mr-2" />
              Tourists
            </TabsTrigger>
            <TabsTrigger 
              value="analytics" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-analytics"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Incidents Tab */}
          <TabsContent value="incidents">
            <div className="space-y-4" data-testid="incidents-list">
              {incidents.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No incidents reported yet</p>
                  </CardContent>
                </Card>
              ) : (
                incidents.map((incident) => (
                  <Card key={incident.id} className="hover:shadow-lg transition-shadow" data-testid={`incident-${incident.id}`}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg" data-testid={`incident-title-${incident.id}`}>
                            {incident.type.replace('_', ' ').toUpperCase()}
                          </CardTitle>
                          <CardDescription>
                            Reported by: {incident.tourist_name} | {new Date(incident.created_at).toLocaleString()}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={getSeverityColor(incident.severity)} data-testid={`incident-severity-${incident.id}`}>
                            {incident.severity}
                          </Badge>
                          <Badge className={getStatusColor(incident.status)} data-testid={`incident-status-${incident.id}`}>
                            {incident.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4" data-testid={`incident-description-${incident.id}`}>{incident.description}</p>
                      <div className="flex items-center text-sm text-gray-600 mb-4">
                        <MapPin className="w-4 h-4 mr-1" />
                        Location: {incident.location.lat.toFixed(4)}, {incident.location.lng.toFixed(4)}
                      </div>
                      <div className="flex gap-2">
                        {incident.status === 'open' && (
                          <Button
                            size="sm"
                            onClick={() => updateIncidentStatus(incident.id, 'investigating')}
                            data-testid={`btn-investigating-${incident.id}`}
                          >
                            Mark as Investigating
                          </Button>
                        )}
                        {incident.status === 'investigating' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => updateIncidentStatus(incident.id, 'resolved')}
                            data-testid={`btn-resolved-${incident.id}`}
                          >
                            Mark as Resolved
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Tourists Tab */}
          <TabsContent value="tourists">
            <div className="grid gap-4" data-testid="tourists-list">
              {tourists.map((tourist) => (
                <Card key={tourist.id} data-testid={`tourist-${tourist.id}`}>
                  <CardHeader>
                    <CardTitle data-testid={`tourist-name-${tourist.id}`}>{tourist.name}</CardTitle>
                    <CardDescription>Passport: {tourist.passport}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p><strong>Emergency Contact:</strong> {tourist.emergency_contact}</p>
                      <p><strong>Itinerary:</strong> {tourist.travel_itinerary}</p>
                      <p className="text-xs text-gray-500"><strong>Blockchain Hash:</strong> {tourist.blockchain_hash.substring(0, 32)}...</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            {analytics && (
              <div className="grid md:grid-cols-2 gap-6" data-testid="analytics-section">
                <Card>
                  <CardHeader>
                    <CardTitle>Incidents by Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.by_type || {}).map(([type, count]) => (
                        <div key={type} className="flex justify-between items-center" data-testid={`type-${type}`}>
                          <span className="capitalize">{type.replace('_', ' ')}</span>
                          <Badge>{count}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Incidents by Severity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.by_severity || {}).map(([severity, count]) => (
                        <div key={severity} className="flex justify-between items-center" data-testid={`severity-${severity}`}>
                          <span className="capitalize">{severity}</span>
                          <Badge className={getSeverityColor(severity)}>{count}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const StatsCard = ({ icon, title, value, color, bgColor, testId }) => {
  return (
    <Card className="hover:shadow-lg transition-shadow" data-testid={testId}>
      <CardContent className="pt-6">
        <div className="flex items-center space-x-4">
          <div className={`${bgColor} ${color} p-3 rounded-xl`}>
            {icon}
          </div>
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AuthorityDashboard;
