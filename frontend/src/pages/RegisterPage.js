import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowLeft, Loader2 } from 'lucide-react';
import { apiClient } from '@/App';
import { toast } from 'sonner';

const RegisterPage = ({ onRegister }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    passport: '',
    emergency_contact: '',
    travel_itinerary: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await apiClient.post('/tourists', formData);
      const tourist = response.data;
      
      toast.success(
        <div>
          <p className="font-semibold">Registration Successful!</p>
          <p className="text-sm">Your blockchain ID has been generated</p>
        </div>
      );
      
      onRegister(tourist);
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
          data-testid="back-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="shadow-2xl" data-testid="register-card">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-sky-100 p-4 rounded-full">
                <Shield className="w-12 h-12 text-sky-600" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold" data-testid="register-title">
              Tourist Registration
            </CardTitle>
            <CardDescription className="text-base" data-testid="register-description">
              Create your blockchain-verified digital ID for secure travel
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="passport">Passport Number</Label>
                <Input
                  id="passport"
                  name="passport"
                  placeholder="AB1234567"
                  value={formData.passport}
                  onChange={handleChange}
                  required
                  data-testid="input-passport"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergency_contact">Emergency Contact</Label>
                <Input
                  id="emergency_contact"
                  name="emergency_contact"
                  placeholder="+1 (555) 123-4567"
                  value={formData.emergency_contact}
                  onChange={handleChange}
                  required
                  data-testid="input-emergency-contact"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="travel_itinerary">Travel Itinerary</Label>
                <Textarea
                  id="travel_itinerary"
                  name="travel_itinerary"
                  placeholder="Paris (5 days) -> Rome (3 days) -> Barcelona (4 days)"
                  value={formData.travel_itinerary}
                  onChange={handleChange}
                  required
                  rows={4}
                  data-testid="input-itinerary"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white py-6 text-lg rounded-full"
                disabled={loading}
                data-testid="submit-register-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating Digital ID...
                  </>
                ) : (
                  'Register & Create Digital ID'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
