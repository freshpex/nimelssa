import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import LoadingSpinner from '../ui/LoadingSpinner';

type Settings = {
  votePrice: number;
  enableVoting: boolean;
  showResults: boolean;
};

type SettingsTabProps = {
  settings: Settings;
  loading: boolean;
  onUpdateSettings?: (settings: {
    vote_price?: number;
    enable_voting?: boolean;
    show_results?: boolean;
  }) => Promise<void>;
};

const SettingsTab = ({ settings, loading, onUpdateSettings }: SettingsTabProps) => {
  const [formData, setFormData] = useState<Settings>(settings);
  const [saveLoading, setSaveLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateSettings) return;

    setSaveLoading(true);
    try {
      await onUpdateSettings({
        vote_price: formData.votePrice,
        enable_voting: formData.enableVoting,
        show_results: formData.showResults
      });
      
      alert('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <LoadingSpinner size="lg" variant="dots" text="Loading settings..." />
      </div>
    );
  }

  return (
    <Card variant="elevated" className="p-4">
      <h3 className="text-lg font-semibold mb-4">System Settings</h3>
      
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium mb-3 border-b pb-2">Voting Settings</h4>
          <div className="space-y-4">
            <div>
              <label htmlFor="votePrice" className="block text-sm font-medium text-gray-700 mb-1">
                Price per Vote (₦)
              </label>
              <div className="flex items-center">
                <span className="bg-gray-200 px-3 py-2 rounded-l-md border border-gray-300">₦</span>
                <Input
                  id="votePrice"
                  name="votePrice"
                  type="number"
                  value={formData.votePrice}
                  onChange={handleChange}
                  className="w-full md:w-36 rounded-l-none"
                  min="0"
                  step="1"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Amount to be charged per vote</p>
            </div>
            
            <div className="flex items-center p-3 border border-gray-200 rounded-md bg-white">
              <input
                id="enableVoting"
                name="enableVoting"
                type="checkbox"
                checked={formData.enableVoting}
                onChange={handleChange}
                className="h-5 w-5 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <div className="ml-3">
                <label htmlFor="enableVoting" className="font-medium text-gray-700">
                  Enable Voting
                </label>
                <p className="text-xs text-gray-500">
                  When disabled, users cannot cast votes
                </p>
              </div>
            </div>
            
            <div className="flex items-center p-3 border border-gray-200 rounded-md bg-white">
              <input
                id="showResults"
                name="showResults"
                type="checkbox"
                checked={formData.showResults}
                onChange={handleChange}
                className="h-5 w-5 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <div className="ml-3">
                <label htmlFor="showResults" className="font-medium text-gray-700">
                  Show Results to Public
                </label>
                <p className="text-xs text-gray-500">
                  When enabled, users can view current vote tallies
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium mb-3 border-b pb-2">Admin Account</h4>
          <Button 
            type="button"
            variant="outline" 
            onClick={() => {
              alert('Password change functionality will be implemented in a future update');
            }}
          >
            Change Password
          </Button>
        </div>
        
        <div className="pt-4 flex justify-center md:justify-start">
          <Button 
            type="submit" 
            variant="primary"
            disabled={saveLoading}
            className="w-full md:w-auto px-8"
          >
            {saveLoading ? (
              <span className="flex items-center justify-center">
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </span>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default SettingsTab;