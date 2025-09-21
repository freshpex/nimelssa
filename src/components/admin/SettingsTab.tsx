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
    <Card variant="elevated">
      <h3 className="text-lg font-semibold mb-4">System Settings</h3>
      
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div>
          <h4 className="font-medium mb-3">Voting Settings</h4>
          <div className="space-y-4">
            <div>
              <label htmlFor="votePrice" className="block text-sm font-medium text-gray-700 mb-1">
                Price per Vote (Naira)
              </label>
              <Input
                id="votePrice"
                name="votePrice"
                type="number"
                value={formData.votePrice}
                onChange={handleChange}
                className="w-36"
                min="0"
                step="1"
              />
            </div>
            
            <div className="flex items-center">
              <input
                id="enableVoting"
                name="enableVoting"
                type="checkbox"
                checked={formData.enableVoting}
                onChange={handleChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="enableVoting" className="ml-2 block text-sm text-gray-700">
                Enable Voting
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                id="showResults"
                name="showResults"
                type="checkbox"
                checked={formData.showResults}
                onChange={handleChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="showResults" className="ml-2 block text-sm text-gray-700">
                Show Results to Public
              </label>
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-medium mb-3">Admin Account</h4>
          <Button 
            type="button"
            variant="outline" 
            size="sm"
            onClick={() => {
              alert('Password change functionality will be implemented in a future update');
            }}
          >
            Change Password
          </Button>
        </div>
        
        <div className="pt-4">
          <Button 
            type="submit" 
            variant="primary"
            disabled={saveLoading}
          >
            {saveLoading ? (
              <span className="flex items-center">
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