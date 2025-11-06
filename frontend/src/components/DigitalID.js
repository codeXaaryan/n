import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle, XCircle, RefreshCw, Copy } from 'lucide-react';
import { apiClient } from '@/App';
import { toast } from 'sonner';

const DigitalID = ({ tourist }) => {
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const verifyBlockchainHash = async () => {
    setVerifying(true);
    try {
      const response = await apiClient.post(`/tourists/verify/${tourist.id}`);
      setVerificationStatus(response.data);
      
      if (response.data.verified) {
        toast.success('Blockchain verification successful!');
      } else {
        toast.error('Blockchain verification failed!');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to verify blockchain hash');
    } finally {
      setVerifying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" data-testid="digital-id">
      {/* ID Card */}
      <Card className="bg-gradient-to-br from-sky-50 to-blue-100 border-2 border-sky-300 shadow-xl" data-testid="id-card">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-3">
            <div className="bg-white p-4 rounded-full shadow-lg">
              <Shield className="w-16 h-16 text-sky-600" />
            </div>
          </div>
          <CardTitle className="text-2xl" data-testid="id-card-title">Blockchain Digital ID</CardTitle>
          <CardDescription className="text-base">Verified Tourist Identity</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="bg-white rounded-xl p-6 shadow-md space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Full Name</p>
                <p className="font-semibold text-gray-900" data-testid="id-name">{tourist.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Passport Number</p>
                <p className="font-semibold text-gray-900" data-testid="id-passport">{tourist.passport}</p>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Emergency Contact</p>
              <p className="font-semibold text-gray-900" data-testid="id-emergency-contact">{tourist.emergency_contact}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Travel Itinerary</p>
              <p className="font-semibold text-gray-900" data-testid="id-itinerary">{tourist.travel_itinerary}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Tourist ID</p>
              <div className="flex items-center space-x-2">
                <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1 overflow-x-auto" data-testid="id-tourist-id">
                  {tourist.id}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(tourist.id)}
                  data-testid="btn-copy-id"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Registered Date</p>
              <p className="text-sm text-gray-900" data-testid="id-created-at">
                {new Date(tourist.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Blockchain Verification */}
      <Card data-testid="verification-card">
        <CardHeader>
          <CardTitle>Blockchain Verification</CardTitle>
          <CardDescription>
            Verify the integrity of your digital ID using blockchain technology
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-2">Blockchain Hash</p>
            <div className="flex items-center space-x-2">
              <code className="text-xs bg-white px-3 py-2 rounded flex-1 overflow-x-auto border" data-testid="blockchain-hash">
                {tourist.blockchain_hash}
              </code>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(tourist.blockchain_hash)}
                data-testid="btn-copy-hash"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <Button
            onClick={verifyBlockchainHash}
            disabled={verifying}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white"
            data-testid="btn-verify"
          >
            {verifying ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Verify Blockchain Hash
              </>
            )}
          </Button>

          {verificationStatus && (
            <div
              className={`p-4 rounded-lg border-2 ${
                verificationStatus.verified
                  ? 'bg-green-50 border-green-300'
                  : 'bg-red-50 border-red-300'
              }`}
              data-testid="verification-result"
            >
              <div className="flex items-center space-x-3">
                {verificationStatus.verified ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
                <div className="flex-1">
                  <p
                    className={`font-semibold ${
                      verificationStatus.verified ? 'text-green-900' : 'text-red-900'
                    }`}
                    data-testid="verification-status"
                  >
                    {verificationStatus.verified
                      ? 'Verification Successful'
                      : 'Verification Failed'}
                  </p>
                  <p
                    className={`text-sm ${
                      verificationStatus.verified ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {verificationStatus.verified
                      ? 'Your digital ID is authentic and has not been tampered with.'
                      : 'Your digital ID verification failed. Please contact support.'}
                  </p>
                </div>
                {verificationStatus.verified && (
                  <Badge className="bg-green-600 text-white">Verified</Badge>
                )}
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4" data-testid="info-box">
            <p className="text-sm text-blue-900">
              <strong>How it works:</strong> Your digital ID is secured using blockchain technology. 
              Each ID has a unique cryptographic hash that ensures data integrity and prevents tampering. 
              Click "Verify" to check that your ID hasn't been modified.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DigitalID;
