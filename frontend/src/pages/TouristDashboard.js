import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, LogOut, MapPin, MessageCircle, AlertTriangle, Activity } from 'lucide-react';
import MapView from '@/components/MapView';
import ChatAssistant from '@/components/ChatAssistant';
import IncidentReport from '@/components/IncidentReport';
import DigitalID from '@/components/DigitalID';

const TouristDashboard = ({ tourist, onLogout }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('map');

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200" data-testid="dashboard-header">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-sky-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900" data-testid="tourist-name">
                  Welcome, {tourist.name}
                </h1>
                <p className="text-sm text-gray-600">Tourist Dashboard</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                onLogout();
                navigate('/');
              }}
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-md p-1 rounded-xl" data-testid="dashboard-tabs">
            <TabsTrigger 
              value="map" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-map"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Live Map
            </TabsTrigger>
            <TabsTrigger 
              value="chat" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-chat"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              AI Assistant
            </TabsTrigger>
            <TabsTrigger 
              value="incident" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-incident"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Report
            </TabsTrigger>
            <TabsTrigger 
              value="id" 
              className="data-[state=active]:bg-sky-600 data-[state=active]:text-white rounded-lg"
              data-testid="tab-digital-id"
            >
              <Shield className="w-4 h-4 mr-2" />
              Digital ID
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <MapView tourist={tourist} />
          </TabsContent>

          <TabsContent value="chat" className="space-y-4">
            <ChatAssistant tourist={tourist} />
          </TabsContent>

          <TabsContent value="incident" className="space-y-4">
            <IncidentReport tourist={tourist} />
          </TabsContent>

          <TabsContent value="id" className="space-y-4">
            <DigitalID tourist={tourist} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TouristDashboard;
