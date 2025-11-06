import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle, Loader2, CheckCircle } from 'lucide-react';
import { apiClient } from '@/App';
import { toast } from 'sonner';

const IncidentReport = ({ tourist }) => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    severity: '',
    latitude: '',
    longitude: ''
  });

  const incidentTypes = [
    { value: 'theft', label: 'Theft' },
    { value: 'medical', label: 'Medical Emergency' },
    { value: 'harassment', label: 'Harassment' },
    { value: 'accident', label: 'Accident' },
    { value: 'other', label: 'Other' }
  ];

  const severityLevels = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }));
          toast.success('Location captured');
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Could not get your location');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.type || !formData.description || !formData.severity) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      toast.error('Please capture your location');
      return;
    }

    setLoading(true);

    try {
      await apiClient.post('/incidents', {
        tourist_id: tourist.id,
        type: formData.type,
        description: formData.description,
        severity: formData.severity,
        location: {
          lat: parseFloat(formData.latitude),
          lng: parseFloat(formData.longitude)
        }
      });

      toast.success(
        <div>
          <p className="font-semibold">Incident Reported Successfully</p>
          <p className="text-sm">Authorities have been notified</p>
        </div>
      );

      setSubmitted(true);
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setFormData({
          type: '',
          description: '',
          severity: '',
          latitude: '',
          longitude: ''
        });
        setSubmitted(false);
      }, 3000);
    } catch (error) {
      console.error('Error reporting incident:', error);
      toast.error('Failed to report incident. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Card className="max-w-2xl mx-auto" data-testid="success-card">
        <CardContent className="py-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Incident Reported</h3>
          <p className="text-gray-600">Authorities have been notified and will respond shortly.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto" data-testid="incident-report">
      <Card data-testid="incident-form-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-red-600" />
            Report an Incident
          </CardTitle>
          <CardDescription>
            Report any safety concerns or incidents to authorities
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="type">Incident Type *</Label>
              <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                <SelectTrigger data-testid="select-incident-type">
                  <SelectValue placeholder="Select incident type" />
                </SelectTrigger>
                <SelectContent>
                  {incidentTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value} data-testid={`type-${type.value}`}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity Level *</Label>
              <Select value={formData.severity} onValueChange={(value) => handleChange('severity', value)}>
                <SelectTrigger data-testid="select-severity">
                  <SelectValue placeholder="Select severity level" />
                </SelectTrigger>
                <SelectContent>
                  {severityLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value} data-testid={`severity-${level.value}`}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe the incident in detail..."
                rows={5}
                required
                data-testid="input-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Location *</Label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Latitude"
                  value={formData.latitude}
                  onChange={(e) => handleChange('latitude', e.target.value)}
                  required
                  readOnly
                  data-testid="input-latitude"
                />
                <Input
                  placeholder="Longitude"
                  value={formData.longitude}
                  onChange={(e) => handleChange('longitude', e.target.value)}
                  required
                  readOnly
                  data-testid="input-longitude"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={getCurrentLocation}
                className="w-full mt-2"
                data-testid="btn-capture-location"
              >
                Capture Current Location
              </Button>
            </div>

            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-lg"
              disabled={loading}
              data-testid="btn-submit-incident"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Reporting Incident...
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Report Incident
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default IncidentReport;
