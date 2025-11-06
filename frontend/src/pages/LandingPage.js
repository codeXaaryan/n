import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, MapPin, AlertTriangle, Bot, Activity, Lock } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <nav className="flex justify-between items-center mb-16">
          <div className="flex items-center space-x-2" data-testid="logo">
            <Shield className="w-8 h-8 text-sky-600" />
            <span className="text-2xl font-bold text-gray-800">TravelShield AI</span>
          </div>
          <div className="space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/register')}
              data-testid="nav-tourist-btn"
            >
              Tourist Portal
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate('/authority')}
              data-testid="nav-authority-btn"
            >
              Authority Dashboard
            </Button>
          </div>
        </nav>

        <div className="text-center max-w-4xl mx-auto mb-20">
          <h1 
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6"
            data-testid="hero-heading"
          >
            Smart Tourist Safety
            <br />
            <span className="text-sky-600">Monitoring System</span>
          </h1>
          <p 
            className="text-base sm:text-lg text-gray-600 mb-8 max-w-2xl mx-auto"
            data-testid="hero-description"
          >
            Experience secure travel with AI-powered safety monitoring, real-time geo-fencing alerts, 
            blockchain-verified digital IDs, and instant emergency response.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-sky-600 hover:bg-sky-700 text-white px-8 py-6 text-lg rounded-full shadow-lg"
              onClick={() => navigate('/register')}
              data-testid="get-started-btn"
            >
              Get Started as Tourist
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-2 border-sky-600 text-sky-600 hover:bg-sky-50 px-8 py-6 text-lg rounded-full"
              onClick={() => navigate('/authority')}
              data-testid="authority-access-btn"
            >
              Authority Access
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16" data-testid="features-grid">
          <FeatureCard
            icon={<Lock className="w-8 h-8 text-sky-600" />}
            title="Blockchain Digital ID"
            description="Secure, tamper-proof digital identity verification with blockchain technology for enhanced trust and safety."
            testId="feature-blockchain"
          />
          <FeatureCard
            icon={<MapPin className="w-8 h-8 text-emerald-600" />}
            title="Real-Time Geo-Fencing"
            description="Monitor your location in real-time with intelligent geo-fence alerts for safe and restricted zones."
            testId="feature-geofencing"
          />
          <FeatureCard
            icon={<Bot className="w-8 h-8 text-purple-600" />}
            title="AI Safety Assistant"
            description="Get instant safety recommendations and travel tips from our GPT-4 powered AI assistant 24/7."
            testId="feature-ai-assistant"
          />
          <FeatureCard
            icon={<AlertTriangle className="w-8 h-8 text-red-600" />}
            title="SOS Emergency System"
            description="One-tap emergency alert system that notifies authorities and your emergency contacts instantly."
            testId="feature-sos"
          />
          <FeatureCard
            icon={<Activity className="w-8 h-8 text-blue-600" />}
            title="Incident Reporting"
            description="Easy incident reporting with real-time tracking and response coordination with local authorities."
            testId="feature-incident-reporting"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8 text-indigo-600" />}
            title="Risk Assessment"
            description="AI-powered location risk assessment to help you make informed decisions about your safety."
            testId="feature-risk-assessment"
          />
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-white rounded-3xl shadow-xl p-12" data-testid="cta-section">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Travel Safely?</h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Join thousands of travelers who trust SafeVisit for their safety and security.
          </p>
          <Button 
            size="lg"
            className="bg-sky-600 hover:bg-sky-700 text-white px-10 py-6 text-lg rounded-full shadow-lg"
            onClick={() => navigate('/register')}
            data-testid="cta-register-btn"
          >
            Register Now
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-20" data-testid="footer">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Shield className="w-6 h-6 text-sky-600" />
              <span className="text-lg font-semibold text-gray-800">TravelShield AI</span>
            </div>
            <p className="text-gray-600 text-sm">
              © 2025 TravelShield AI. Powered by AI, Blockchain & Geo-Intelligence.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, testId }) => {
  return (
    <div 
      className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 card-hover"
      data-testid={testId}
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
};

export default LandingPage;
