import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Upload, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Processing: React.FC = () => {
  const navigate = useNavigate();
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [networkStatus, setNetworkStatus] = useState<'connected' | 'lagging' | 'offline'>('connected');
  const currentUser = useStore((state) => state.currentUser);
  const withdrawals = useStore((state) => state.withdrawals);
  const uploadScreenshot = useStore((state) => state.uploadScreenshot);

  const lastWithdrawal = withdrawals[withdrawals.length - 1];

  React.useEffect(() => {
    // Simulate network status checks
    const interval = setInterval(() => {
      const random = Math.random();
      if (random > 0.8) setNetworkStatus('lagging');
      else if (random > 0.95) setNetworkStatus('offline');
      else setNetworkStatus('connected');
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setUploadedImage(imageUrl);
        if (lastWithdrawal) {
          uploadScreenshot(lastWithdrawal.id, imageUrl);
        }
        setIsUploading(false);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const getNetworkColor = () => {
    switch (networkStatus) {
      case 'connected':
        return 'text-green-500';
      case 'lagging':
        return 'text-yellow-500';
      case 'offline':
        return 'text-red-500';
    }
  };

  const getNetworkLabel = () => {
    switch (networkStatus) {
      case 'connected':
        return 'Connected';
      case 'lagging':
        return 'Lagging';
      case 'offline':
        return 'Offline';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      {/* Network Indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-2 bg-white dark:bg-slate-700 px-4 py-2 rounded-full shadow-lg">
        {networkStatus === 'offline' ? (
          <WifiOff className={`w-4 h-4 ${getNetworkColor()}`} />
        ) : (
          <Wifi className={`w-4 h-4 ${getNetworkColor()}`} />
        )}
        <span className={`text-xs font-bold ${getNetworkColor()}`}>{getNetworkLabel()}</span>
      </div>

      <div className="max-w-2xl w-full">
        {/* Processing Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 mb-6 backdrop-blur-lg bg-opacity-90 dark:bg-opacity-90 border border-white dark:border-slate-700">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full mb-4 animate-pulse">
              <Check className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Processing Withdrawal
            </h1>
            <p className="text-gray-600 dark:text-gray-400">ID: {lastWithdrawal?.id}</p>
          </div>

          {/* Withdrawal Summary */}
          <div className="bg-gray-50 dark:bg-slate-700 rounded-xl p-6 mb-6">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Withdrawal Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  ${lastWithdrawal?.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Network:</span>
                <span className="font-bold text-gray-900 dark:text-white uppercase">
                  {lastWithdrawal?.network}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Address:</span>
                <span className="font-bold text-gray-900 dark:text-white text-right font-mono text-xs break-all">
                  {lastWithdrawal?.address.slice(0, 10)}...{lastWithdrawal?.address.slice(-10)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">User Email:</span>
                <span className="font-bold text-gray-900 dark:text-white">{currentUser?.email}</span>
              </div>
            </div>
          </div>

          {/* Screenshot Upload Section */}
          <div className="mb-6">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">📸 Upload Payment Proof</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Upload a screenshot of your payment confirmation or transaction receipt. This will be reviewed by our admin team.
            </p>

            <div className="border-2 border-dashed border-blue-300 dark:border-blue-600 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="screenshot-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="screenshot-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-blue-500 dark:text-blue-400" />
                <span className="font-bold text-gray-900 dark:text-white">
                  {isUploading ? 'Uploading...' : 'Click to upload screenshot'}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  PNG, JPG, GIF up to 10MB
                </span>
              </label>
            </div>
          </div>

          {/* Uploaded Image Preview */}
          {uploadedImage && (
            <div className="mb-6">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Preview</h3>
              <div className="relative">
                <img
                  src={uploadedImage}
                  alt="Payment proof"
                  className="w-full h-64 object-cover rounded-xl border-2 border-blue-300 dark:border-blue-600"
                />
                {uploadSuccess && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
                    <div className="bg-white dark:bg-slate-800 px-6 py-3 rounded-lg flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="font-bold text-gray-900 dark:text-white">Uploaded!</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Alert Box */}
          <div className="bg-blue-50 dark:bg-blue-900 border-l-4 border-blue-500 p-4 rounded-lg mb-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
              <div>
                <p className="font-bold text-blue-900 dark:text-blue-200">Important</p>
                <p className="text-sm text-blue-800 dark:text-blue-300 mt-1">
                  Please upload a clear screenshot of your payment confirmation. This helps our team verify and process your withdrawal quickly.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-3 rounded-lg font-bold text-gray-700 dark:text-white bg-gray-200 dark:bg-slate-600 hover:bg-gray-300 dark:hover:bg-slate-500 transition-colors"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => alert('Your withdrawal request has been submitted for review. You can track it in your dashboard.')}
              disabled={!uploadedImage}
              className="flex-1 px-6 py-3 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 transition-colors"
            >
              {uploadedImage ? 'Submit for Review ✓' : 'Upload Screenshot First'}
            </button>
          </div>
        </div>

        {/* Status Info */}
        <div className="text-center text-gray-600 dark:text-gray-400 text-sm">
          <p className="font-semi-bold">Your withdrawal is being processed...</p>
          <p className="mt-2">You'll receive an email confirmation once it's approved.</p>
        </div>
      </div>
    </div>
  );
};
